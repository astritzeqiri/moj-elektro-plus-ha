"""Selectra provider with a mocked HTTP API (the real service is never called).

Payloads follow the published OpenAPI description of the Electricity
Planning API (``/planning/qualification``, ``/planning/details`` with
``api_version: 2``, ``/planning/prices``). They are test inputs, not real
Selectra prices.
"""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
import json

from homeassistant.data_entry_flow import FlowResultType
import pytest

from custom_components.mojelektro_plus.billing.manager import merge_versions
from custom_components.mojelektro_plus.billing.models import (
    DEFAULT_VAT,
    KIND_ET,
    KIND_VTMT,
    SOURCE_SELECTRA,
    SupplierVersion,
)
from custom_components.mojelektro_plus.billing.providers.selectra import (
    API_BASE,
    SelectraAuthError,
    SelectraClient,
    SelectraForbidden,
    SelectraInputError,
    SelectraRateLimited,
    SelectraUnsupported,
    answer_value,
    normalize_details,
    parse_spot,
    question_options,
)
from custom_components.mojelektro_plus.const import CONF_BILLING, CONF_SELECTRA_TOKEN
from custom_components.mojelektro_plus.timeutil import local_today

from .billing_helpers import PETROL_CONFIG
from .conftest import make_entry

SELECTRA_TOKEN = "selectra-test-token"
VAT_LINE = {
    "key": "vat",
    "name": "DDV",
    "type": "interval",
    "value": 22,
    "unit_code": {"currency": None, "scale": 0.01, "per": None},
}


def details(category="flat_rate", supply=None, vat_mode="excl", **extra):
    return {
        "category": category,
        "vat_mode": vat_mode,
        "currency": "EUR",
        "valid_from": "2026-01-01",
        "valid_until": None,
        "offer": {
            "name": {"sl": "Osnovni paket"},
            "provider": {"name": "PETROL d.d., Ljubljana"},
            "slug": "petrol-osnovni",
        },
        "supply": {
            "features": supply
            if supply is not None
            else [
                {
                    "key": "energy",
                    "name": "Energija",
                    "type": "consumption",
                    "value": 117.95,
                    "unit_code": {"currency": "EUR", "scale": 1, "per": "MWh"},
                },
                {
                    "key": "fee",
                    "name": "Mesečno nadomestilo",
                    "type": "subscription",
                    "value": 1.98,
                    "unit_code": {"currency": "EUR", "scale": 1, "per": "month"},
                },
            ]
        },
        "network": {"features": []},
        "country_prices": {"features": [VAT_LINE]},
        **extra,
    }


# ------------------------------------------------------------- normalising


def test_flat_rate_details():
    version = normalize_details(details(), DEFAULT_VAT)
    assert version.kind == KIND_ET
    assert version.rates == {"et": Decimal("0.11795")}
    assert version.monthly_fee == Decimal("1.98")
    assert version.source == SOURCE_SELECTRA
    assert version.supplier == "PETROL d.d., Ljubljana"
    assert version.package == "Osnovni paket"
    assert version.valid_from == date(2026, 1, 1)
    assert version.vat_included_at_source is False


def test_vat_included_prices_are_converted_once():
    supply = [
        {
            "key": "vt",
            "name": "VT",
            "type": "consumption",
            "value": 0.17080,
            "period_names": ["VT"],
            "unit_code": {"currency": "EUR", "scale": 1, "per": "kWh"},
        },
        {
            "key": "mt",
            "name": "MT",
            "type": "consumption",
            "value": 0.13420,
            "period_names": ["MT"],
            "unit_code": {"currency": "EUR", "scale": 1, "per": "kWh"},
        },
    ]
    version = normalize_details(details("time_of_use", supply, vat_mode="incl"), DEFAULT_VAT)
    assert version.kind == KIND_VTMT
    assert version.rates["vt"] == Decimal("0.17080") / Decimal("1.22")
    assert version.rates["mt"] == Decimal("0.13420") / Decimal("1.22")
    assert version.vat_included_at_source is True
    assert version.monthly_fee is None


@pytest.mark.parametrize("category", ["dynamic", "demand_response"])
def test_unsupported_categories(category):
    with pytest.raises(SelectraUnsupported):
        normalize_details(details(category), DEFAULT_VAT)


def test_unmappable_periods_are_rejected():
    supply = [
        {
            "key": "p1",
            "type": "consumption",
            "value": 0.2,
            "period_names": ["Konica"],
            "unit_code": {"currency": "EUR", "scale": 1, "per": "kWh"},
        }
    ]
    with pytest.raises(SelectraUnsupported):
        normalize_details(details("time_of_use", supply), DEFAULT_VAT)


def test_spot_prices_map_to_interval_ends():
    payload = {
        "currency": "EUR",
        "prices": [
            {"start": "2026-04-09T22:00:00Z", "end": "2026-04-09T22:15:00Z", "price": 0.081},
            {"start": "2026-04-09T22:15:00Z", "end": "2026-04-09T23:15:00Z", "price": -0.002},
            {"start": "bad", "end": "2026-04-09T23:30:00Z", "price": 0.1},
        ],
    }
    prices = parse_spot(payload)
    start = int(datetime(2026, 4, 9, 22, tzinfo=UTC).timestamp())
    assert prices[start + 900] == Decimal("0.081")
    # An hourly slot covers four quarter-hours; negative prices are kept.
    assert [prices[start + 900 * i] for i in range(2, 6)] == [Decimal("-0.002")] * 4
    assert len(prices) == 5


def test_questions_and_answers():
    select = {"type": "select", "field": "provider_id", "options": {"12": "Petrol"}}
    assert question_options(select) == {"12": "Petrol"}
    assert answer_value(select, "12") == 12
    listed = {
        "type": "select",
        "field": "custom_prices",
        "options": [{"value": "no", "label": "Ne"}],
    }
    assert question_options(listed) == {"no": "Ne"}
    assert answer_value(listed, "no") == "no"
    assert answer_value({"type": "number", "field": "consumption"}, "3200") == 3200.0
    assert answer_value({"type": "select", "field": "off_peak_hours_id"}, "d:1") == "d:1"


def test_merge_versions_keeps_history():
    def version(start: str, price: str) -> SupplierVersion:
        return SupplierVersion(
            valid_from=date.fromisoformat(start),
            valid_to=None,
            source=SOURCE_SELECTRA,
            supplier="S",
            package="P",
            kind=KIND_ET,
            rates={"et": Decimal(price)},
        )

    merged = merge_versions([version("2026-01-01", "0.1")], version("2026-06-01", "0.12"))
    assert [v.valid_from for v in merged] == [date(2026, 1, 1), date(2026, 6, 1)]
    assert merged[0].valid_to == date(2026, 5, 31)
    assert merged[1].valid_to is None
    # The same start date again replaces (a correction), never duplicates.
    again = merge_versions(merged, version("2026-06-01", "0.13"))
    assert len(again) == 2 and again[1].rates["et"] == Decimal("0.13")


# ------------------------------------------------------------------ client


@pytest.mark.parametrize(
    ("status", "error"),
    [
        (401, SelectraAuthError),
        (403, SelectraForbidden),
        (422, SelectraInputError),
        (400, SelectraInputError),
    ],
)
async def test_client_errors(hass, aioclient_mock, status, error):
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    aioclient_mock.post(f"{API_BASE}/planning/details", status=status, json={"message": "no"})
    client = SelectraClient(async_get_clientsession(hass), SELECTRA_TOKEN)
    with pytest.raises(error):
        await client.details({"country_code": "si"})


async def test_client_rate_limit_and_quota(hass, aioclient_mock):
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    aioclient_mock.post(
        f"{API_BASE}/planning/details",
        status=429,
        json={"message": "slow down"},
        headers={"Retry-After": "30", "X-Quota-Remaining": "0"},
    )
    client = SelectraClient(async_get_clientsession(hass), SELECTRA_TOKEN)
    with pytest.raises(SelectraRateLimited) as err:
        await client.details({})
    assert err.value.retry_after == 30
    assert client.quota_remaining == 0
    # The token travels only in the Authorization header.
    _method, _url, body, headers = aioclient_mock.mock_calls[0]
    assert headers["Authorization"] == f"Bearer {SELECTRA_TOKEN}"
    assert SELECTRA_TOKEN not in json.dumps(body)
    assert body["api_version"] == 2


# ------------------------------------------------------- in Home Assistant


def selectra_entry():
    entry = make_entry(history=0)
    billing = {
        "enabled": True,
        **{k: v for k, v in PETROL_CONFIG.items() if k != "supplier_versions"},
        "supplier_source": "selectra",
        "selectra": {"inputs": {"country_code": "si", "offer_id": 1, "option_id": 2}},
    }
    return type(entry)(
        domain=entry.domain,
        title=entry.title,
        unique_id=entry.unique_id,
        data={**entry.data, CONF_SELECTRA_TOKEN: SELECTRA_TOKEN},
        options={**entry.options, CONF_BILLING: billing},
    )


async def _setup(hass, entry):
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)


def _selectra_calls(aioclient_mock):
    return [c for c in aioclient_mock.mock_calls if str(c[1]).startswith(API_BASE)]


async def test_automatic_prices_are_fetched_cached_and_reused(hass, fake_api, aioclient_mock):
    aioclient_mock.post(f"{API_BASE}/planning/details", json=details())
    entry = selectra_entry()
    await _setup(hass, entry)
    billing = entry.runtime_data.billing
    assert billing.snapshot.status == "ok", billing.snapshot.problems
    assert len(_selectra_calls(aioclient_mock)) == 1
    supplier = billing.tariffs.supplier_on(date(2026, 4, 9))
    assert supplier.source == SOURCE_SELECTRA and supplier.rates["et"] == Decimal("0.11795")
    stored = billing.meta["selectra"]
    assert stored["last_error"] is None and len(stored["versions"]) == 1
    assert billing.tariff_info()["fallback_from"] is None

    # A second refresh the same day does not call Selectra again.
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(_selectra_calls(aioclient_mock)) == 1


async def test_outage_keeps_cached_prices(hass, fake_api, aioclient_mock, freezer):
    aioclient_mock.post(f"{API_BASE}/planning/details", json=details())
    entry = selectra_entry()
    await _setup(hass, entry)
    aioclient_mock.clear_requests()
    fake_api.attach(aioclient_mock)
    aioclient_mock.post(f"{API_BASE}/planning/details", status=500, json={"message": "down"})
    freezer.tick(timedelta(days=8))
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    billing = entry.runtime_data.billing
    assert billing.meta["selectra"]["last_error"] == "unavailable"
    # Cached prices still price the data; the status is not an error.
    assert billing.tariffs.supplier_on(date(2026, 4, 9)).rates["et"] == Decimal("0.11795")
    assert billing.snapshot.status == "ok"
    # The UI is told which day's prices are used.
    first_success = datetime.fromisoformat(billing.meta["selectra"]["last_success"])
    assert billing.tariff_info()["fallback_from"] == local_today(first_success).isoformat()
    # After a failure, retries wait until the next day (no request storm).
    calls = len(_selectra_calls(aioclient_mock))
    freezer.tick(timedelta(hours=12))
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(_selectra_calls(aioclient_mock)) == calls
    freezer.tick(timedelta(hours=13))
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(_selectra_calls(aioclient_mock)) == calls + 1


async def test_ended_prices_are_carried_forward(hass, fake_api, aioclient_mock, freezer):
    """Retrieved prices that ended keep pricing new days until newer ones arrive."""
    aioclient_mock.post(
        f"{API_BASE}/planning/details",
        json=details(valid_from="2026-01-01", valid_until="2026-04-05"),
    )
    entry = selectra_entry()
    await _setup(hass, entry)
    billing = entry.runtime_data.billing
    assert billing.supplier_extended
    later = billing.tariffs.supplier_on(date(2026, 4, 9))
    assert later is not None and later.rates["et"] == Decimal("0.11795")
    assert "supplier_tariff" not in billing.snapshot.problems
    assert billing.snapshot.status == "ok", billing.snapshot.problems
    last_success = datetime.fromisoformat(billing.meta["selectra"]["last_success"])
    assert billing.tariff_info()["fallback_from"] == local_today(last_success).isoformat()
    # Ended prices are checked again daily, not weekly, and not on every refresh.
    now = datetime.now(UTC)
    assert not billing.selectra_due(now)
    assert billing.selectra_due(now + timedelta(days=1))


async def test_prices_checked_weekly(hass, fake_api, aioclient_mock, freezer):
    aioclient_mock.post(f"{API_BASE}/planning/details", json=details())
    entry = selectra_entry()
    await _setup(hass, entry)
    assert len(_selectra_calls(aioclient_mock)) == 1
    for _ in range(6):
        freezer.tick(timedelta(days=1))
        await entry.runtime_data.async_refresh()
        await hass.async_block_till_done(wait_background_tasks=True)
    assert len(_selectra_calls(aioclient_mock)) == 1
    freezer.tick(timedelta(days=1))
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(_selectra_calls(aioclient_mock)) == 2


async def test_prices_become_stale_after_two_missed_checks(hass, fake_api, aioclient_mock, freezer):
    aioclient_mock.post(f"{API_BASE}/planning/details", json=details())
    entry = selectra_entry()
    await _setup(hass, entry)
    aioclient_mock.clear_requests()
    fake_api.attach(aioclient_mock)
    aioclient_mock.post(f"{API_BASE}/planning/details", status=401, json={"message": "bad"})
    freezer.tick(timedelta(days=8))
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    billing = entry.runtime_data.billing
    assert billing.meta["selectra"]["last_error"] == "invalid_auth"
    assert billing.tariff_info()["stale"] is False
    # A rejected token is not retried every day: it waits a week.
    calls = len(_selectra_calls(aioclient_mock))
    freezer.tick(timedelta(days=3))
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(_selectra_calls(aioclient_mock)) == calls
    freezer.tick(timedelta(days=5))
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(_selectra_calls(aioclient_mock)) == calls + 1
    assert billing.tariff_info()["stale"] is True
    assert billing.snapshot.status == "stale_prices"


async def test_options_flow_qualification(hass, fake_api, aioclient_mock):
    entry = make_entry(history=0)
    entry = type(entry)(
        domain=entry.domain,
        title=entry.title,
        unique_id=entry.unique_id,
        data=dict(entry.data),
        options={**entry.options, CONF_BILLING: {"enabled": True, **PETROL_CONFIG}},
    )
    await _setup(hass, entry)
    aioclient_mock.post(
        f"{API_BASE}/planning/qualification",
        json={
            "done": False,
            "inputs": {"country_code": "si", "lang": "sl", "price_basis": "offer"},
            "questions": [
                {
                    "type": "select",
                    "field": "provider_id",
                    "label": "Dobavitelj",
                    "options": {"7": "PETROL d.d., Ljubljana"},
                }
            ],
        },
    )
    flow = hass.config_entries.options
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "selectra"})
    assert result["step_id"] == "selectra"
    result = await flow.async_configure(result["flow_id"], {CONF_SELECTRA_TOKEN: SELECTRA_TOKEN})
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "selectra_question"
    assert result["description_placeholders"]["questions"] == "Dobavitelj"
    # Readable, numbered answers instead of API field names, and nothing
    # pre-selected: the dropdown is optional in the schema and checked here.
    key = next(iter(result["data_schema"].schema))
    assert str(key) == "answer_1"
    assert type(key).__name__ == "Optional"
    calls = len(_selectra_calls(aioclient_mock))
    result = await flow.async_configure(result["flow_id"], {})
    assert result["errors"] == {"answer_1": "answer_required"}
    assert len(_selectra_calls(aioclient_mock)) == calls

    aioclient_mock.clear_requests()
    aioclient_mock.post(
        f"{API_BASE}/planning/qualification",
        json={
            "done": True,
            "inputs": {"country_code": "si", "provider_id": 7, "offer_id": 1, "option_id": 2},
            "questions": [],
        },
    )
    aioclient_mock.post(f"{API_BASE}/planning/details", json=details())
    result = await flow.async_configure(result["flow_id"], {"answer_1": "7"})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done(wait_background_tasks=True)
    sent = aioclient_mock.mock_calls[0][2]
    assert sent["provider_id"] == 7
    assert entry.data[CONF_SELECTRA_TOKEN] == SELECTRA_TOKEN
    selectra = entry.options[CONF_BILLING]["selectra"]
    assert selectra["package"] == "Osnovni paket"
    assert entry.options[CONF_BILLING]["supplier_source"] == "selectra"
    # The token is never part of the options.
    assert SELECTRA_TOKEN not in json.dumps(dict(entry.options))


async def test_options_flow_unsupported_offer(hass, fake_api, aioclient_mock):
    entry = selectra_entry()
    aioclient_mock.post(f"{API_BASE}/planning/details", json=details("dynamic"))
    await _setup(hass, entry)
    assert entry.runtime_data.billing.meta["selectra"]["last_error"] == "unsupported_offer"
    assert entry.runtime_data.billing.snapshot.status == "missing_tariffs"
    aioclient_mock.post(
        f"{API_BASE}/planning/qualification",
        json={"done": True, "inputs": {"country_code": "si"}, "questions": []},
    )
    flow = hass.config_entries.options
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "selectra"})
    result = await flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "selectra_unsupported_offer"


async def test_dynamic_package_without_paid_plan(hass, fake_api, aioclient_mock):
    """The free token has no raw spot prices: say so, never price at zero."""
    entry = make_entry(history=0)
    billing = {
        "enabled": True,
        **{k: v for k, v in PETROL_CONFIG.items() if k != "supplier_versions"},
        "supplier_versions": [{"valid_from": "2026-01-01", "kind": "dynamic", "margin": "0.01"}],
    }
    entry = type(entry)(
        domain=entry.domain,
        title=entry.title,
        unique_id=entry.unique_id,
        data={**entry.data, CONF_SELECTRA_TOKEN: SELECTRA_TOKEN},
        options={**entry.options, CONF_BILLING: billing},
    )
    aioclient_mock.post(
        f"{API_BASE}/planning/qualification",
        status=403,
        json={"message": "price_basis spot is not included in your plan"},
    )
    await _setup(hass, entry)
    manager = entry.runtime_data.billing
    assert manager.meta["spot"]["last_error"] == "not_in_plan"
    assert manager.tariff_info()["spot_error"] == "not_in_plan"
    assert manager.snapshot.status == "missing_tariffs"
    assert "dynamic_prices" in manager.snapshot.problems
    assert manager.snapshot.month.total is None
