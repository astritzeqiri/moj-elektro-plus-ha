"""Shared helpers for the billing tests (no network, no Home Assistant)."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Callable
from datetime import date

from custom_components.mojelektro_plus.api import Reading
from custom_components.mojelektro_plus.billing import calendar as cal
from custom_components.mojelektro_plus.billing.engine import day_usage
from custom_components.mojelektro_plus.billing.providers.manual import ManualProvider
from custom_components.mojelektro_plus.billing.providers.uro import UroDatasetProvider
from custom_components.mojelektro_plus.billing.tariff_repository import TariffSet
from custom_components.mojelektro_plus.data import RegisterData
from custom_components.mojelektro_plus.timeutil import interval_end_epochs, month_days

# The household-specific reference invoice (Petrol Osnovni paket, ET,
# Elektro Maribor, user group 0, November 2026). These are NOT universal
# Slovenian tariffs; they are only the configuration of that household.
PETROL_CONFIG = {
    "user_group": 0,
    "supplier_versions": [
        {
            "valid_from": "2026-01-01",
            "supplier": "Petrol",
            "package": "Petrol Osnovni paket",
            "kind": "et",
            "et": "0.11795",
            "monthly_fee": "1.98",
        }
    ],
    "contribution_versions": [
        {
            "valid_from": "2026-01-01",
            "market_operator": "0.00013",
            "energy_efficiency": "0.00080",
            "excise": "0.00153",
            "ove_spte": "0.77562",
            "vat_percent": "22",
        }
    ],
    "power_versions": [
        {
            "valid_from": "2026-01-01",
            "block_1": "3.4",
            "block_2": "5.0",
            "block_3": "5.0",
            "block_4": "5.0",
            "block_5": "5.0",
            "contribution_kw": "3.4",
        },
        # From the invoice: 3.4 kW in all five blocks for 2027.
        {
            "valid_from": "2027-01-01",
            "block_1": "3.4",
            "block_2": "3.4",
            "block_3": "3.4",
            "block_4": "3.4",
            "block_5": "3.4",
            "contribution_kw": "3.4",
        },
    ],
}


def tariffs_for(config: dict) -> TariffSet:
    manual = ManualProvider(config)
    group = int(config.get("user_group", 0))
    return TariffSet(
        suppliers=manual.suppliers(),
        network=UroDatasetProvider().network(group) + manual.network_overrides(group),
        contributions=manual.contributions(),
        power=manual.power(),
    )


def register_with(values: dict[int, float]) -> RegisterData:
    data = RegisterData()
    data.merge([Reading(end, value) for end, value in values.items()])
    return data


def month_with_block_totals(month_first: date, targets: dict[int, float]) -> RegisterData:
    """A register whose month splits into exactly ``targets`` kWh per block."""
    by_block: dict[int, list[int]] = defaultdict(list)
    for day in month_days(month_first):
        for end in interval_end_epochs(day):
            by_block[cal.interval_block(end)].append(end)
    values: dict[int, float] = {}
    for block, ends in by_block.items():
        target = targets.get(block, 0.0)
        each = round(target / len(ends), 6)
        for end in ends[:-1]:
            values[end] = each
        values[ends[-1]] = round(target - each * (len(ends) - 1), 6)
    return register_with(values)


def flat_day(day: date, total: float) -> dict[int, float]:
    ends = list(interval_end_epochs(day))
    return {end: total / len(ends) for end in ends}


def usages(register: RegisterData, days: list[date]) -> dict:
    return {d: day_usage(register, d) for d in days}


def by_hour(day: date, fn: Callable[[int], float]) -> dict[int, float]:
    """Interval values for a day, each from ``fn(local hour)``."""
    return {end: fn(cal.local_start(end)[1]) for end in interval_end_epochs(day)}
