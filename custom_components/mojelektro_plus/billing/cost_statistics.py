"""Hourly variable energy cost, for the Energy dashboard's cost statistic.

Each hour's cost is the variable (per-kWh) cost of the energy *measured* in
that hour, including VAT: supplier energy, network energy, per-kWh
contributions and excise duty. Fixed monthly charges, prorated amounts and
forecasts are never part of it, so the cumulative sum only grows with
measured energy.

An hour in which any interval cannot be priced is left out (no row), rather
than written as zero. Sums are recomputed deterministically from stored
intervals, so re-imports after late readings, corrections or tariff changes
never double-count.
"""

from __future__ import annotations

from collections.abc import Iterable, Iterator
from decimal import Decimal

from ..const import INTERVAL_SECONDS
from . import calendar as cal
from .engine import DayUsage, kwh
from .models import KIND_DYNAMIC, KIND_ET, ZERO
from .tariff_repository import TariffSet


def interval_costs(usage: DayUsage, tariffs: TariffSet) -> Iterator[tuple[int, Decimal | None]]:
    """Yield (interval end, cost incl. VAT or None) for every stored interval."""
    supplier = tariffs.supplier_on(usage.day)
    network = tariffs.network_on(usage.day)
    contrib = tariffs.contributions_on(usage.day)
    per_kwh = None
    if contrib is not None and None not in (
        contrib.market_operator,
        contrib.energy_efficiency,
        contrib.excise,
    ):
        per_kwh = contrib.market_operator + contrib.energy_efficiency + contrib.excise
    for end, value in usage.intervals:
        local_day, hour = cal.local_start(end)
        block = cal.block_at(local_day, hour)
        if supplier is None or network is None or per_kwh is None or block is None:
            yield end, None
            continue
        if supplier.kind == KIND_ET:
            rate = supplier.rates.get("et")
        elif supplier.kind == KIND_DYNAMIC:
            spot = tariffs.spot_price(end)
            rate = spot + (supplier.margin or ZERO) if spot is not None else None
        else:
            rate = supplier.rates.get(cal.supplier_period(local_day, hour))
        if rate is None:
            yield end, None
            continue
        yield end, kwh(value) * (rate + network.energy[block - 1] + per_kwh) * (1 + contrib.vat)


def hourly_costs(
    usages: Iterable[DayUsage], tariffs: TariffSet, until_end: int | None = None
) -> Iterator[tuple[int, Decimal]]:
    """Yield (UTC hour start, cost incl. VAT) for fully priced hours, in order.

    ``until_end`` limits the result to intervals ending at or before it.
    """
    current: int | None = None
    total = ZERO
    priced = True
    for usage in sorted(usages, key=lambda u: u.day):
        for end, cost in interval_costs(usage, tariffs):
            if until_end is not None and end > until_end:
                break
            hour = ((end - INTERVAL_SECONDS) // 3600) * 3600
            if hour != current:
                if current is not None and priced:
                    yield current, total
                current, total, priced = hour, ZERO, True
            if cost is None:
                priced = False
            else:
                total += cost
    if current is not None and priced:
        yield current, total


def cost_rows(
    usages: Iterable[DayUsage],
    tariffs: TariffSet,
    anchor_sum: float,
    from_hour: int | None,
) -> list[tuple[int, float, float]]:
    """(hour start, hour cost, cumulative cost) rows from ``from_hour`` on."""
    running = Decimal(str(anchor_sum))
    rows = []
    for hour, cost in hourly_costs(usages, tariffs):
        running += cost
        if from_hour is None or hour >= from_hour:
            rows.append((hour, round(float(cost), 6), round(float(running), 6)))
    return rows
