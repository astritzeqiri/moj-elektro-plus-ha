"""Monthly consumption and bill forecast.

Default method (``current_month``): the average consumption of the complete
days of the current month. Only complete days count, so delayed or missing
readings never pull the average down, and missing data is never treated as
zero consumption::

    average_daily = consumption on complete days / number of complete days
    projected     = consumption on complete days + average_daily x other days

The bill forecast prices the actual complete days, prices the other days of
the month with the average day, and then adds the **full** month of fixed
charges once. It never scales the whole month-to-date bill, which would
multiply the fixed charges.

The average day is split over the network blocks with the average hourly
profile of the reference days of the same day type (working or work-free)
mapped through that day's block table, so remaining days are priced in the
right blocks.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta
from decimal import Decimal
import math
from typing import Any

from ..timeutil import month_days, month_start
from . import calendar as cal
from .engine import DayUsage, MonthBill, day_cost, month_bill
from .models import KIND_DYNAMIC, ZERO
from .tariff_repository import TariffSet

METHOD_CURRENT_MONTH = "current_month"
METHOD_ROLLING_7 = "rolling_7"
METHOD_ROLLING_30 = "rolling_30"
METHOD_WEEKDAY_PROFILE = "weekday_profile"
METHODS = (METHOD_CURRENT_MONTH, METHOD_ROLLING_7, METHOD_ROLLING_30, METHOD_WEEKDAY_PROFILE)
DEFAULT_METHOD = METHOD_CURRENT_MONTH


@dataclass(slots=True)
class Forecast:
    month: date
    method: str
    method_used: str
    reference_days: int
    complete_days: int
    complete_kwh: float
    average_daily_kwh: float
    remaining_days: int
    projected_kwh: float
    projected_blocks: dict[int, float]
    actual_variable_incl: Decimal | None
    remaining_variable_incl: Decimal | None
    bill: MonthBill | None
    latest_data_day: date | None
    fallback: bool

    def as_json(self) -> dict[str, Any]:
        def f(value: Decimal | None) -> float | None:
            return float(round(value, 2)) if value is not None else None

        return {
            "month": self.month.strftime("%Y-%m"),
            "method": self.method,
            "method_used": self.method_used,
            "fallback": self.fallback,
            "reference_days": self.reference_days,
            "complete_days": self.complete_days,
            "complete_kwh": round(self.complete_kwh, 3),
            "average_daily_kwh": round(self.average_daily_kwh, 3),
            "remaining_days": self.remaining_days,
            "projected_kwh": round(self.projected_kwh, 3),
            "projected_blocks": {str(k): round(v, 3) for k, v in self.projected_blocks.items()},
            "actual_variable_incl_vat": f(self.actual_variable_incl),
            "remaining_variable_incl_vat": f(self.remaining_variable_incl),
            "bill": self.bill.as_json() if self.bill else None,
            "latest_data_day": self.latest_data_day.isoformat() if self.latest_data_day else None,
        }


def reference_days(usage: dict[date, DayUsage], today: date, method: str) -> list[DayUsage]:
    """Complete days the average is taken from (all before ``today``)."""
    if method in (METHOD_CURRENT_MONTH, METHOD_WEEKDAY_PROFILE):
        first = month_start(today)
        return [
            u
            for d in month_days(first)
            if d < today and (u := usage.get(d)) is not None and u.complete
        ]
    count = 7 if method == METHOD_ROLLING_7 else 30
    out: list[DayUsage] = []
    day = today - timedelta(days=1)
    floor = today - timedelta(days=count * 2 + 7)
    while day >= floor and len(out) < count:
        u = usage.get(day)
        if u is not None and u.complete:
            out.append(u)
        day -= timedelta(days=1)
    return list(reversed(out))


def _profile(days: list[DayUsage]) -> list[float] | None:
    total = math.fsum(u.total for u in days)
    if not days or total <= 0:
        return None
    return [math.fsum(u.hours[h] for u in days) / total for h in range(24)]


def synthetic_day(day: date, total: float, shares: list[float]) -> DayUsage:
    """A day that uses ``total`` kWh with the given hourly shares."""
    blocks: dict[int, float] = {}
    periods: dict[str, float] = {}
    unblocked = 0.0
    hours = [total * s for s in shares]
    for hour, amount in enumerate(hours):
        block = cal.block_at(day, hour)
        if block is None:
            unblocked += amount
        else:
            blocks[block] = blocks.get(block, 0.0) + amount
        period = cal.supplier_period(day, hour)
        periods[period] = periods.get(period, 0.0) + amount
    return DayUsage(
        day=day,
        present=0,
        expected=0,
        total=round(total, 6),
        blocks={b: round(v, 6) for b, v in sorted(blocks.items())},
        unblocked=round(unblocked, 6),
        periods={p: round(v, 6) for p, v in sorted(periods.items())},
        peaks={},
        hours=tuple(round(h, 6) for h in hours),
        synthetic=True,
    )


def forecast_month(
    usage: dict[date, DayUsage],
    today: date,
    tariffs: TariffSet,
    method: str = DEFAULT_METHOD,
    excess_power_charged: bool = False,
) -> Forecast | None:
    """Forecast the month containing ``today``. None when there is no basis."""
    if method not in METHODS:
        method = DEFAULT_METHOD
    first = month_start(today)
    refs = reference_days(usage, today, method)
    used, fallback = method, False
    if not refs and method != METHOD_ROLLING_7:
        # Early in the month there may be no complete day yet.
        refs = reference_days(usage, today, METHOD_ROLLING_7)
        used, fallback = METHOD_ROLLING_7, True
    if not refs:
        return None
    present_days = [usage[d] for d in month_days(first) if d in usage and usage[d].present]
    latest = max((u.day for u in present_days), default=None)
    actual = [
        u for d in month_days(first) if d < today and (u := usage.get(d)) is not None and u.complete
    ]
    actual_days = {u.day for u in actual}
    remaining = [d for d in month_days(first) if d not in actual_days]

    average = math.fsum(u.total for u in refs) / len(refs)
    by_type = {
        t: [u for u in refs if cal.day_type(u.day) == t] for t in (cal.WORKING, cal.WORK_FREE)
    }
    averages = {
        t: (math.fsum(u.total for u in days) / len(days) if days else average)
        for t, days in by_type.items()
    }
    overall_profile = _profile(refs)
    profiles = {t: _profile(days) or overall_profile for t, days in by_type.items()}

    synthetic: list[DayUsage] = []
    for day in remaining:
        kind = cal.day_type(day)
        total = averages[kind] if used == METHOD_WEEKDAY_PROFILE else average
        synthetic.append(synthetic_day(day, total, profiles[kind] or [1 / 24] * 24))

    # Dynamic packages: future market prices are unknown; use the average
    # price actually paid on the reference days.
    dynamic_estimate = None
    supplier = tariffs.supplier_on(today)
    if supplier is not None and supplier.kind == KIND_DYNAMIC:
        paid = [day_cost(u, tariffs) for u in refs]
        energy = sum((Decimal(str(u.total)) for u in refs), ZERO)
        if energy and all(c.supplier is not None for c in paid):
            dynamic_estimate = sum((c.supplier for c in paid), ZERO) / energy

    def incl(days: list[DayUsage]) -> Decimal | None:
        total = ZERO
        for u in days:
            value = day_cost(u, tariffs, dynamic_estimate).variable_incl
            if value is None:
                return None
            total += value
        return total

    bill = month_bill(
        actual + synthetic,
        first,
        tariffs,
        excess_power_charged=excess_power_charged,
        dynamic_estimate=dynamic_estimate,
    )
    blocks: dict[int, float] = {}
    for u in actual + synthetic:
        for block, amount in u.blocks.items():
            blocks[block] = blocks.get(block, 0.0) + amount
    complete_kwh = math.fsum(u.total for u in actual)
    return Forecast(
        month=first,
        method=method,
        method_used=used,
        reference_days=len(refs),
        complete_days=len(actual),
        complete_kwh=round(complete_kwh, 6),
        average_daily_kwh=round(average, 6),
        remaining_days=len(remaining),
        projected_kwh=round(complete_kwh + math.fsum(u.total for u in synthetic), 6),
        projected_blocks={b: round(v, 6) for b, v in sorted(blocks.items())},
        actual_variable_incl=incl(actual),
        remaining_variable_incl=incl(synthetic),
        bill=bill,
        latest_data_day=latest,
        fallback=fallback,
    )
