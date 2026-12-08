"""Resolve which tariff version applies on a given day.

Precedence: manual versions first (they are the user's overrides), then
automatically retrieved versions, then the official dataset. Within one
source the version that started most recently wins. A day with no covering
version has no price: it is reported as missing, never filled with today's
price or with zero. The one exception is automatic (Selectra) prices that
could not be refreshed: the manager then carries the last successfully
retrieved prices forward and the UI says from which day they are.
"""

from __future__ import annotations

from collections.abc import Callable, Sequence
from dataclasses import dataclass, field
from datetime import date, datetime
from decimal import Decimal

from ..const import INTERVAL_SECONDS
from ..timeutil import LJUBLJANA, expected_intervals
from .models import (
    CAT_CONTRIBUTION_KW,
    CAT_CONTRIBUTION_KWH,
    CAT_FIXED_MONTHLY,
    CAT_NETWORK_ENERGY,
    CAT_NETWORK_POWER,
    CAT_SUPPLIER_ENERGY,
    CAT_VAT,
    SOURCE_PRIORITY,
    ContributionVersion,
    NetworkVersion,
    PowerVersion,
    SupplierVersion,
    TariffRecord,
    Version,
)


def _pick[V: Version](versions: Sequence[V], day: date) -> V | None:
    best: V | None = None
    best_key: tuple[int, date] | None = None
    for version in versions:
        if not version.covers(day):
            continue
        key = (-SOURCE_PRIORITY.get(version.source, 9), version.valid_from)
        if best_key is None or key > best_key:
            best, best_key = version, key
    return best


@dataclass
class TariffSet:
    """All known versions of one meter, with a per-day lookup cache."""

    suppliers: list[SupplierVersion] = field(default_factory=list)
    network: list[NetworkVersion] = field(default_factory=list)
    contributions: list[ContributionVersion] = field(default_factory=list)
    power: list[PowerVersion] = field(default_factory=list)
    # Market (spot) prices for dynamic packages: interval end epoch → EUR/kWh
    # excluding VAT. Hourly prices are expanded to their four intervals.
    spot: dict[int, Decimal] = field(default_factory=dict)
    # When automatic prices could not be refreshed, intervals after the last
    # known market price reuse the prices of the latest full day, slot by
    # slot (same local time of day). The UI names that day.
    spot_carry_forward: bool = False
    _cache: dict[tuple[str, date], object] = field(default_factory=dict, repr=False)
    _spot_template: tuple[int, date, dict[tuple[int, int], Decimal]] | None = field(
        default=None, repr=False
    )

    def _cached(self, kind: str, day: date, fn: Callable[[], object]):
        key = (kind, day)
        if key not in self._cache:
            self._cache[key] = fn()
        return self._cache[key]

    def supplier_on(self, day: date) -> SupplierVersion | None:
        return self._cached("s", day, lambda: _pick(self.suppliers, day))

    def network_on(self, day: date) -> NetworkVersion | None:
        return self._cached("n", day, lambda: _pick(self.network, day))

    def contributions_on(self, day: date) -> ContributionVersion | None:
        return self._cached("c", day, lambda: _pick(self.contributions, day))

    def power_on(self, day: date) -> PowerVersion | None:
        return self._cached("p", day, lambda: _pick(self.power, day))

    def spot_price(self, end_epoch: int) -> Decimal | None:
        price = self.spot.get(end_epoch)
        if price is not None or not self.spot_carry_forward:
            return price
        template = self._spot_fallback()
        if template is None or end_epoch <= template[0]:
            # Gaps before the last known price stay missing.
            return None
        start = datetime.fromtimestamp(end_epoch - INTERVAL_SECONDS, LJUBLJANA)
        return template[2].get((start.hour, start.minute))

    @property
    def spot_carried_from(self) -> date | None:
        """The day whose market prices fill intervals after the last known one."""
        template = self._spot_fallback() if self.spot_carry_forward else None
        return template[1] if template else None

    def _spot_fallback(self) -> tuple[int, date, dict[tuple[int, int], Decimal]] | None:
        if self._spot_template is None and self.spot:
            last = max(self.spot)
            by_day: dict[date, dict[tuple[int, int], Decimal]] = {}
            for end, price in self.spot.items():
                start = datetime.fromtimestamp(end - INTERVAL_SECONDS, LJUBLJANA)
                by_day.setdefault(start.date(), {})[(start.hour, start.minute)] = price
            full = [d for d, slots in by_day.items() if len(slots) >= expected_intervals(d)]
            day = max(full) if full else max(by_day)
            self._spot_template = (last, day, by_day[day])
        return self._spot_template

    @property
    def overrides_active(self) -> bool:
        """True when a manual version shadows an automatic one somewhere."""
        manual = [v for v in self.suppliers + self.network if v.source == "manual"]
        auto = [v for v in self.suppliers + self.network if v.source != "manual"]
        return any(
            type(m) is type(a)
            and m.valid_from <= (a.valid_to or date.max)
            and a.valid_from <= (m.valid_to or date.max)
            for m in manual
            for a in auto
        )

    def records(self) -> list[TariffRecord]:
        """The flat, normalised view of every version (for diagnostics and UI)."""
        out: list[TariffRecord] = []
        for v in self.suppliers:
            base = f"{v.source}:{v.valid_from.isoformat()}:supplier"
            for period, rate in v.rates.items():
                out.append(
                    _record(
                        f"{base}:{period}",
                        v,
                        CAT_SUPPLIER_ENERGY,
                        rate,
                        "EUR/kWh",
                        supplier=v.supplier,
                        package=v.package,
                        period=period,
                    )
                )
            if v.margin is not None:
                out.append(
                    _record(
                        f"{base}:margin",
                        v,
                        CAT_SUPPLIER_ENERGY,
                        v.margin,
                        "EUR/kWh",
                        supplier=v.supplier,
                        package=v.package,
                        period="dynamic",
                    )
                )
            if v.monthly_fee is not None:
                out.append(
                    _record(
                        f"{base}:fee",
                        v,
                        CAT_FIXED_MONTHLY,
                        v.monthly_fee,
                        "EUR/month",
                        supplier=v.supplier,
                        package=v.package,
                    )
                )
        for v in self.network:
            base = f"{v.source}:{v.valid_from.isoformat()}:network:{v.user_group}"
            for i, rate in enumerate(v.energy, 1):
                out.append(
                    _record(
                        f"{base}:energy:{i}",
                        v,
                        CAT_NETWORK_ENERGY,
                        rate,
                        "EUR/kWh",
                        block=i,
                        user_group=v.user_group,
                    )
                )
            for i, rate in enumerate(v.power, 1):
                out.append(
                    _record(
                        f"{base}:power:{i}",
                        v,
                        CAT_NETWORK_POWER,
                        rate,
                        "EUR/kW/month",
                        block=i,
                        user_group=v.user_group,
                    )
                )
            for first, last, block, rate in v.reductions:
                out.append(
                    TariffRecord(
                        id=f"{base}:power:{block}:reduced:{first:%Y-%m}",
                        supplier=None,
                        package=None,
                        category=CAT_NETWORK_POWER,
                        rate=rate,
                        unit="EUR/kW/month",
                        currency="EUR",
                        vat_included=False,
                        vat_rate=None,
                        valid_from=first,
                        valid_to=last,
                        block=block,
                        season="high",
                        user_group=v.user_group,
                        source=v.source,
                        retrieved=None,
                        period="temporary_reduction",
                    )
                )
        for v in self.contributions:
            base = f"{v.source}:{v.valid_from.isoformat()}:contribution"
            for key, rate, cat, unit in (
                ("market_operator", v.market_operator, CAT_CONTRIBUTION_KWH, "EUR/kWh"),
                ("energy_efficiency", v.energy_efficiency, CAT_CONTRIBUTION_KWH, "EUR/kWh"),
                ("excise", v.excise, CAT_CONTRIBUTION_KWH, "EUR/kWh"),
                ("ove_spte", v.ove_spte, CAT_CONTRIBUTION_KW, "EUR/kW/month"),
            ):
                if rate is not None:
                    out.append(_record(f"{base}:{key}", v, cat, rate, unit, period=key))
            out.append(_record(f"{base}:vat", v, CAT_VAT, v.vat, "fraction", period="vat"))
        return out


def _record(record_id, v: Version, category, rate, unit, **kw) -> TariffRecord:
    return TariffRecord(
        id=record_id,
        supplier=kw.get("supplier"),
        package=kw.get("package"),
        category=category,
        rate=rate,
        unit=unit,
        currency="EUR",
        vat_included=False,
        vat_rate=None,
        valid_from=v.valid_from,
        valid_to=v.valid_to,
        block=kw.get("block"),
        season=None,
        user_group=kw.get("user_group"),
        source=v.source,
        retrieved=getattr(v, "retrieved", None),
        period=kw.get("period"),
    )
