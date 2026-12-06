"""The billing engine: usage per day, variable cost per day, bills per month.

* :func:`day_usage` classifies every stored 15-minute interval of a
  Ljubljana day into its network block and supplier period (VT/MT).
* :func:`day_cost` prices one day's variable charges (everything charged per
  kWh). Fixed monthly charges are never spread over days here.
* :func:`month_bill` builds an invoice-like bill: per-kWh lines, network power
  per block, contributions per kW, the supplier fee and VAT. Each line is
  rounded half-up to the cent and VAT is calculated on the sum of the rounded
  lines, which is how Slovenian supplier invoices are built; this reproduces
  the reference invoice in the tests to the cent.

Missing prices are never replaced by zero: the affected component is listed
in ``missing`` and totals are ``None``.
"""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Iterable
from dataclasses import dataclass, field
from datetime import date, timedelta
from decimal import ROUND_HALF_UP, Decimal
import math
from typing import Any

from ..data import RegisterData
from ..timeutil import add_months, expected_intervals, interval_end_epochs, month_days
from . import calendar as cal
from .models import CENT, KIND_DYNAMIC, KIND_ET, KIND_VTMT, ZERO
from .tariff_repository import TariffSet

MISSING_SUPPLIER = "supplier_tariff"
MISSING_SPOT = "dynamic_prices"
MISSING_NETWORK = "network_tariff"
MISSING_BLOCKS = "network_blocks"
MISSING_CONTRIBUTIONS = "contributions"
MISSING_VAT = "vat"
MISSING_POWER = "contracted_power"
MISSING_CONTRIBUTION_POWER = "contribution_power"

EXCESS_NOT_CHARGED = "not_charged"
EXCESS_UNAVAILABLE = "unavailable"

# Breakdown categories, in invoice order.
C_SUPPLIER = "supplier_energy"
C_NETWORK_ENERGY = "network_energy"
C_NETWORK_POWER = "network_power"
C_EXCESS = "excess_power"
C_CONTRIBUTIONS = "contributions"
C_EXCISE = "excise"
C_FEE = "supplier_fee"
C_VAT = "vat"
CATEGORIES = (
    C_SUPPLIER,
    C_NETWORK_ENERGY,
    C_NETWORK_POWER,
    C_EXCESS,
    C_CONTRIBUTIONS,
    C_EXCISE,
    C_FEE,
    C_VAT,
)


MISSING_AFFECTS: dict[str, tuple[str, ...]] = {
    MISSING_SUPPLIER: (C_SUPPLIER, C_FEE),
    MISSING_SPOT: (C_SUPPLIER,),
    MISSING_NETWORK: (C_NETWORK_ENERGY, C_NETWORK_POWER),
    MISSING_BLOCKS: (C_NETWORK_ENERGY, C_NETWORK_POWER),
    MISSING_POWER: (C_NETWORK_POWER,),
    MISSING_CONTRIBUTIONS: (C_CONTRIBUTIONS, C_EXCISE),
    MISSING_CONTRIBUTION_POWER: (C_CONTRIBUTIONS,),
    MISSING_VAT: (C_VAT,),
}


def money(value: Decimal) -> Decimal:
    """Round half-up to the cent."""
    return value.quantize(CENT, rounding=ROUND_HALF_UP)


def kwh(value: float) -> Decimal:
    return Decimal(str(round(value, 6)))


# ------------------------------------------------------------------- usage


@dataclass(frozen=True, slots=True)
class DayUsage:
    """Imported energy of one Ljubljana day, classified for billing."""

    day: date
    present: int
    expected: int
    total: float
    blocks: dict[int, float]
    unblocked: float
    periods: dict[str, float]
    peaks: dict[int, float]
    hours: tuple[float, ...]
    intervals: tuple[tuple[int, float], ...] = ()
    synthetic: bool = False

    @property
    def complete(self) -> bool:
        return self.expected > 0 and self.present == self.expected

    @property
    def coverage(self) -> float:
        return round(100.0 * self.present / self.expected, 2) if self.expected else 0.0


def day_usage(register: RegisterData, day: date) -> DayUsage:
    blocks: dict[int, list[float]] = defaultdict(list)
    periods: dict[str, list[float]] = defaultdict(list)
    peaks: dict[int, float] = {}
    hours = [0.0] * 24
    unblocked: list[float] = []
    values: list[float] = []
    intervals: list[tuple[int, float]] = []
    for end in interval_end_epochs(day):
        value, _ = register.get(end)
        if value is None:
            continue
        local_day, hour = cal.local_start(end)
        block = cal.block_at(local_day, hour)
        values.append(value)
        intervals.append((end, value))
        hours[hour] += value
        periods[cal.supplier_period(local_day, hour)].append(value)
        if block is None:
            unblocked.append(value)
        else:
            blocks[block].append(value)
            power = value * 4
            if power > peaks.get(block, -1.0):
                peaks[block] = power
    return DayUsage(
        day=day,
        present=len(values),
        expected=expected_intervals(day),
        total=round(math.fsum(values), 6),
        blocks={b: round(math.fsum(v), 6) for b, v in sorted(blocks.items())},
        unblocked=round(math.fsum(unblocked), 6),
        periods={p: round(math.fsum(v), 6) for p, v in sorted(periods.items())},
        peaks={b: round(v, 6) for b, v in sorted(peaks.items())},
        hours=tuple(round(h, 6) for h in hours),
        intervals=tuple(intervals),
    )


# ---------------------------------------------------------------- variable


@dataclass(slots=True)
class DayCost:
    """Variable (per-kWh) charges of one day, excluding VAT, unrounded."""

    day: date
    kwh: float
    supplier: Decimal | None = None
    network_energy: Decimal | None = None
    contributions: Decimal | None = None
    excise: Decimal | None = None
    vat_rate: Decimal | None = None
    by_block: dict[int, tuple[float, Decimal | None]] = field(default_factory=dict)
    missing: list[str] = field(default_factory=list)
    estimated: bool = False

    @property
    def variable_excl(self) -> Decimal | None:
        parts = (self.supplier, self.network_energy, self.contributions, self.excise)
        if self.missing or any(p is None for p in parts):
            return None
        return sum(parts, ZERO)  # type: ignore[arg-type]

    @property
    def variable_incl(self) -> Decimal | None:
        excl = self.variable_excl
        if excl is None or self.vat_rate is None:
            return None
        return excl * (1 + self.vat_rate)

    def as_json(self) -> dict[str, Any]:
        def f(value: Decimal | None) -> float | None:
            return float(round(value, 4)) if value is not None else None

        return {
            "date": self.day.isoformat(),
            "kwh": self.kwh,
            "supplier": f(self.supplier),
            "network_energy": f(self.network_energy),
            "contributions": f(self.contributions),
            "excise": f(self.excise),
            "variable_excl_vat": f(self.variable_excl),
            "variable_incl_vat": f(self.variable_incl),
            "vat_rate": float(self.vat_rate) if self.vat_rate is not None else None,
            "blocks": {
                str(b): {"kwh": k, "cost": f(c)} for b, (k, c) in sorted(self.by_block.items())
            },
            "missing": list(self.missing),
            "estimated": self.estimated,
        }


def supplier_cost(
    usage: DayUsage, tariffs: TariffSet, dynamic_estimate: Decimal | None = None
) -> tuple[Decimal | None, str | None]:
    version = tariffs.supplier_on(usage.day)
    if version is None:
        return None, MISSING_SUPPLIER
    if version.kind == KIND_ET:
        rate = version.rates.get("et")
        return (kwh(usage.total) * rate, None) if rate is not None else (None, MISSING_SUPPLIER)
    if version.kind == KIND_VTMT:
        vt, mt = version.rates.get("vt"), version.rates.get("mt")
        if vt is None or mt is None:
            return None, MISSING_SUPPLIER
        return (
            kwh(usage.periods.get(cal.VT, 0.0)) * vt + kwh(usage.periods.get(cal.MT, 0.0)) * mt,
            None,
        )
    if version.kind == KIND_DYNAMIC:
        margin = version.margin or ZERO
        if usage.synthetic:
            if dynamic_estimate is None:
                return None, MISSING_SPOT
            return kwh(usage.total) * dynamic_estimate, None
        total = ZERO
        for end, value in usage.intervals:
            spot = tariffs.spot_price(end)
            if spot is None:
                return None, MISSING_SPOT
            total += kwh(value) * (spot + margin)
        return total, None
    return None, MISSING_SUPPLIER  # pragma: no cover


def day_cost(
    usage: DayUsage, tariffs: TariffSet, dynamic_estimate: Decimal | None = None
) -> DayCost:
    cost = DayCost(day=usage.day, kwh=usage.total, estimated=usage.synthetic)
    if usage.present == 0 and not usage.synthetic:
        return cost
    cost.supplier, problem = supplier_cost(usage, tariffs, dynamic_estimate)
    if problem:
        cost.missing.append(problem)
    network = tariffs.network_on(usage.day)
    if usage.unblocked > 0:
        cost.missing.append(MISSING_BLOCKS)
    elif network is None:
        cost.missing.append(MISSING_NETWORK)
    else:
        total = ZERO
        for block, energy in usage.blocks.items():
            part = kwh(energy) * network.energy[block - 1]
            cost.by_block[block] = (energy, part)
            total += part
        cost.network_energy = total
    if cost.network_energy is None:
        cost.by_block = {b: (e, None) for b, e in usage.blocks.items()}
    contrib = tariffs.contributions_on(usage.day)
    if contrib is None or None in (
        contrib.market_operator,
        contrib.energy_efficiency,
        contrib.excise,
    ):
        cost.missing.append(MISSING_CONTRIBUTIONS)
    else:
        energy = kwh(usage.total)
        cost.contributions = energy * (contrib.market_operator + contrib.energy_efficiency)
        cost.excise = energy * contrib.excise
    if contrib is None:
        cost.missing.append(MISSING_VAT)
    else:
        cost.vat_rate = contrib.vat
    return cost


# ------------------------------------------------------------------- bills


@dataclass(slots=True)
class BillLine:
    category: str
    key: str
    quantity: Decimal
    unit: str
    rate: Decimal | None
    exact: Decimal
    amount: Decimal
    note: str | None = None

    def as_json(self) -> dict[str, Any]:
        return {
            "category": self.category,
            "key": self.key,
            "quantity": float(self.quantity),
            "unit": self.unit,
            "rate": float(self.rate) if self.rate is not None else None,
            "amount": float(self.amount),
            "note": self.note,
        }


@dataclass(slots=True)
class MonthBill:
    month: date
    first: date | None
    last: date | None
    lines: list[BillLine]
    kwh: float
    days_with_data: int
    complete_days: int
    days_in_month: int
    present: int
    expected: int
    fixed_fraction: Decimal
    vat_rate: Decimal | None
    subtotal: Decimal | None
    vat: Decimal | None
    total: Decimal | None
    missing: list[str]
    excess: dict[int, dict[str, float | None]]
    excess_status: str
    estimated: bool = False

    @property
    def coverage(self) -> float:
        return round(100.0 * self.present / self.expected, 2) if self.expected else 0.0

    def category_totals(self) -> dict[str, Decimal | None]:
        totals: dict[str, Decimal | None] = dict.fromkeys(CATEGORIES, ZERO)
        for line in self.lines:
            totals[line.category] = (totals[line.category] or ZERO) + line.amount
        totals[C_VAT] = self.vat
        if self.excess_status != EXCESS_NOT_CHARGED:
            totals[C_EXCESS] = None
        # A category whose prices are missing is unknown, never zero.
        for code in self.missing:
            for category in MISSING_AFFECTS.get(code, ()):
                totals[category] = None
        return totals

    def variable_excl(self) -> Decimal:
        return sum(
            (
                line.amount
                for line in self.lines
                if line.category in (C_SUPPLIER, C_NETWORK_ENERGY, C_EXCISE)
                or (line.category == C_CONTRIBUTIONS and line.unit == "kWh")
            ),
            ZERO,
        )

    def fixed_excl(self) -> Decimal:
        return sum(
            (
                line.amount
                for line in self.lines
                if line.category in (C_NETWORK_POWER, C_FEE)
                or (line.category == C_CONTRIBUTIONS and line.unit == "kW")
            ),
            ZERO,
        )

    def as_json(self) -> dict[str, Any]:
        def f(value: Decimal | None) -> float | None:
            return float(value) if value is not None else None

        return {
            "month": self.month.strftime("%Y-%m"),
            "first": self.first.isoformat() if self.first else None,
            "last": self.last.isoformat() if self.last else None,
            "kwh": round(self.kwh, 3),
            "days_with_data": self.days_with_data,
            "complete_days": self.complete_days,
            "days_in_month": self.days_in_month,
            "coverage": self.coverage,
            "fixed_fraction": float(self.fixed_fraction),
            "fixed_prorated": self.fixed_fraction < 1,
            "vat_rate": f(self.vat_rate),
            "subtotal": f(self.subtotal),
            "vat": f(self.vat),
            "total": f(self.total),
            "variable_excl_vat": float(self.variable_excl()),
            "fixed_excl_vat": float(self.fixed_excl()),
            "categories": {k: f(v) for k, v in self.category_totals().items()},
            "lines": [line.as_json() for line in self.lines],
            "missing": list(self.missing),
            "excess": {str(k): v for k, v in self.excess.items()},
            "excess_status": self.excess_status,
            "estimated": self.estimated,
        }


def _line(category, key, quantity: Decimal, unit, rate, exact: Decimal, note=None) -> BillLine:
    return BillLine(category, key, quantity, unit, rate, exact, money(exact), note)


def month_bill(
    usages: Iterable[DayUsage],
    month_first: date,
    tariffs: TariffSet,
    *,
    fixed_fraction: Decimal = Decimal(1),
    excess_power_charged: bool = False,
    dynamic_estimate: Decimal | None = None,
) -> MonthBill:
    """Build the bill of a month from the given days' usage.

    ``fixed_fraction`` scales fixed monthly charges (1 = the whole month).
    """
    days = sorted((u for u in usages if u.present or u.synthetic), key=lambda u: u.day)
    all_days = month_days(month_first)
    n_days = len(all_days)
    missing: set[str] = set()
    energy: dict[tuple[str, str, Decimal | None, str], Decimal] = defaultdict(lambda: ZERO)
    dynamic_cost = ZERO
    dynamic_kwh = ZERO
    for usage in days:
        cost = day_cost(usage, tariffs, dynamic_estimate)
        missing.update(cost.missing)
        supplier = tariffs.supplier_on(usage.day)
        if supplier is not None and cost.supplier is not None:
            if supplier.kind == KIND_ET:
                energy[(C_SUPPLIER, "et", supplier.rates["et"], "kWh")] += kwh(usage.total)
            elif supplier.kind == KIND_VTMT:
                for period in (cal.VT, cal.MT):
                    amount = usage.periods.get(period, 0.0)
                    if amount:
                        energy[(C_SUPPLIER, period, supplier.rates[period], "kWh")] += kwh(amount)
            else:
                dynamic_cost += cost.supplier
                dynamic_kwh += kwh(usage.total)
        network = tariffs.network_on(usage.day)
        if network is not None and cost.network_energy is not None:
            for block, amount in usage.blocks.items():
                energy[(C_NETWORK_ENERGY, str(block), network.energy[block - 1], "kWh")] += kwh(
                    amount
                )
        contrib = tariffs.contributions_on(usage.day)
        if contrib is not None and cost.contributions is not None:
            total = kwh(usage.total)
            energy[(C_CONTRIBUTIONS, "market_operator", contrib.market_operator, "kWh")] += total
            energy[(C_CONTRIBUTIONS, "energy_efficiency", contrib.energy_efficiency, "kWh")] += (
                total
            )
            energy[(C_EXCISE, "excise", contrib.excise, "kWh")] += total

    lines: list[BillLine] = []
    order = {c: i for i, c in enumerate(CATEGORIES)}
    for (category, key, rate, unit), quantity in sorted(
        energy.items(), key=lambda item: (order[item[0][0]], item[0][1], item[0][2] or ZERO)
    ):
        if quantity:
            lines.append(_line(category, key, quantity, unit, rate, quantity * rate))
    if dynamic_kwh:
        lines.insert(
            0,
            _line(
                C_SUPPLIER,
                "dynamic",
                dynamic_kwh,
                "kWh",
                (dynamic_cost / dynamic_kwh).quantize(Decimal("0.00001")),
                dynamic_cost,
            ),
        )

    # Fixed monthly charges, weighted by the days each version is valid.
    # Count the days each (line, quantity, rate) applies; weight = days / month.
    fixed: dict[tuple[str, str, Decimal, Decimal, str], int] = defaultdict(int)
    blocks = cal.blocks_in_month(month_first)
    reduced_blocks: set[int] = set()
    if fixed_fraction > 0:
        for day in all_days:
            network = tariffs.network_on(day)
            power = tariffs.power_on(day)
            contrib = tariffs.contributions_on(day)
            supplier = tariffs.supplier_on(day)
            if blocks:
                if network is None:
                    missing.add(MISSING_NETWORK)
                elif power is None:
                    missing.add(MISSING_POWER)
                else:
                    for block in sorted(blocks):
                        rate, reduced = network.power_rate(block, month_first)
                        if reduced:
                            reduced_blocks.add(block)
                        fixed[
                            (C_NETWORK_POWER, str(block), power.blocks[block - 1], rate, "kW")
                        ] += 1
            if contrib is None or contrib.ove_spte is None:
                missing.add(MISSING_CONTRIBUTIONS)
            elif power is None or power.contribution_kw is None:
                missing.add(MISSING_CONTRIBUTION_POWER)
            else:
                fixed[
                    (C_CONTRIBUTIONS, "ove_spte", power.contribution_kw, contrib.ove_spte, "kW")
                ] += 1
            if supplier is not None and supplier.monthly_fee is not None:
                fixed[(C_FEE, "supplier_fee", Decimal(1), supplier.monthly_fee, "month")] += 1
    for (category, key, quantity, rate, unit), count in sorted(
        fixed.items(), key=lambda item: (order[item[0][0]], item[0][1])
    ):
        weight = Decimal(count) / n_days
        exact = quantity * rate * weight * fixed_fraction
        if exact == 0 and quantity == 0:
            continue
        note = (
            "temporary_reduction"
            if category == C_NETWORK_POWER and int(key) in reduced_blocks
            else None
        )
        if count != n_days:
            note = (note + ",partial_month") if note else "partial_month"
        lines.append(_line(category, key, quantity, unit, rate, exact, note))
    lines.sort(key=lambda line: order[line.category])

    # Excess power: informative only (see README); never guessed.
    excess: dict[int, dict[str, float | None]] = {}
    for usage in days:
        power = tariffs.power_on(usage.day)
        for block, peak in usage.peaks.items():
            contracted = float(power.blocks[block - 1]) if power else None
            current = excess.get(block)
            if current is None or peak > (current["peak_kw"] or 0):
                over = max(0.0, peak - contracted) if contracted is not None else None
                excess[block] = {
                    "peak_kw": round(peak, 3),
                    "contracted_kw": contracted,
                    "excess_kw": round(over, 3) if over is not None else None,
                }
    excess_status = EXCESS_UNAVAILABLE if excess_power_charged else EXCESS_NOT_CHARGED

    last = days[-1].day if days else None
    vat_contrib = tariffs.contributions_on(last or month_first)
    vat_rate = vat_contrib.vat if vat_contrib else None
    if vat_rate is None:
        missing.add(MISSING_VAT)
    subtotal = vat = total = None
    if not missing:
        subtotal = sum((line.amount for line in lines), ZERO)
        vat = money(subtotal * vat_rate)
        total = subtotal + vat
    return MonthBill(
        month=month_first,
        first=days[0].day if days else None,
        last=last,
        lines=lines,
        kwh=round(math.fsum(u.total for u in days), 6),
        days_with_data=sum(1 for u in days if not u.synthetic),
        complete_days=sum(1 for u in days if u.complete and not u.synthetic),
        days_in_month=n_days,
        present=sum(u.present for u in days if not u.synthetic),
        expected=sum(expected_intervals(d) for d in all_days),
        fixed_fraction=fixed_fraction,
        vat_rate=vat_rate,
        subtotal=subtotal,
        vat=vat,
        total=total,
        missing=sorted(missing),
        excess=dict(sorted(excess.items())),
        excess_status=excess_status,
        estimated=any(u.synthetic for u in days),
    )


def month_range(first: date) -> tuple[date, date]:
    return first, add_months(first, 1) - timedelta(days=1)
