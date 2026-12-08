"""Tariff calendar, billing engine and forecast (pure, no Home Assistant)."""

from __future__ import annotations

from datetime import date, datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

import pytest

from custom_components.mojelektro_plus.billing import calendar as cal
from custom_components.mojelektro_plus.billing.engine import (
    C_CONTRIBUTIONS,
    C_EXCISE,
    C_FEE,
    C_NETWORK_ENERGY,
    C_NETWORK_POWER,
    C_SUPPLIER,
    EXCESS_NOT_CHARGED,
    MISSING_BLOCKS,
    MISSING_SPOT,
    MISSING_SUPPLIER,
    day_cost,
    day_usage,
    month_bill,
)
from custom_components.mojelektro_plus.billing.forecasting import (
    METHOD_ROLLING_7,
    METHOD_WEEKDAY_PROFILE,
    forecast_month,
)
from custom_components.mojelektro_plus.billing.models import excl_vat
from custom_components.mojelektro_plus.timeutil import (
    expected_intervals,
    interval_end_epochs,
    month_days,
)

from .billing_helpers import (
    PETROL_CONFIG,
    flat_day,
    month_with_block_totals,
    register_with,
    tariffs_for,
    usages,
)

LJ = ZoneInfo("Europe/Ljubljana")


def block(y, m, d, hour, minute=0) -> int | None:
    start = datetime(y, m, d, hour, minute, tzinfo=LJ)
    return cal.interval_block(int(start.timestamp()) + 900)


# ---------------------------------------------------------------- calendar


def test_every_table_covers_24_hours_with_at_most_three_blocks_per_day():
    for scheme in cal.SCHEMES:
        for table in scheme.tables.values():
            assert len(table) == 24
            # At most three blocks a day (2027 work-free days use only two).
            assert 2 <= len(set(table)) <= 3


def test_2026_blocks_by_season_and_day_type():
    # Monday 2 November 2026, high season working day.
    assert block(2026, 11, 2, 3) == 3
    assert block(2026, 11, 2, 6, 45) == 2
    assert block(2026, 11, 2, 7) == 1
    assert block(2026, 11, 2, 14, 30) == 2
    assert block(2026, 11, 2, 19, 45) == 1
    assert block(2026, 11, 2, 21) == 2
    assert block(2026, 11, 2, 22) == 3
    # Saturday 7 November: high season work-free day has no block 1.
    assert block(2026, 11, 7, 8) == 2
    assert block(2026, 11, 7, 23) == 4
    # Low season: Tuesday 2 June and Saturday 6 June 2026.
    assert block(2026, 6, 2, 10) == 2
    assert block(2026, 6, 2, 2) == 4
    assert block(2026, 6, 6, 10) == 3
    assert block(2026, 6, 6, 2) == 5


def test_2027_blocks_use_the_new_table():
    # Monday 4 January 2027.
    assert block(2027, 1, 4, 8) == 1
    assert block(2027, 1, 4, 13) == 2
    assert block(2027, 1, 4, 18) == 1
    assert block(2027, 1, 4, 21) == 2
    assert block(2027, 1, 4, 23) == 3
    # Saturday 9 January 2027.
    assert block(2027, 1, 9, 13) == 4
    assert block(2027, 1, 9, 18) == 3
    # Low season working day (Tuesday 1 June 2027) and work-free day.
    assert block(2027, 6, 1, 8) == 3
    assert block(2027, 6, 1, 13) == 4
    assert block(2027, 6, 1, 23) == 5
    assert block(2027, 6, 5, 13) == 5
    assert block(2027, 6, 5, 8) == 4


def test_public_holidays_are_work_free():
    assert cal.easter_sunday(2026) == date(2026, 4, 5)
    assert cal.easter_sunday(2027) == date(2027, 3, 28)
    for day in (
        date(2026, 1, 1),
        date(2026, 1, 2),
        date(2026, 4, 6),  # Easter Monday
        date(2026, 4, 27),
        date(2026, 5, 1),
        date(2026, 6, 25),
        date(2026, 12, 25),
        date(2026, 12, 24 + 2),
    ):
        assert cal.is_work_free(day), day
    assert not cal.is_work_free(date(2026, 12, 24))  # Thursday, not a holiday
    # Christmas 2026 is a Friday in high season: no block 1 at 8:00.
    assert block(2026, 12, 25, 8) == 2
    assert block(2026, 12, 24, 8) == 1


def test_no_network_blocks_before_the_reform():
    assert block(2024, 9, 30, 12) is None
    assert block(2024, 10, 1, 12) is not None
    assert cal.blocks_in_month(date(2024, 9, 1)) == frozenset()


def test_blocks_in_month():
    assert cal.blocks_in_month(date(2026, 11, 1)) == {1, 2, 3, 4}
    assert cal.blocks_in_month(date(2026, 6, 1)) == {2, 3, 4, 5}
    assert cal.blocks_in_month(date(2027, 1, 1)) == {1, 2, 3, 4}
    assert cal.blocks_in_month(date(2027, 6, 1)) == {3, 4, 5}


def test_dst_days_classify_every_interval():
    # 25 October 2026: 100 intervals, the 2:00 hour happens twice.
    autumn = date(2026, 10, 25)
    ends = list(interval_end_epochs(autumn))
    assert len(ends) == expected_intervals(autumn) == 100
    assert {cal.interval_block(e) for e in ends} == {3, 4, 5}
    # 29 March 2026: 92 intervals.
    spring = date(2026, 3, 29)
    usage = day_usage(register_with(flat_day(spring, 9.2)), spring)
    assert usage.present == usage.expected == 92
    assert sum(usage.blocks.values()) == pytest.approx(9.2)


def test_supplier_vt_mt_schedule():
    assert cal.supplier_period(date(2026, 11, 2), 6) == cal.VT
    assert cal.supplier_period(date(2026, 11, 2), 21) == cal.VT
    assert cal.supplier_period(date(2026, 11, 2), 22) == cal.MT
    assert cal.supplier_period(date(2026, 11, 2), 5) == cal.MT
    assert cal.supplier_period(date(2026, 11, 7), 12) == cal.MT  # Saturday


# ------------------------------------------------------- Petrol invoice


NOV = date(2026, 11, 1)
INVOICE_BLOCKS = {1: 268.0, 2: 246.0, 3: 268.0, 4: 97.0}


@pytest.fixture(scope="module")
def november():
    register = month_with_block_totals(NOV, INVOICE_BLOCKS)
    return register, list(usages(register, month_days(NOV)).values())


def _cat(bill, category, key=None):
    return sum(
        line.amount
        for line in bill.lines
        if line.category == category and (key is None or line.key == key)
    )


def test_petrol_november_2026_invoice_reconciles_to_the_cent(november):
    _register, days = november
    bill = month_bill(days, NOV, tariffs_for(PETROL_CONFIG))
    assert bill.missing == []
    assert bill.kwh == pytest.approx(879.0)
    assert {k: round(v, 3) for k, v in _usage_blocks(days).items()} == INVOICE_BLOCKS

    assert _cat(bill, C_SUPPLIER) == Decimal("103.68")
    network = _cat(bill, C_NETWORK_ENERGY) + _cat(bill, C_NETWORK_POWER)
    assert network == Decimal("33.34")
    assert _cat(bill, C_NETWORK_ENERGY) == Decimal("17.21")
    assert _cat(bill, C_NETWORK_POWER) == Decimal("16.13")
    assert _cat(bill, C_CONTRIBUTIONS) + _cat(bill, C_EXCISE) == Decimal("4.79")
    assert _cat(bill, C_FEE) == Decimal("1.98")
    assert bill.subtotal == Decimal("143.79")
    assert bill.vat == Decimal("31.63")
    assert bill.total == Decimal("175.42")

    # Network power uses the reduced high-season block 1 rate and only the
    # blocks that occur in November (no block 5).
    power = {line.key: line for line in bill.lines if line.category == C_NETWORK_POWER}
    assert set(power) == {"1", "2", "3", "4"}
    assert power["1"].rate == Decimal("2.67611")
    assert power["1"].note == "temporary_reduction"
    assert power["1"].quantity == Decimal("3.4")
    energy = {line.key: line.rate for line in bill.lines if line.category == C_NETWORK_ENERGY}
    assert energy == {
        "1": Decimal("0.02217"),
        "2": Decimal("0.01998"),
        "3": Decimal("0.01717"),
        "4": Decimal("0.01805"),
    }
    assert bill.excess_status == EXCESS_NOT_CHARGED
    assert bill.category_totals()["excess_power"] == 0


def _usage_blocks(days):
    out: dict[int, float] = {}
    for u in days:
        for b, v in u.blocks.items():
            out[b] = out.get(b, 0.0) + v
    return out


def test_contracted_power_changes_by_effective_date():
    jan = date(2027, 1, 1)
    register = month_with_block_totals(jan, {1: 200.0, 2: 150.0, 3: 300.0, 4: 100.0})
    bill = month_bill(usages(register, month_days(jan)).values(), jan, tariffs_for(PETROL_CONFIG))
    power = {line.key: line for line in bill.lines if line.category == C_NETWORK_POWER}
    assert {k: line.quantity for k, line in power.items()} == dict.fromkeys(
        ("1", "2", "3", "4"), Decimal("3.4")
    )
    # Reduced block 1 rate for January and February 2027.
    assert power["1"].rate == Decimal("2.26759")
    assert _cat(bill, C_NETWORK_POWER) == Decimal("16.99")


def test_power_change_in_the_middle_of_a_month_is_weighted_by_days():
    config = {
        **PETROL_CONFIG,
        "power_versions": [
            *PETROL_CONFIG["power_versions"][:1],
            {
                "valid_from": "2026-11-16",
                **{f"block_{i}": "6" for i in range(1, 6)},
                "contribution_kw": "3.4",
            },
        ],
    }
    register = month_with_block_totals(NOV, INVOICE_BLOCKS)
    bill = month_bill(usages(register, month_days(NOV)).values(), NOV, tariffs_for(config))
    block2 = [line for line in bill.lines if line.category == C_NETWORK_POWER and line.key == "2"]
    assert len(block2) == 2
    assert all(line.note == "partial_month" for line in block2)
    expected = Decimal("5.0") * Decimal("1.09230") / 2 + Decimal(6) * Decimal("1.09230") / 2
    assert sum(line.exact for line in block2) == pytest.approx(expected)


# -------------------------------------------------- variable and tariffs


def test_vat_inclusive_manual_prices_are_normalised_once():
    vat = Decimal("0.22")
    gross = Decimal("0.11795") * (1 + vat)
    config = {
        **PETROL_CONFIG,
        "supplier_versions": [
            {"valid_from": "2026-01-01", "kind": "et", "et": str(gross), "includes_vat": True}
        ],
    }
    tariffs = tariffs_for(config)
    version = tariffs.supplier_on(NOV)
    assert version.rates["et"] == pytest.approx(Decimal("0.11795"))
    assert version.vat_included_at_source
    assert excl_vat(gross, vat) == pytest.approx(Decimal("0.11795"))
    day = date(2026, 11, 3)
    cost = day_cost(day_usage(register_with(flat_day(day, 9.6)), day), tariffs)
    # VAT is applied exactly once on top of the excl. VAT variable cost.
    assert cost.variable_incl == pytest.approx(cost.variable_excl * Decimal("1.22"))
    assert cost.supplier == pytest.approx(Decimal("1.13232"))


def test_dual_tariff_vt_mt():
    config = {
        **PETROL_CONFIG,
        "supplier_versions": [
            {"valid_from": "2026-01-01", "kind": "vtmt", "vt": "0.13", "mt": "0.09"}
        ],
    }
    day = date(2026, 11, 3)  # Tuesday
    usage = day_usage(register_with(flat_day(day, 24.0)), day)
    assert usage.periods == {"mt": 8.0, "vt": 16.0}
    cost = day_cost(usage, tariffs_for(config))
    assert cost.supplier == Decimal("16") * Decimal("0.13") + Decimal("8") * Decimal("0.09")


def test_dynamic_prices_use_the_interval_price_plus_margin():
    config = {
        **PETROL_CONFIG,
        "supplier_versions": [{"valid_from": "2026-01-01", "kind": "dynamic", "margin": "0.01"}],
    }
    tariffs = tariffs_for(config)
    day = date(2026, 11, 3)
    values = flat_day(day, 9.6)
    usage = day_usage(register_with(values), day)
    assert day_cost(usage, tariffs).missing == [MISSING_SPOT]
    tariffs.spot = {
        end: Decimal("0.20") if i < 48 else Decimal("0.05") for i, end in enumerate(values)
    }
    cost = day_cost(usage, tariffs)
    assert cost.supplier == pytest.approx(
        Decimal("4.8") * Decimal("0.21") + Decimal("4.8") * Decimal("0.06")
    )


def test_market_prices_carry_forward_from_the_latest_full_day():
    """No newer market prices: later intervals reuse the latest full day, slot by slot."""
    config = {
        **PETROL_CONFIG,
        "supplier_versions": [{"valid_from": "2026-01-01", "kind": "dynamic", "margin": "0.01"}],
    }
    tariffs = tariffs_for(config)
    known, gap, next_day = date(2026, 11, 2), date(2026, 11, 3), date(2026, 11, 4)
    spot = {
        end: Decimal("0.20") if i < 48 else Decimal("0.05")
        for i, end in enumerate(interval_end_epochs(known))
    }
    # A partial later day: the template stays the latest *full* day.
    partial = list(interval_end_epochs(next_day))[:4]
    spot.update({end: Decimal("0.30") for end in partial})
    tariffs.spot = spot
    gap_ends = list(interval_end_epochs(gap))
    # Off by default: missing stays missing.
    assert tariffs.spot_price(list(interval_end_epochs(next_day))[10]) is None

    tariffs.spot_carry_forward = True
    assert tariffs.spot_carried_from == known
    # Gaps before the last known price are not filled.
    assert tariffs.spot_price(gap_ends[0]) is None
    later = list(interval_end_epochs(next_day))
    assert tariffs.spot_price(later[3]) == Decimal("0.30")
    assert tariffs.spot_price(later[4]) == Decimal("0.20")  # 01:00 slot of the known day
    assert tariffs.spot_price(later[60]) == Decimal("0.05")  # 15:00 slot
    usage = day_usage(register_with(flat_day(date(2026, 11, 5), 9.6)), date(2026, 11, 5))
    cost = day_cost(usage, tariffs)
    assert cost.missing == []
    assert cost.supplier == pytest.approx(
        Decimal("4.8") * Decimal("0.21") + Decimal("4.8") * Decimal("0.06")
    )


def test_supplier_tariff_change_during_a_month_gives_two_lines():
    config = {
        **PETROL_CONFIG,
        "supplier_versions": [
            *PETROL_CONFIG["supplier_versions"],
            {"valid_from": "2026-11-16", "kind": "et", "et": "0.10", "monthly_fee": "1.98"},
        ],
    }
    register = month_with_block_totals(NOV, INVOICE_BLOCKS)
    bill = month_bill(usages(register, month_days(NOV)).values(), NOV, tariffs_for(config))
    supplier = [line for line in bill.lines if line.category == C_SUPPLIER]
    assert sorted(line.rate for line in supplier) == [Decimal("0.10"), Decimal("0.11795")]
    assert sum(line.quantity for line in supplier) == pytest.approx(Decimal("879"))


def test_network_tariff_change_on_1_march_2026():
    days = [date(2026, 2, 27), date(2026, 3, 2)]
    register = register_with({k: v for d in days for k, v in flat_day(d, 9.6).items()})
    tariffs = tariffs_for(PETROL_CONFIG)
    feb = day_cost(day_usage(register, days[0]), tariffs)
    mar = day_cost(day_usage(register, days[1]), tariffs)
    assert tariffs.network_on(days[0]).valid_from == date(2025, 1, 1)
    assert tariffs.network_on(days[1]).valid_from == date(2026, 3, 1)
    assert feb.network_energy != mar.network_energy


def test_missing_prices_are_never_zero():
    old = date(2024, 6, 3)  # before network blocks and before any tariff
    cost = day_cost(day_usage(register_with(flat_day(old, 10.0)), old), tariffs_for(PETROL_CONFIG))
    assert MISSING_SUPPLIER in cost.missing and MISSING_BLOCKS in cost.missing
    assert cost.variable_excl is None and cost.variable_incl is None
    bill = month_bill(
        [day_usage(register_with(flat_day(old, 10.0)), old)],
        date(2024, 6, 1),
        tariffs_for(PETROL_CONFIG),
    )
    assert bill.total is None and bill.missing


def test_manual_network_override_wins_over_the_dataset():
    config = {
        **PETROL_CONFIG,
        "network_overrides": [
            {
                "valid_from": "2026-11-01",
                **{f"energy_{i}": "0.03" for i in range(1, 6)},
                **{f"power_{i}": "1" for i in range(1, 6)},
            }
        ],
    }
    tariffs = tariffs_for(config)
    assert tariffs.network_on(NOV).source == "manual"
    assert tariffs.network_on(date(2026, 10, 31)).source == "uro_dataset"
    assert tariffs.overrides_active


def test_partial_and_missing_days_have_coverage():
    day = date(2026, 11, 3)
    values = dict(list(flat_day(day, 9.6).items())[:50])
    usage = day_usage(register_with(values), day)
    assert not usage.complete and usage.coverage == pytest.approx(52.08)


def test_records_flatten_every_version():
    records = tariffs_for(PETROL_CONFIG).records()
    categories = {r.category for r in records}
    assert {
        "supplier_energy",
        "network_energy",
        "network_power",
        "fixed_monthly",
        "vat",
    } <= categories
    assert all(r.currency == "EUR" and not r.vat_included for r in records)
    reduced = [r for r in records if r.period == "temporary_reduction" and r.user_group == 0]
    assert any(r.valid_from == date(2026, 11, 1) for r in reduced)


# ---------------------------------------------------------------- forecast


DECEMBER = {
    date(2026, 12, 1): 38.142,
    date(2026, 12, 2): 41.904,
    date(2026, 12, 3): 42.990,
    date(2026, 12, 4): 39.713,
    date(2026, 12, 5): 40.851,
}


def test_forecast_december_2026_fixture():
    values = {k: v for d, total in DECEMBER.items() for k, v in flat_day(d, total).items()}
    # Day 6 is partial (delayed data): it must not count as a complete day.
    values.update(dict(list(flat_day(date(2026, 12, 6), 40).items())[:20]))
    register = register_with(values)
    days = usages(register, month_days(date(2026, 12, 1)))
    tariffs = tariffs_for(PETROL_CONFIG)
    forecast = forecast_month(days, date(2026, 12, 7), tariffs)
    assert forecast.complete_days == 5
    assert forecast.complete_kwh == pytest.approx(203.6)
    assert forecast.average_daily_kwh == pytest.approx(40.72)
    assert forecast.remaining_days == 26
    assert forecast.projected_kwh == pytest.approx(1262.32)
    assert forecast.latest_data_day == date(2026, 12, 6)

    bill = forecast.bill
    assert bill.estimated and bill.missing == []
    assert bill.kwh == pytest.approx(1262.32)
    # Fixed charges are included exactly once, in full.
    fee = [line for line in bill.lines if line.category == C_FEE]
    assert [line.amount for line in fee] == [Decimal("1.98")]
    power = sum(line.amount for line in bill.lines if line.category == C_NETWORK_POWER)
    assert power == Decimal("16.13")
    # Projected variable = actual complete days + projected remaining days.
    total_variable = forecast.actual_variable_incl + forecast.remaining_variable_incl
    assert total_variable == pytest.approx(
        bill.variable_excl() * Decimal("1.22"), abs=Decimal("0.2")
    )
    assert bill.total > Decimal("200")


def test_forecast_falls_back_and_respects_day_types():
    register = register_with(
        {
            k: v
            for d in range(1, 15)
            for k, v in flat_day(
                date(2026, 11, d), 30 if date(2026, 11, d).weekday() < 5 else 50
            ).items()
        }
    )
    days = usages(register, month_days(date(2026, 11, 1)) + month_days(date(2026, 12, 1)))
    tariffs = tariffs_for(PETROL_CONFIG)
    # 1 December: no complete December day yet -> rolling 7-day fallback.
    early = forecast_month(days, date(2026, 12, 1), tariffs)
    assert early.fallback and early.method_used == METHOD_ROLLING_7
    profile = forecast_month(days, date(2026, 11, 15), tariffs, METHOD_WEEKDAY_PROFILE)
    flat = forecast_month(days, date(2026, 11, 15), tariffs)
    assert profile.projected_kwh != flat.projected_kwh
    # 16 remaining days: 12 working (incl. none holidays) and 4 weekend days.
    working = sum(1 for d in range(15, 31) if not cal.is_work_free(date(2026, 11, d)))
    assert profile.projected_kwh == pytest.approx(
        flat.complete_kwh + working * 30 + (16 - working) * 50
    )


def test_no_forecast_without_complete_days():
    assert forecast_month({}, date(2026, 12, 7), tariffs_for(PETROL_CONFIG)) is None


def test_forecast_never_counts_missing_days_as_zero():
    values = {k: v for d, total in DECEMBER.items() for k, v in flat_day(d, total).items()}
    # 3 December missing completely.
    for end in interval_end_epochs(date(2026, 12, 3)):
        values.pop(end)
    days = usages(register_with(values), month_days(date(2026, 12, 1)))
    forecast = forecast_month(days, date(2026, 12, 7), tariffs_for(PETROL_CONFIG))
    assert forecast.complete_days == 4
    assert forecast.average_daily_kwh == pytest.approx((203.6 - 42.990) / 4)
    assert forecast.projected_kwh == pytest.approx(forecast.average_daily_kwh * 31)
    assert date(2026, 12, 1) + timedelta(days=30) == date(2026, 12, 31)


def test_period_bill_full_month_matches_the_invoice(november):
    from custom_components.mojelektro_plus.billing.summary import period_bill

    _register, days = november
    usage = {u.day: u for u in days}
    tariffs = tariffs_for(PETROL_CONFIG)
    period = period_bill(usage, NOV, date(2026, 11, 30), date(2026, 12, 6), tariffs, False)
    assert period["kind"] == "month"
    assert period["total"] == pytest.approx(175.42)
    assert period["vat"] == pytest.approx(31.63)
    assert period["fixed_prorated"] is False
    assert period["coverage"] == 100.0
    assert period["effective_price"] == pytest.approx(175.42 / 879.0, abs=1e-5)
    assert len(period["months"]) == 1


def test_period_bill_prorates_fixed_charges_and_spans_months(november):
    from custom_components.mojelektro_plus.billing.summary import period_bill

    _register, days = november
    usage = {u.day: u for u in days}
    tariffs = tariffs_for(PETROL_CONFIG)
    week = period_bill(
        usage, date(2026, 11, 10), date(2026, 11, 16), date(2026, 12, 6), tariffs, False
    )
    assert week["kind"] == "range"
    assert week["fixed_prorated"] is True
    month = month_bill(days, NOV, tariffs)
    fee = float(_cat(month, C_FEE))
    assert week["categories"]["supplier_fee"] == pytest.approx(round(fee * 7 / 30, 2), abs=0.011)
    # A range past the latest reading: only the priced month counts, and the
    # days not yet published are not counted as gaps.
    span = period_bill(
        usage, date(2026, 11, 25), date(2026, 12, 3), date(2026, 12, 6), tariffs, False
    )
    assert len(span["months"]) == 1
    assert span["coverage"] == 100.0
    assert span["data_last"] == "2026-11-30"


def test_period_bill_unknown_prices_stay_unknown(november):
    from custom_components.mojelektro_plus.billing.summary import period_bill

    _register, days = november
    usage = {u.day: u for u in days}
    config = {k: v for k, v in PETROL_CONFIG.items() if k != "contribution_versions"}
    period = period_bill(
        usage, NOV, date(2026, 11, 30), date(2026, 12, 6), tariffs_for(config), False
    )
    assert period["total"] is None
    assert period["categories"]["contributions"] is None
    assert "contributions" in period["missing"]
