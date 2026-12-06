"""Everything the billing sensors and the sidebar page show (pure)."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
import math
from typing import Any

from ..timeutil import add_months, expected_intervals, month_days, month_start
from . import calendar as cal
from .engine import DayCost, DayUsage, MonthBill, day_cost, month_bill
from .forecasting import DEFAULT_METHOD, Forecast, forecast_month
from .models import ZERO
from .tariff_repository import TariffSet

STATUS_DISABLED = "disabled"
STATUS_OK = "ok"
STATUS_NO_DATA = "no_data"
STATUS_MISSING = "missing_tariffs"
STATUS_STALE = "stale_prices"
STATUS_ERROR = "error"
STATUSES = (STATUS_OK, STATUS_NO_DATA, STATUS_MISSING, STATUS_STALE, STATUS_ERROR, STATUS_DISABLED)


def f2(value: Decimal | None) -> float | None:
    return float(round(value, 2)) if value is not None else None


@dataclass(slots=True)
class PeriodCost:
    first: date
    last: date
    kwh: float
    days: int
    priced_days: int
    cost_incl: Decimal | None

    def as_json(self) -> dict[str, Any]:
        return {
            "first": self.first.isoformat(),
            "last": self.last.isoformat(),
            "kwh": round(self.kwh, 3),
            "days": self.days,
            "priced_days": self.priced_days,
            "cost_incl_vat": f2(self.cost_incl),
        }


@dataclass(slots=True)
class BillingSnapshot:
    status: str
    problems: list[str] = field(default_factory=list)
    computed: datetime = field(default_factory=lambda: datetime.now(UTC))
    latest_day: DayCost | None = None
    week: PeriodCost | None = None
    month: MonthBill | None = None
    previous_month: MonthBill | None = None
    year_total: Decimal | None = None
    year_months: int = 0
    total_variable: Decimal | None = None
    total_variable_days: int = 0
    unpriced_days: int = 0
    forecast: Forecast | None = None
    average_daily_cost: Decimal | None = None
    average_effective_price: Decimal | None = None
    months: list[MonthBill] = field(default_factory=list)
    tariff: dict[str, Any] = field(default_factory=dict)

    @property
    def coverage(self) -> float | None:
        return self.month.coverage if self.month else None

    def change_vs_previous(self) -> float | None:
        """Projected bill vs the previous month's bill, in percent."""
        projected = self.forecast.bill.total if self.forecast and self.forecast.bill else None
        previous = self.previous_month.total if self.previous_month else None
        if projected is None or not previous:
            return None
        return round(float((projected - previous) / previous * 100), 1)

    def as_json(self) -> dict[str, Any]:
        return {
            "status": self.status,
            "problems": list(self.problems),
            "computed": self.computed.isoformat(),
            "latest_day": self.latest_day.as_json() if self.latest_day else None,
            "week": self.week.as_json() if self.week else None,
            "month": self.month.as_json() if self.month else None,
            "previous_month": self.previous_month.as_json() if self.previous_month else None,
            "year": {"total": f2(self.year_total), "months": self.year_months},
            "total_variable_incl_vat": f2(self.total_variable),
            "unpriced_days": self.unpriced_days,
            "forecast": self.forecast.as_json() if self.forecast else None,
            "average_daily_cost": f2(self.average_daily_cost),
            "average_effective_price": float(round(self.average_effective_price, 5))
            if self.average_effective_price is not None
            else None,
            "change_vs_previous": self.change_vs_previous(),
            "coverage": self.coverage,
            "tariff": self.tariff,
        }


def bill_for_month(
    usage: dict[date, DayUsage],
    first: date,
    today: date,
    tariffs: TariffSet,
    excess_power_charged: bool,
) -> MonthBill | None:
    days = [usage[d] for d in month_days(first) if d in usage and usage[d].present]
    if not days:
        return None
    fraction = Decimal(1)
    if first == month_start(today):
        # Month to date: fixed charges prorated up to the latest day with data.
        elapsed = (max(u.day for u in days) - first).days + 1
        fraction = Decimal(elapsed) / len(month_days(first))
    return month_bill(
        days, first, tariffs, fixed_fraction=fraction, excess_power_charged=excess_power_charged
    )


PERIOD_MONTH = "month"
PERIOD_MONTH_TO_DATE = "month_to_date"
PERIOD_RANGE = "range"


def _sum(values: list[Decimal | None]) -> Decimal | None:
    """Sum that stays unknown when any part is unknown (missing is not zero)."""
    return None if any(v is None for v in values) else sum(values, ZERO)  # type: ignore[arg-type]


def period_bill(
    usage: dict[date, DayUsage],
    first: date,
    last: date,
    today: date,
    tariffs: TariffSet,
    excess_power_charged: bool,
) -> dict[str, Any] | None:
    """The bill of an arbitrary period, built from one partial bill per month.

    Energy is priced per interval as in a monthly bill; monthly fixed charges
    are prorated by the period's days in each month. In the current month they
    are prorated up to the latest day with data, like the month-to-date bill.
    """
    with_data = [d for d, u in usage.items() if u.present]
    if not with_data:
        return None
    latest = max(with_data)
    this_month = month_start(today)
    bills: list[MonthBill] = []
    cursor = month_start(first)
    while cursor <= last:
        days_in_month = month_days(cursor)
        lo, hi = max(first, cursor), min(last, days_in_month[-1])
        days = [
            usage[d] for d in days_in_month if lo <= d <= hi and d in usage and usage[d].present
        ]
        if days:
            if cursor == this_month:
                hi = min(hi, max(u.day for u in days))
            fraction = Decimal((hi - lo).days + 1) / len(days_in_month)
            bills.append(
                month_bill(
                    days,
                    cursor,
                    tariffs,
                    fixed_fraction=min(fraction, Decimal(1)),
                    excess_power_charged=excess_power_charged,
                )
            )
        cursor = add_months(cursor, 1)
    if not bills:
        return None

    if first == this_month and last >= min(latest, today):
        kind = PERIOD_MONTH_TO_DATE
    elif first.day == 1 and last == month_days(first)[-1] and month_start(last) != this_month:
        kind = PERIOD_MONTH
    else:
        kind = PERIOD_RANGE

    span_end = min(last, latest)
    span = [first + timedelta(days=i) for i in range((span_end - first).days + 1)]
    expected = sum(expected_intervals(d) for d in span)
    present = sum(usage[d].present for d in span if d in usage)
    complete = sum(1 for d in span if d in usage and usage[d].complete)

    categories: dict[str, Decimal | None] = {}
    for bill in bills:
        for name, value in bill.category_totals().items():
            categories[name] = _sum([categories.get(name, ZERO), value])
    vat_rates = {b.vat_rate for b in bills}
    total = _sum([b.total for b in bills])
    kwh_total = math.fsum(b.kwh for b in bills)
    variable = [b.variable_excl() for b in bills]

    def f(value: Decimal | None) -> float | None:
        return float(value) if value is not None else None

    return {
        "kind": kind,
        "first": first.isoformat(),
        "last": last.isoformat(),
        "data_last": max(b.last for b in bills if b.last).isoformat(),
        "kwh": round(kwh_total, 3),
        "days": len(span),
        "complete_days": complete,
        "coverage": round(100.0 * present / expected, 2) if expected else 0.0,
        "subtotal": f(_sum([b.subtotal for b in bills])),
        "vat": f(_sum([b.vat for b in bills])),
        "vat_rate": f(vat_rates.pop()) if len(vat_rates) == 1 else None,
        "total": f(total),
        "variable_excl_vat": float(sum(variable, ZERO)),
        "fixed_excl_vat": float(sum((b.fixed_excl() for b in bills), ZERO)),
        "fixed_prorated": any(b.fixed_fraction < 1 for b in bills),
        "effective_price": float(round(total / Decimal(str(kwh_total)), 5))
        if total is not None and kwh_total
        else None,
        "categories": {k: f(v) for k, v in categories.items()},
        "missing": sorted({code for b in bills for code in b.missing}),
        "excess_status": bills[0].excess_status,
        "months": [b.as_json() for b in bills],
    }


def compute_snapshot(
    usage: dict[date, DayUsage],
    tariffs: TariffSet,
    today: date,
    config: dict[str, Any],
    tariff_info: dict[str, Any],
) -> BillingSnapshot:
    excess_charged = bool(config.get("excess_power_charged"))
    method = config.get("forecast_method") or DEFAULT_METHOD
    with_data = sorted(d for d, u in usage.items() if u.present)
    snap = BillingSnapshot(status=STATUS_OK, tariff=tariff_info)
    if not with_data:
        snap.status = STATUS_NO_DATA
        return snap
    problems: set[str] = set()

    costs = {d: day_cost(usage[d], tariffs) for d in with_data}
    priced = [c for c in costs.values() if c.variable_incl is not None]
    snap.total_variable = sum((c.variable_incl for c in priced), ZERO) if priced else None
    snap.total_variable_days = len(priced)
    snap.unpriced_days = len(costs) - len(priced)

    complete = [d for d in with_data if d < today and usage[d].complete]
    if complete:
        latest = complete[-1]
        snap.latest_day = costs[latest]
        problems.update(snap.latest_day.missing)
        week_days = [latest - timedelta(days=i) for i in range(7)]
        week_costs = [costs[d] for d in week_days if d in costs]
        values = [c.variable_incl for c in week_costs]
        snap.week = PeriodCost(
            first=week_days[-1],
            last=latest,
            kwh=math.fsum(c.kwh for c in week_costs),
            days=len(week_costs),
            priced_days=sum(1 for v in values if v is not None),
            cost_incl=sum(values, ZERO) if values and None not in values else None,
        )

    this_month = month_start(today)
    months = []
    cursor = month_start(with_data[0])
    while cursor <= this_month:
        bill = bill_for_month(usage, cursor, today, tariffs, excess_charged)
        if bill is not None:
            months.append(bill)
        cursor = add_months(cursor, 1)
    snap.months = months
    snap.month = next((b for b in months if b.month == this_month), None)
    snap.previous_month = next((b for b in months if b.month == add_months(this_month, -1)), None)
    if snap.month is not None:
        problems.update(snap.month.missing)
        if snap.month.total is not None and snap.month.kwh:
            snap.average_effective_price = snap.month.total / Decimal(str(snap.month.kwh))
        month_costs = [costs[d] for d in month_days(this_month) if d in costs and usage[d].complete]
        values = [c.variable_incl for c in month_costs]
        if values and None not in values:
            snap.average_daily_cost = sum(values, ZERO) / len(values)
    year = [b for b in months if b.month.year == today.year]
    snap.year_months = len(year)
    if year and all(b.total is not None for b in year):
        snap.year_total = sum((b.total for b in year), ZERO)

    snap.forecast = forecast_month(usage, today, tariffs, method, excess_charged)
    if snap.forecast and snap.forecast.bill:
        problems.update(snap.forecast.bill.missing)

    snap.problems = sorted(problems)
    if problems:
        snap.status = STATUS_MISSING
    elif tariff_info.get("stale"):
        snap.status = STATUS_STALE
    return snap


def current_prices(tariffs: TariffSet, now: datetime) -> dict[str, Any]:
    """Prices that apply at ``now`` (EUR/kWh; ``*_incl_vat`` include VAT)."""
    local = now.astimezone(cal.LJUBLJANA)
    day, hour = local.date(), local.hour
    block = cal.block_at(day, hour)
    period = cal.supplier_period(day, hour)
    supplier = tariffs.supplier_on(day)
    network = tariffs.network_on(day)
    contrib = tariffs.contributions_on(day)
    supplier_rate = None
    if supplier is not None:
        if supplier.kind == "et":
            supplier_rate = supplier.rates.get("et")
        elif supplier.kind == "vtmt":
            supplier_rate = supplier.rates.get(period)
        else:
            minute = local.minute - local.minute % 15
            start = local.replace(minute=minute, second=0, microsecond=0)
            spot = tariffs.spot_price(int(start.timestamp()) + 900)
            supplier_rate = spot + (supplier.margin or ZERO) if spot is not None else None
    network_rate = network.energy[block - 1] if network is not None and block else None
    per_kwh = None
    if contrib is not None and None not in (
        contrib.market_operator,
        contrib.energy_efficiency,
        contrib.excise,
    ):
        per_kwh = contrib.market_operator + contrib.energy_efficiency + contrib.excise
    vat = contrib.vat if contrib else None
    total = None
    if None not in (supplier_rate, network_rate, per_kwh, vat):
        total = (supplier_rate + network_rate + per_kwh) * (1 + vat)

    def g(value: Decimal | None) -> float | None:
        return float(round(value, 5)) if value is not None else None

    return {
        "block": block,
        "season": cal.season(day),
        "day_type": cal.day_type(day),
        "supplier_period": period if supplier and supplier.kind == "vtmt" else None,
        "supplier_kind": supplier.kind if supplier else None,
        "supplier_excl_vat": g(supplier_rate),
        "supplier_incl_vat": g(supplier_rate * (1 + vat))
        if supplier_rate is not None and vat is not None
        else None,
        "network_energy_excl_vat": g(network_rate),
        "network_energy_incl_vat": g(network_rate * (1 + vat))
        if network_rate is not None and vat is not None
        else None,
        "contributions_excl_vat": g(per_kwh),
        "vat_rate": float(vat) if vat is not None else None,
        "total_variable_incl_vat": g(total),
    }
