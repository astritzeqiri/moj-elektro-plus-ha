"""Billing sensors (only created when billing is enabled in the options).

Money is in EUR. Costs come from delayed meter data, so none of these
sensors has a state class: Home Assistant would otherwise compile statistics
when a value *arrives* rather than when the energy was used. The Energy
dashboard instead uses the external statistic
``mojelektro_plus:<meter>_energy_cost`` (see ``billing/cost_statistics.py``),
placed at measurement time.

Period costs include VAT. Breakdown sensors are the current month to date,
excluding VAT (as on the invoice), with VAT as its own sensor.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta
from decimal import Decimal
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
)
from homeassistant.const import PERCENTAGE, EntityCategory, UnitOfEnergy
from homeassistant.core import callback
from homeassistant.helpers.event import async_track_time_interval

from .billing.engine import (
    C_CONTRIBUTIONS,
    C_EXCESS,
    C_EXCISE,
    C_FEE,
    C_NETWORK_ENERGY,
    C_NETWORK_POWER,
    C_SUPPLIER,
    C_VAT,
    EXCESS_NOT_CHARGED,
    MonthBill,
)
from .billing.summary import STATUSES, BillingSnapshot
from .coordinator import MojElektroCoordinator
from .entity import MojElektroEntity
from .statistics import cost_statistic_id

CURRENCY = "EUR"  # ISO 4217, as the monetary device class expects
PRICE_UNIT = f"{CURRENCY}/{UnitOfEnergy.KILO_WATT_HOUR}"
TARIFF_SOURCES = ["manual", "selectra"]


def _f(value: Decimal | None, places: int = 2) -> float | None:
    return float(round(value, places)) if value is not None else None


def _month_attrs(bill: MonthBill | None) -> dict[str, Any]:
    if bill is None:
        return {}
    return {
        "month": bill.month.strftime("%Y-%m"),
        "data_from": bill.first.isoformat() if bill.first else None,
        "data_through": bill.last.isoformat() if bill.last else None,
        "kwh": round(bill.kwh, 3),
        "coverage": bill.coverage,
        "fixed_charges_prorated": bill.fixed_fraction < 1,
        "missing_prices": list(bill.missing),
        "delayed_data": True,
    }


@dataclass(frozen=True, kw_only=True)
class BillingSensorDescription(SensorEntityDescription):
    value_fn: Callable[[BillingSnapshot], Any]
    attrs_fn: Callable[[BillingSnapshot], dict[str, Any]] = lambda _s: {}


def _category(category: str) -> Callable[[BillingSnapshot], Any]:
    def value(snap: BillingSnapshot) -> Any:
        if snap.month is None:
            return None
        totals = snap.month.category_totals()
        if category == C_CONTRIBUTIONS:
            parts = (totals.get(C_CONTRIBUTIONS), totals.get(C_EXCISE))
            return _f(sum(parts, Decimal(0))) if None not in parts else None  # type: ignore[arg-type]
        return _f(totals.get(category))

    return value


def _category_attrs(category: str) -> Callable[[BillingSnapshot], dict[str, Any]]:
    def attrs(snap: BillingSnapshot) -> dict[str, Any]:
        bill = snap.month
        if bill is None:
            return {}
        out = {**_month_attrs(bill), "includes_vat": category == C_VAT}
        lines = [line.as_json() for line in bill.lines if line.category == category]
        if category == C_CONTRIBUTIONS:
            lines += [line.as_json() for line in bill.lines if line.category == C_EXCISE]
        out["lines"] = lines
        if category == C_EXCESS:
            out["status"] = bill.excess_status
            out["excess_kw"] = {str(k): v for k, v in bill.excess.items()}
            out["note"] = (
                "not_charged_by_uro_rule"
                if bill.excess_status == EXCESS_NOT_CHARGED
                else "calculation_unavailable"
            )
        if category == C_VAT and bill.vat_rate is not None:
            out["vat_rate"] = float(bill.vat_rate)
        return out

    return attrs


def _excess(snap: BillingSnapshot) -> Any:
    # URO: excess power is only informative until the customer changes their
    # agreed power themselves; then this integration cannot calculate it.
    if snap.month is None:
        return None
    return 0.0 if snap.month.excess_status == EXCESS_NOT_CHARGED else None


def _forecast_attrs(snap: BillingSnapshot) -> dict[str, Any]:
    forecast = snap.forecast
    if forecast is None:
        return {}
    bill = forecast.bill
    return {
        "month": forecast.month.strftime("%Y-%m"),
        "method": forecast.method,
        "method_used": forecast.method_used,
        "fallback": forecast.fallback,
        "complete_days": forecast.complete_days,
        "remaining_days": forecast.remaining_days,
        "reference_days": forecast.reference_days,
        "average_daily_kwh": round(forecast.average_daily_kwh, 3),
        "latest_data_day": forecast.latest_data_day.isoformat()
        if forecast.latest_data_day
        else None,
        "subtotal_excl_vat": _f(bill.subtotal) if bill else None,
        "vat": _f(bill.vat) if bill else None,
        "missing_prices": list(bill.missing) if bill else [],
        "change_vs_previous_month": snap.change_vs_previous(),
        "estimate": True,
    }


MONEY = {
    "device_class": SensorDeviceClass.MONETARY,
    "native_unit_of_measurement": CURRENCY,
    "suggested_display_precision": 2,
}
PRICE = {"native_unit_of_measurement": PRICE_UNIT, "suggested_display_precision": 5}

DESCRIPTIONS: tuple[BillingSensorDescription, ...] = (
    BillingSensorDescription(
        key="daily_cost",
        value_fn=lambda s: _f(s.latest_day.variable_incl) if s.latest_day else None,
        attrs_fn=lambda s: {
            "date": s.latest_day.day.isoformat(),
            "kwh": round(s.latest_day.kwh, 3),
            "variable_charges_only": True,
            "includes_vat": True,
            "missing_prices": list(s.latest_day.missing),
        }
        if s.latest_day
        else {},
        **MONEY,
    ),
    BillingSensorDescription(
        key="weekly_cost",
        value_fn=lambda s: _f(s.week.cost_incl) if s.week else None,
        attrs_fn=lambda s: {**s.week.as_json(), "variable_charges_only": True} if s.week else {},
        **MONEY,
    ),
    BillingSensorDescription(
        key="monthly_cost",
        value_fn=lambda s: _f(s.month.total) if s.month else None,
        attrs_fn=lambda s: {**_month_attrs(s.month), "includes_vat": True},
        **MONEY,
    ),
    BillingSensorDescription(
        key="yearly_cost",
        value_fn=lambda s: _f(s.year_total),
        attrs_fn=lambda s: {"months": s.year_months, "includes_vat": True},
        **MONEY,
    ),
    BillingSensorDescription(
        key="total_energy_cost",
        value_fn=lambda s: _f(s.total_variable),
        attrs_fn=lambda s: {
            "priced_days": s.total_variable_days,
            "unpriced_days": s.unpriced_days,
            "variable_charges_only": True,
            "includes_vat": True,
        },
        **MONEY,
    ),
    BillingSensorDescription(
        key="projected_monthly_bill",
        value_fn=lambda s: _f(s.forecast.bill.total) if s.forecast and s.forecast.bill else None,
        attrs_fn=_forecast_attrs,
        **MONEY,
    ),
    BillingSensorDescription(
        key="projected_monthly_consumption",
        device_class=SensorDeviceClass.ENERGY,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=1,
        value_fn=lambda s: round(s.forecast.projected_kwh, 3) if s.forecast else None,
        attrs_fn=_forecast_attrs,
    ),
    BillingSensorDescription(
        key="average_daily_cost",
        value_fn=lambda s: _f(s.average_daily_cost),
        attrs_fn=lambda s: {"variable_charges_only": True, "includes_vat": True},
        **MONEY,
    ),
    BillingSensorDescription(
        key="average_effective_price",
        value_fn=lambda s: _f(s.average_effective_price, 5),
        attrs_fn=lambda s: {**_month_attrs(s.month), "includes_vat": True},
        **PRICE,
    ),
    BillingSensorDescription(
        key="supplier_energy_cost",
        value_fn=_category(C_SUPPLIER),
        attrs_fn=_category_attrs(C_SUPPLIER),
        **MONEY,
    ),
    BillingSensorDescription(
        key="network_energy_cost",
        value_fn=_category(C_NETWORK_ENERGY),
        attrs_fn=_category_attrs(C_NETWORK_ENERGY),
        **MONEY,
    ),
    BillingSensorDescription(
        key="network_power_cost",
        value_fn=_category(C_NETWORK_POWER),
        attrs_fn=_category_attrs(C_NETWORK_POWER),
        **MONEY,
    ),
    BillingSensorDescription(
        key="excess_power_cost",
        value_fn=_excess,
        attrs_fn=_category_attrs(C_EXCESS),
        **MONEY,
    ),
    BillingSensorDescription(
        key="contributions_cost",
        value_fn=_category(C_CONTRIBUTIONS),
        attrs_fn=_category_attrs(C_CONTRIBUTIONS),
        **MONEY,
    ),
    BillingSensorDescription(
        key="supplier_fee",
        value_fn=_category(C_FEE),
        attrs_fn=_category_attrs(C_FEE),
        **MONEY,
    ),
    BillingSensorDescription(
        key="vat_cost",
        value_fn=_category(C_VAT),
        attrs_fn=_category_attrs(C_VAT),
        **MONEY,
    ),
    BillingSensorDescription(
        key="billing_data_coverage",
        native_unit_of_measurement=PERCENTAGE,
        suggested_display_precision=1,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.coverage,
        attrs_fn=lambda s: _month_attrs(s.month),
    ),
    BillingSensorDescription(
        key="billing_status",
        device_class=SensorDeviceClass.ENUM,
        options=list(STATUSES),
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda s: s.status,
        attrs_fn=lambda s: {"problems": list(s.problems), "computed": s.computed.isoformat()},
    ),
)


def billing_entities(coordinator: MojElektroCoordinator) -> list[SensorEntity]:
    if not coordinator.billing.enabled:
        return []
    entities: list[SensorEntity] = [BillingSensor(coordinator, d) for d in DESCRIPTIONS]
    entities += [
        CurrentPriceSensor(coordinator, "current_electricity_price", "supplier_incl_vat"),
        CurrentPriceSensor(coordinator, "current_network_energy_price", "network_energy_incl_vat"),
        CurrentPriceSensor(coordinator, "current_total_variable_price", "total_variable_incl_vat"),
        CurrentBlockSensor(coordinator),
        TariffSourceSensor(coordinator),
        TariffUpdatedSensor(coordinator),
    ]
    return entities


class BillingSensor(MojElektroEntity, SensorEntity):
    entity_description: BillingSensorDescription

    def __init__(
        self, coordinator: MojElektroCoordinator, description: BillingSensorDescription
    ) -> None:
        super().__init__(coordinator, description.key)
        self.entity_description = description

    @property
    def _snap(self) -> BillingSnapshot | None:
        return self.coordinator.billing.snapshot

    @property
    def available(self) -> bool:
        return super().available and self._snap is not None

    @property
    def native_value(self) -> Any:
        snap = self._snap
        return self.entity_description.value_fn(snap) if snap else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        snap = self._snap
        if snap is None:
            return {}
        attrs = dict(self.entity_description.attrs_fn(snap))
        if self.entity_description.key == "total_energy_cost":
            attrs["energy_dashboard_statistic"] = cost_statistic_id(self.coordinator.meter_id)
        return attrs


class _TickingSensor(MojElektroEntity, SensorEntity):
    """Prices follow the clock (tariff blocks change on the hour)."""

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(
            async_track_time_interval(
                self.hass, self._tick, timedelta(minutes=15), cancel_on_shutdown=True
            )
        )

    @callback
    def _tick(self, _now: datetime) -> None:
        self.async_write_ha_state()

    @property
    def _prices(self) -> dict[str, Any]:
        return self.coordinator.billing.current_prices()


class CurrentPriceSensor(_TickingSensor):
    _attr_native_unit_of_measurement = PRICE_UNIT
    _attr_suggested_display_precision = 5

    def __init__(self, coordinator: MojElektroCoordinator, key: str, field: str) -> None:
        super().__init__(coordinator, key)
        self._field = field

    @property
    def native_value(self) -> float | None:
        return self._prices.get(self._field)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        prices = self._prices
        return {
            "includes_vat": True,
            "excludes_fixed_charges": True,
            "block": prices.get("block"),
            "season": prices.get("season"),
            "day_type": prices.get("day_type"),
            "supplier_period": prices.get("supplier_period"),
            "supplier_kind": prices.get("supplier_kind"),
            "price_excl_vat": prices.get(self._field.replace("_incl_vat", "_excl_vat")),
            "vat_rate": prices.get("vat_rate"),
        }


class CurrentBlockSensor(_TickingSensor):
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = ["1", "2", "3", "4", "5"]

    def __init__(self, coordinator: MojElektroCoordinator) -> None:
        super().__init__(coordinator, "current_tariff_block")

    @property
    def native_value(self) -> str | None:
        block = self._prices.get("block")
        return str(block) if block else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        prices = self._prices
        return {"season": prices.get("season"), "day_type": prices.get("day_type")}


class TariffSourceSensor(MojElektroEntity, SensorEntity):
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = TARIFF_SOURCES
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: MojElektroCoordinator) -> None:
        super().__init__(coordinator, "tariff_source")

    @property
    def native_value(self) -> str:
        return self.coordinator.billing.source_mode

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        info = self.coordinator.billing.tariff_info()
        return {
            key: info.get(key)
            for key in (
                "supplier",
                "package",
                "kind",
                "supplier_source",
                "network_source",
                "network_reference",
                "user_group",
                "overrides_active",
                "stale",
                "last_error",
                "fallback_from",
            )
        }


class TariffUpdatedSensor(MojElektroEntity, SensorEntity):
    """When automatic supplier prices were last confirmed (None for manual)."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: MojElektroCoordinator) -> None:
        super().__init__(coordinator, "tariff_last_updated")

    @property
    def native_value(self) -> datetime | None:
        value = self.coordinator.billing.tariff_info().get("last_updated")
        return datetime.fromisoformat(value) if value else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        info = self.coordinator.billing.tariff_info()
        return {
            "stale": info.get("stale"),
            "last_error": info.get("last_error"),
            "fallback_from": info.get("fallback_from"),
        }
