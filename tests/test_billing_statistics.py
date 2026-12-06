"""Energy dashboard cost statistic against Home Assistant's real recorder."""

from __future__ import annotations

from datetime import UTC, date, datetime
from decimal import Decimal
import itertools
from zoneinfo import ZoneInfo

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import (
    list_statistic_ids,
    statistics_during_period,
)
import pytest
from pytest_homeassistant_custom_component.components.recorder.common import (
    async_wait_recording_done,
)

from custom_components.mojelektro_plus.billing.engine import day_cost
from custom_components.mojelektro_plus.const import CONF_BILLING
from custom_components.mojelektro_plus.statistics import cost_statistic_id
from custom_components.mojelektro_plus.timeutil import interval_end_epochs

from .billing_helpers import PETROL_CONFIG
from .conftest import make_entry
from .fake_api import METER

LJ = ZoneInfo("Europe/Ljubljana")
STAT = cost_statistic_id(METER)


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(recorder_mock, enable_custom_integrations):
    yield


def billing_entry(history: int = 1, **billing):
    entry = make_entry(history=history)
    return type(entry)(
        domain=entry.domain,
        title=entry.title,
        unique_id=entry.unique_id,
        data=dict(entry.data),
        options={**entry.options, CONF_BILLING: {"enabled": True, **PETROL_CONFIG, **billing}},
    )


async def _setup(hass, entry):
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    await async_wait_recording_done(hass)


async def _rows(hass):
    result = await get_instance(hass).async_add_executor_job(
        statistics_during_period,
        hass,
        datetime(2026, 1, 1, tzinfo=UTC),
        None,
        {STAT},
        "hour",
        None,
        {"sum", "state"},
    )
    return result.get(STAT, [])


def _variable_total(entry, first: date, last: date) -> Decimal:
    billing = entry.runtime_data.billing
    return sum(
        (
            day_cost(u, billing.tariffs).variable_incl
            for d, u in billing.usage.items()
            if first <= d <= last and u.present
        ),
        Decimal(0),
    )


async def test_cost_statistic_matches_variable_costs(hass, fake_api):
    entry = billing_entry()
    await _setup(hass, entry)
    ids = await get_instance(hass).async_add_executor_job(list_statistic_ids, hass)
    meta = next(i for i in ids if i["statistic_id"] == STAT)
    assert meta["statistics_unit_of_measurement"] == "EUR"
    assert meta["has_sum"] is True
    assert meta["source"] == "mojelektro_plus"

    rows = await _rows(hass)
    assert rows
    for prev, cur in itertools.pairwise(rows):
        assert cur["sum"] == pytest.approx(prev["sum"] + cur["state"], abs=1e-5)
    starts = [datetime.fromtimestamp(r["start"], UTC) for r in rows]
    # Placed at measurement time: nothing after the last measured hour.
    assert max(starts) == datetime(2026, 4, 9, 23, tzinfo=LJ).astimezone(UTC)
    # Variable costs only (no fixed charges, no forecast): equal to the day sums.
    expected = _variable_total(entry, date(2026, 3, 1), date(2026, 4, 9))
    assert rows[-1]["sum"] == pytest.approx(float(expected), abs=0.01)


async def test_cost_statistic_reimport_is_idempotent(hass, fake_api):
    entry = billing_entry(history=0)
    await _setup(hass, entry)
    first = await _rows(hass)
    await entry.runtime_data.async_refresh()
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    await async_wait_recording_done(hass)
    second = await _rows(hass)
    assert [(r["start"], round(r["sum"], 6)) for r in first] == [
        (r["start"], round(r["sum"], 6)) for r in second
    ]


async def test_correction_rewrites_later_cost_sums(hass, fake_api):
    entry = billing_entry(history=0)
    await _setup(hass, entry)
    before = await _rows(hass)
    target = next(iter(interval_end_epochs(date(2026, 4, 5))))
    old = entry.runtime_data.store.registers["import"].get(target)[0]
    fake_api.overrides[("import", target)] = old + 2.0
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    await async_wait_recording_done(hass)
    after = await _rows(hass)
    assert len(after) == len(before)
    # 2 kWh at 00:00-00:15 on 5 April 2026 (Easter Sunday, low season,
    # work-free): block 5 of the 2026-03 URO tariffs for group 0.
    rate = (
        Decimal("0.11795")
        + Decimal("0.01299")
        + Decimal("0.00013")
        + Decimal("0.00080")
        + Decimal("0.00153")
    )
    delta = float(2 * rate * Decimal("1.22"))
    hour = datetime(2026, 4, 5, tzinfo=LJ).timestamp()
    for b, a in zip(before, after, strict=True):
        assert a["sum"] - b["sum"] == pytest.approx(delta if b["start"] >= hour else 0.0, abs=1e-5)


async def test_tariff_change_rewrites_statistic(hass, fake_api):
    entry = billing_entry(history=0)
    await _setup(hass, entry)
    before = await _rows(hass)
    billing = dict(entry.options[CONF_BILLING])
    billing["supplier_versions"] = [
        *billing["supplier_versions"],
        {"valid_from": "2026-04-05", "kind": "et", "et": "0.2"},
    ]
    hass.config_entries.async_update_entry(entry, options={**entry.options, CONF_BILLING: billing})
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    await async_wait_recording_done(hass)
    after = await _rows(hass)
    assert len(after) == len(before)
    cut = datetime(2026, 4, 5, tzinfo=LJ).timestamp()
    for b, a in zip(before, after, strict=True):
        if b["start"] < cut:
            assert a["sum"] == pytest.approx(b["sum"], abs=1e-6)
        else:
            assert a["state"] > b["state"] or b["state"] == 0


async def test_remove_entry_clears_cost_statistic(hass, fake_api):
    entry = billing_entry(history=0)
    await _setup(hass, entry)
    assert await _rows(hass)
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    await async_wait_recording_done(hass)
    assert not await _rows(hass)
