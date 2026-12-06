"""Billing inside Home Assistant: options, sensors, WebSocket, diagnostics."""

from __future__ import annotations

from decimal import Decimal
import json

from homeassistant.config_entries import ConfigEntryState
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.components.diagnostics import (
    get_diagnostics_for_config_entry,
)

from custom_components.mojelektro_plus.billing.engine import day_cost
from custom_components.mojelektro_plus.const import CONF_BILLING, CONF_SELECTRA_TOKEN, DOMAIN

from .billing_helpers import PETROL_CONFIG
from .conftest import make_entry
from .fake_api import METER, TOKEN

BILLING = {"enabled": True, **PETROL_CONFIG}


def billing_entry(billing: dict | None = None, **data):
    entry = make_entry(history=1)
    entry = type(entry)(
        domain=entry.domain,
        title=entry.title,
        unique_id=entry.unique_id,
        data={**entry.data, **data},
        options={**entry.options, CONF_BILLING: BILLING if billing is None else billing},
    )
    return entry


async def setup(hass, entry):
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


def entity_id(hass, key: str) -> str | None:
    return er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{METER}_{key}")


def state(hass, key: str):
    eid = entity_id(hass, key)
    assert eid, key
    return hass.states.get(eid)


async def test_billing_is_off_by_default(hass, fake_api):
    entry = await setup(hass, make_entry(history=1))
    assert entry.state is ConfigEntryState.LOADED
    assert entity_id(hass, "monthly_cost") is None
    assert entity_id(hass, "billing_status") is None
    assert entry.runtime_data.billing.enabled is False


async def test_sensors_from_stored_readings(hass, fake_api):
    entry = await setup(hass, billing_entry())
    billing = entry.runtime_data.billing
    snap = billing.snapshot
    assert snap.status == "ok", snap.problems

    status = state(hass, "billing_status")
    assert status.state == "ok"

    daily = state(hass, "daily_cost")
    assert daily.attributes["date"] == "2026-04-09"
    assert daily.attributes["unit_of_measurement"] == "EUR"
    assert daily.attributes["device_class"] == "monetary"
    assert daily.attributes.get("state_class") is None
    expected = day_cost(billing.usage[snap.latest_day.day], billing.tariffs).variable_incl
    assert float(daily.state) == pytest.approx(float(round(expected, 2)))

    month = state(hass, "monthly_cost")
    assert month.attributes["month"] == "2026-04"
    assert month.attributes["fixed_charges_prorated"] is True
    assert float(month.state) > 0

    # The breakdown (excl. VAT) plus VAT adds up to the month-to-date total.
    parts = [
        "supplier_energy_cost",
        "network_energy_cost",
        "network_power_cost",
        "contributions_cost",
        "supplier_fee",
        "vat_cost",
    ]
    total = sum(Decimal(state(hass, key).state) for key in parts)
    assert abs(total - Decimal(month.state)) <= Decimal("0.03")

    excess = state(hass, "excess_power_cost")
    assert excess.state == "0.0"
    assert excess.attributes["status"] == "not_charged"

    projected = state(hass, "projected_monthly_bill")
    assert float(projected.state) > float(month.state)
    assert projected.attributes["method"] == "current_month"
    consumption = state(hass, "projected_monthly_consumption")
    assert consumption.attributes["unit_of_measurement"] == "kWh"

    total_cost = state(hass, "total_energy_cost")
    assert total_cost.attributes["energy_dashboard_statistic"] == (
        "mojelektro_plus:9_12345_energy_cost"
    )

    price = state(hass, "current_total_variable_price")
    assert price.attributes["unit_of_measurement"] == "EUR/kWh"
    assert float(price.state) > 0.1
    block = state(hass, "current_tariff_block")
    # 2026-04-10 10:00 local: low season working day, 07:00-14:00 is block 2.
    assert block.state == "2"
    assert state(hass, "tariff_source").state == "manual"
    assert state(hass, "billing_data_coverage").state not in ("unknown", "unavailable")

    for st in hass.states.async_all():
        assert TOKEN not in json.dumps(dict(st.attributes), default=str)


async def test_missing_prices_are_not_zero(hass, fake_api):
    billing = {k: v for k, v in BILLING.items() if k != "supplier_versions"}
    await setup(hass, billing_entry(billing))
    assert state(hass, "billing_status").state == "missing_tariffs"
    assert "supplier_tariff" in state(hass, "billing_status").attributes["problems"]
    assert state(hass, "monthly_cost").state == "unknown"
    assert state(hass, "daily_cost").state == "unknown"
    assert state(hass, "supplier_energy_cost").state not in ("0", "0.0")
    # Network energy is still known and shown.
    assert float(state(hass, "network_energy_cost").state) > 0


async def test_billing_failure_never_breaks_consumption(hass, fake_api, monkeypatch):
    from custom_components.mojelektro_plus.billing import manager

    def boom(*_args, **_kwargs):
        raise RuntimeError("boom")

    monkeypatch.setattr(manager, "compute_snapshot", boom)
    entry = await setup(hass, billing_entry())
    assert entry.state is ConfigEntryState.LOADED
    assert state(hass, "billing_status").state == "error"
    assert float(state(hass, "import_latest_day").state) > 0


async def test_options_menu_and_billing_steps(hass, fake_api):
    entry = await setup(hass, make_entry(history=1))
    flow = hass.config_entries.options

    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "billing"})
    assert result["step_id"] == "billing"
    result = await flow.async_configure(
        result["flow_id"],
        {
            "enabled": True,
            "supplier_source": "manual",
            "user_group": "0",
            "forecast_method": "rolling_7",
            "excess_power_charged": False,
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done(wait_background_tasks=True)
    assert entry.options[CONF_BILLING]["enabled"] is True
    assert entry.options["history_months"] == 1  # general options are kept

    result = await flow.async_init(entry.entry_id)
    assert "supplier" in result["menu_options"]
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "supplier"})
    result = await flow.async_configure(
        result["flow_id"],
        {"valid_from": "2026-01-01", "kind": "vtmt", "vt": 0.14, "includes_vat": False},
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"mt": "price_required"}
    result = await flow.async_configure(
        result["flow_id"],
        {
            "valid_from": "2026-01-01",
            "supplier": "Test",
            "kind": "vtmt",
            "vt": 0.1708,
            "mt": 0.1342,
            "monthly_fee": 2.44,
            "includes_vat": True,
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done(wait_background_tasks=True)
    version = entry.options[CONF_BILLING]["supplier_versions"][0]
    assert version["kind"] == "vtmt" and version["includes_vat"] is True
    # VAT-inclusive input is stored as entered and normalised once, in the engine.
    tariffs = entry.runtime_data.billing.tariffs
    supplier = tariffs.supplier_on(entry.runtime_data.today())
    assert supplier.rates["vt"] == Decimal("0.1708") / Decimal("1.22")

    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "power"})
    bad = {"valid_from": "2026-01-01", **{f"block_{i}": 5.0 for i in range(1, 6)}}
    bad["block_1"] = 7.0
    result = await flow.async_configure(result["flow_id"], bad)
    assert result["errors"] == {"base": "power_order"}

    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "remove_version"})
    result = await flow.async_configure(
        result["flow_id"], {"version": "supplier_versions|2026-01-01"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done(wait_background_tasks=True)
    assert entry.options[CONF_BILLING]["supplier_versions"] == []


async def test_dynamic_supplier_needs_selectra(hass, fake_api):
    entry = await setup(hass, billing_entry())
    flow = hass.config_entries.options
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "supplier"})
    result = await flow.async_configure(
        result["flow_id"],
        {"valid_from": "2026-05-01", "kind": "dynamic", "margin": 0.01, "includes_vat": False},
    )
    assert result["errors"] == {"base": "dynamic_needs_selectra"}


async def test_websocket_billing(hass, fake_api, hass_ws_client):
    entry = await setup(hass, billing_entry())
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/billing", "entry_id": entry.entry_id})
    msg = await client.receive_json()
    assert msg["success"]
    result = msg["result"]
    assert result["enabled"] is True
    assert result["currency"] == "EUR"
    assert [d["date"] for d in result["days"]][:2] == ["2026-04-01", "2026-04-02"]
    assert result["days"][0]["variable_incl_vat"] > 0
    assert result["snapshot"]["month"]["month"] == "2026-04"
    assert result["snapshot"]["forecast"]["bill"]["total"] > 0
    assert {m["month"] for m in result["months"]} >= {"2026-03", "2026-04"}
    assert result["current_prices"]["block"] == 2
    assert TOKEN not in json.dumps(msg)

    await client.send_json_auto_id(
        {
            "type": f"{DOMAIN}/billing",
            "entry_id": entry.entry_id,
            "start": "2026-03-01",
            "end": "2026-03-31",
        }
    )
    msg = await client.receive_json()
    days = msg["result"]["days"]
    assert len(days) == 31
    dst = next(d for d in days if d["date"] == "2026-03-29")
    assert dst["coverage"] == 100.0


async def test_websocket_billing_disabled(hass, fake_api, hass_ws_client):
    entry = await setup(hass, make_entry(history=1))
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/billing", "entry_id": entry.entry_id})
    msg = await client.receive_json()
    assert msg["result"] == {"enabled": False}


async def test_diagnostics_redact_billing_secrets(hass, fake_api, hass_client):
    billing = {**BILLING, "selectra": {"inputs": {"postcode": "SECRET-POSTCODE", "tier_id": 3}}}
    entry = await setup(hass, billing_entry(billing, **{CONF_SELECTRA_TOKEN: "sel-secret"}))
    diag = await get_diagnostics_for_config_entry(hass, hass_client, entry)
    text = json.dumps(diag)
    assert "sel-secret" not in text
    assert "SECRET-POSTCODE" not in text
    assert diag["billing"]["enabled"] is True
    assert diag["billing"]["snapshot_status"] in ("ok", "stale_prices")


async def test_storage_1_1_is_migrated_without_losing_history(hass, fake_api, hass_storage):
    from custom_components.mojelektro_plus.storage import MeterStore

    entry = make_entry(history=0)
    entry.add_to_hass(hass)
    chunk = {"v": [0.25] * 96}
    hass_storage[f"{DOMAIN}.{entry.entry_id}"] = {
        "version": 1,
        "minor_version": 1,
        "key": f"{DOMAIN}.{entry.entry_id}",
        "data": {
            "meta": {"export_status": "not_provided", "stats": {}},
            "registers": {"import": {"20550": chunk}, "export": {}},
        },
    }
    store = MeterStore(hass, entry.entry_id)
    await store.async_load()
    assert store.registers["import"].chunks[20550].values[0] == 0.25
    assert store.meta["export_status"] == "not_provided"
    billing = store.meta["billing"]
    assert billing["selectra"]["versions"] == []
    assert billing["stats"]["anchor_sum"] == 0.0
    assert billing["actual_bills"] == {}


async def test_storage_1_2_gets_actual_bills(hass, fake_api, hass_storage):
    from custom_components.mojelektro_plus.storage import MeterStore, default_billing_meta

    entry = make_entry(history=0)
    entry.add_to_hass(hass)
    billing = default_billing_meta()
    del billing["actual_bills"]
    billing["stats"]["anchor_sum"] = 12.5
    hass_storage[f"{DOMAIN}.{entry.entry_id}"] = {
        "version": 1,
        "minor_version": 2,
        "key": f"{DOMAIN}.{entry.entry_id}",
        "data": {
            "meta": {"export_status": "not_provided", "billing": billing},
            "registers": {"import": {"20550": {"v": [0.25] * 96}}, "export": {}},
        },
    }
    store = MeterStore(hass, entry.entry_id)
    await store.async_load()
    assert store.registers["import"].chunks[20550].values[0] == 0.25
    assert store.meta["billing"]["stats"]["anchor_sum"] == 12.5
    assert store.meta["billing"]["actual_bills"] == {}


async def test_actual_bill_is_saved_shown_and_removed(hass, fake_api, hass_ws_client):
    entry = await setup(hass, billing_entry())
    client = await hass_ws_client(hass)

    async def send(**payload):
        await client.send_json_auto_id(
            {"type": f"{DOMAIN}/actual_bill", "entry_id": entry.entry_id, **payload}
        )
        return await client.receive_json()

    async def billing():
        await client.send_json_auto_id({"type": f"{DOMAIN}/billing", "entry_id": entry.entry_id})
        return (await client.receive_json())["result"]

    msg = await send(month="2026-03", total=81.234)
    assert msg["success"]
    assert msg["result"] == {"month": "2026-03", "total": 81.23}
    result = await billing()
    assert result["actual_bills"] == {"2026-03": 81.23}
    march = next(m for m in result["months"] if m["month"] == "2026-03")
    assert march["actual"] == 81.23
    assert march["total"] != march["actual"]  # ours stays as calculated
    april = next(m for m in result["months"] if m["month"] == "2026-04")
    assert april["actual"] is None
    saved = entry.runtime_data.store.meta["billing"]["actual_bills"]["2026-03"]
    assert saved["total"] == 81.23

    for bad in (
        {"month": "2026-05", "total": 10},  # after this month
        {"month": "2026-13", "total": 10},
        {"month": "March", "total": 10},
        {"month": "2026-03", "total": -1},
        {"month": "2026-03", "total": "81"},
        {"month": "2026-03", "total": True},
    ):
        msg = await send(**bad)
        assert not msg["success"], bad
        assert msg["error"]["code"] == "invalid_format"
    assert (await billing())["actual_bills"] == {"2026-03": 81.23}

    msg = await send(month="2026-03", total=None)
    assert msg["result"] == {"month": "2026-03", "total": None}
    assert (await billing())["actual_bills"] == {}


async def test_actual_bill_needs_an_administrator(hass, fake_api, hass_ws_client, hass_admin_user):
    entry = await setup(hass, billing_entry())
    hass_admin_user.groups = []
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {
            "type": f"{DOMAIN}/actual_bill",
            "entry_id": entry.entry_id,
            "month": "2026-03",
            "total": 80,
        }
    )
    msg = await client.receive_json()
    assert msg["error"]["code"] == "unauthorized"


def _suggested(result, field="valid_from"):
    key = next(k for k in result["data_schema"].schema if str(k) == field)
    return (key.description or {}).get("suggested_value")


async def test_price_dates_never_default_to_today(hass, fake_api):
    billing = {k: v for k, v in BILLING.items() if k != "contribution_versions"}
    entry = await setup(hass, billing_entry(billing))
    flow = hass.config_entries.options

    # No contributions yet: start at the first stored reading, so history is priced.
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "contributions"})
    assert _suggested(result) == "2026-03-01"
    fields = {
        "market_operator": 0.00013,
        "energy_efficiency": 0.0008,
        "excise": 0.00153,
        "ove_spte": 0.77562,
        "vat_percent": 22,
    }
    result = await flow.async_configure(result["flow_id"], fields)
    assert result["errors"] == {"valid_from": "date_required"}
    result = await flow.async_configure(result["flow_id"], {**fields, "valid_from": "2026-03-01"})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done(wait_background_tasks=True)
    assert entry.runtime_data.billing.snapshot.status == "ok"

    # Prices already exist: the date starts empty, values start from the latest.
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "power"})
    assert _suggested(result) is None
    assert _suggested(result, "block_1") == "3.4"
    # A network override never defaults to the whole history.
    result = await flow.async_init(entry.entry_id)
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "network"})
    assert _suggested(result) is None
