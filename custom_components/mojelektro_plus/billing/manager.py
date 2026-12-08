"""Billing for one meter inside Home Assistant.

The manager owns the billing caches (per-day usage, the last snapshot), the
Selectra price cache and the cost statistic. It is deliberately isolated: any
failure here is logged and reported through the billing status, and never
stops consumption monitoring.
"""

from __future__ import annotations

import asyncio
from dataclasses import replace
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
import hashlib
import json
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from ..const import CONF_BILLING, CONF_METER_ID, CONF_SELECTRA_TOKEN, REGISTER_IMPORT
from ..data import Chunk, RegisterData
from ..storage import MeterStore
from ..timeutil import interval_day, local_today
from . import cost_statistics
from .engine import DayUsage, day_usage
from .models import (
    DEFAULT_VAT,
    KIND_DYNAMIC,
    SOURCE_SELECTRA,
    supplier_from_json,
    supplier_to_json,
)
from .providers.manual import ManualProvider
from .providers.selectra import (
    SPOT_INPUTS,
    SelectraAuthError,
    SelectraClient,
    SelectraError,
    SelectraForbidden,
    SelectraInputError,
    SelectraRateLimited,
    SelectraUnsupported,
    normalize_details,
    parse_spot,
)
from .providers.uro import UroDatasetProvider
from .summary import (
    STATUS_DISABLED,
    STATUS_ERROR,
    BillingSnapshot,
    compute_snapshot,
    current_prices,
)
from .tariff_repository import TariffSet

_LOGGER = logging.getLogger(__name__)

SOURCE_MODE_MANUAL = "manual"
SOURCE_MODE_SELECTRA = "selectra"

# Fixed supplier prices rarely change: confirm them about once a week, which
# keeps Selectra's free plan (60 calls a month) mostly unused. Market prices
# for dynamic packages change daily (they need a paid Selectra plan).
SELECTRA_MIN_INTERVAL = timedelta(days=7) - timedelta(hours=1)
SPOT_MIN_INTERVAL = timedelta(hours=23)
# After a failure: retry the next day; errors that cannot fix themselves
# (bad token, feature not in the plan) wait a week or until the options change.
SELECTRA_RETRY_AFTER_ERROR = timedelta(hours=24)
SELECTRA_RETRY_AFTER_PERMANENT = timedelta(days=7)
PERMANENT_ERRORS = frozenset({"invalid_auth", "not_in_plan", "unsupported_offer"})
# Prices not confirmed for this long (two missed weekly checks) are stale.
STALE_AFTER = timedelta(days=15)
# Spot prices kept (days back) for dynamic packages.
SPOT_KEEP_DAYS = 800
SPOT_FIRST_FETCH_DAYS = 31


def _ts(value: str | None) -> datetime | None:
    try:
        return datetime.fromisoformat(value) if value else None
    except ValueError:
        return None


class BillingManager:
    """Billing state of one config entry."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, store: MeterStore) -> None:
        self.hass = hass
        self.entry = entry
        self.store = store
        self.config: dict[str, Any] = dict(entry.options.get(CONF_BILLING) or {})
        self.enabled = bool(self.config.get("enabled"))
        self.usage: dict[date, DayUsage] = {}
        self._dirty_from: date | None = None
        self._initial = True
        self._lock = asyncio.Lock()
        self.snapshot: BillingSnapshot | None = (
            None if self.enabled else BillingSnapshot(status=STATUS_DISABLED)
        )
        self.selectra_requests = 0
        self.supplier_extended = False
        self.tariffs = self.build_tariffs()
        self._built_on = local_today()

    # ------------------------------------------------------------ config

    @property
    def meta(self) -> dict[str, Any]:
        return self.store.meta["billing"]

    @property
    def source_mode(self) -> str:
        return self.config.get("supplier_source") or SOURCE_MODE_MANUAL

    @property
    def user_group(self) -> int:
        return int(self.config.get("user_group") or 0)

    @property
    def actual_bills(self) -> dict[str, float]:
        """Amounts of the user's real bills (EUR incl. VAT) by month, oldest first."""
        return {
            month: value["total"]
            for month, value in sorted((self.meta.get("actual_bills") or {}).items())
            if isinstance(value, dict) and value.get("total") is not None
        }

    def set_actual_bill(self, month: str, total: float | None, now: datetime) -> None:
        """Save (or with ``None`` remove) the amount of a real bill for ``month``."""
        bills = self.meta.setdefault("actual_bills", {})
        if total is None:
            bills.pop(month, None)
        else:
            bills[month] = {"total": round(total, 2), "updated": now.isoformat()}
        self.store.async_schedule_save()

    def _selectra_versions(self) -> list:
        return [
            v
            for raw in self.meta["selectra"].get("versions") or []
            if (v := supplier_from_json(raw)) is not None
        ]

    def build_tariffs(self) -> TariffSet:
        manual = ManualProvider(self.config)
        suppliers = manual.suppliers()
        self.supplier_extended = False
        if self.source_mode == SOURCE_MODE_SELECTRA:
            versions = self._selectra_versions()
            latest = max(versions, key=lambda v: v.valid_from, default=None)
            # The last retrieved prices ended and no newer ones could be
            # retrieved (yet): keep using them, and say so (tariff_info).
            if latest is not None and latest.valid_to and latest.valid_to < local_today():
                versions = [v for v in versions if v is not latest]
                versions.append(replace(latest, valid_to=None))
                self.supplier_extended = True
            suppliers += versions
        spot = {
            int(k): Decimal(v)
            for k, v in (self.meta["spot"].get("prices") or {}).items()
            if str(k).isdigit()
        }
        return TariffSet(
            suppliers=suppliers,
            network=UroDatasetProvider().network(self.user_group)
            + manual.network_overrides(self.user_group),
            contributions=manual.contributions(),
            power=manual.power(),
            spot=spot,
            spot_carry_forward=True,
        )

    def fallback_from(self, now: datetime | None = None) -> str | None:
        """Day of the last successfully retrieved prices, when costs rely on them.

        Set when the latest Selectra refresh failed (or the retrieved prices
        have ended) and the last good prices are carried forward, or when
        market prices of a dynamic package have not reached ``now`` and the
        latest full day of market prices fills the gap.
        """
        now = now or datetime.now(UTC)
        days: list[date] = []
        if self.source_mode == SOURCE_MODE_SELECTRA:
            selectra = self.meta["selectra"]
            last = _ts(selectra.get("last_success"))
            if last is not None and (selectra.get("last_error") or self.supplier_extended):
                days.append(local_today(last))
        supplier = self.tariffs.supplier_on(local_today(now))
        if (
            supplier is not None
            and supplier.kind == KIND_DYNAMIC
            and self.tariffs.spot
            and max(self.tariffs.spot) < int(now.timestamp())
            and (carried := self.tariffs.spot_carried_from) is not None
        ):
            days.append(carried)
        return min(days).isoformat() if days else None

    def tariff_info(self) -> dict[str, Any]:
        today = local_today()
        supplier = self.tariffs.supplier_on(today)
        network = self.tariffs.network_on(today)
        selectra = self.meta["selectra"]
        last = _ts(selectra.get("last_success"))
        stale = (
            self.source_mode == SOURCE_MODE_SELECTRA
            and last is not None
            and datetime.now(UTC) - last > STALE_AFTER
        )
        return {
            "source": self.source_mode,
            "supplier": supplier.supplier if supplier else None,
            "package": supplier.package if supplier else None,
            "kind": supplier.kind if supplier else None,
            "supplier_source": supplier.source if supplier else None,
            "network_source": network.source if network else None,
            "network_reference": network.reference if network else None,
            "user_group": self.user_group,
            "last_updated": selectra.get("last_success")
            if self.source_mode == SOURCE_MODE_SELECTRA
            else None,
            "last_error": selectra.get("last_error")
            if self.source_mode == SOURCE_MODE_SELECTRA
            else None,
            "stale": stale,
            # Costs use the last successfully retrieved prices, from this day.
            "fallback_from": self.fallback_from(),
            # Why market prices for a dynamic package are missing, if they are.
            "spot_error": self.meta["spot"].get("last_error")
            if any(v.kind == KIND_DYNAMIC for v in self.tariffs.suppliers)
            else None,
            "overrides_active": self.tariffs.overrides_active,
            "excess_power_charged": bool(self.config.get("excess_power_charged")),
            "forecast_method": self.config.get("forecast_method") or "current_month",
        }

    def signature(self) -> str:
        """Changes whenever anything that affects past costs changes."""
        records = sorted(json.dumps(r.as_json(), sort_keys=True) for r in self.tariffs.records())
        return hashlib.sha256("\n".join(records).encode()).hexdigest()[:16]

    # ------------------------------------------------------- invalidation

    def invalidate(self, earliest_end: int | None) -> None:
        """Interval data changed from ``earliest_end`` (corrections, late data)."""
        if earliest_end is None or not self.enabled:
            return
        day = interval_day(earliest_end)
        self._dirty_from = day if self._dirty_from is None else min(self._dirty_from, day)
        stats = self.meta["stats"]
        hour = ((earliest_end - 900) // 3600) * 3600
        current = stats.get("dirty_from")
        stats["dirty_from"] = hour if current is None else min(current, hour)

    def before_prune(self, cutoff_epoch: int) -> None:
        """Keep the cost statistic's running sum when old intervals are pruned.

        Storage drops whole UTC days before the cutoff's UTC day, so every
        interval ending at or before that day's start disappears. Their cost
        moves into the anchor, exactly like the energy statistics do.
        """
        if not self.enabled:
            return
        register = self.store.registers[REGISTER_IMPORT]
        first = register.earliest_end()
        limit = (cutoff_epoch // 86400) * 86400
        if first is None or first > limit:
            return
        days = []
        day = interval_day(first)
        while day <= interval_day(limit):
            days.append(self.usage.get(day) or day_usage(register, day))
            day += timedelta(days=1)
        dropped = sum(
            (c for _, c in cost_statistics.hourly_costs(days, self.tariffs, until_end=limit)),
            Decimal(0),
        )
        stats = self.meta["stats"]
        stats["anchor_sum"] = round(float(stats.get("anchor_sum") or 0.0) + float(dropped), 6)
        for usage in days:
            # Partly pruned days are rebuilt from what is left.
            self.usage.pop(usage.day, None)

    # ------------------------------------------------------------ compute

    async def async_update(self, today: date | None = None) -> BillingSnapshot | None:
        """Recompute usage for changed days, the snapshot and cost statistics."""
        if not self.enabled:
            return self.snapshot
        async with self._lock:
            today = today or local_today()
            if self._built_on != local_today():
                # Retrieved prices may have ended overnight: carry them forward.
                self.tariffs = self.build_tariffs()
                self._built_on = local_today()
            register = self.store.registers[REGISTER_IMPORT]
            full = self._initial
            dirty = self._dirty_from
            copy = _copy_register(register)
            cached = dict(self.usage)
            tariffs = self.tariffs
            stats = self.meta["stats"]
            signature = self.signature()
            rewrite = stats.get("signature") != signature
            from_hour = None if rewrite else stats.get("dirty_from")
            want_rows = rewrite or from_hour is not None
            anchor = float(stats.get("anchor_sum") or 0.0)
            info = self.tariff_info()
            config = dict(self.config)

            def compute() -> tuple[dict[date, DayUsage], BillingSnapshot, list | None]:
                usage = _refresh_usage(copy, cached, None if full else dirty, full)
                snapshot = compute_snapshot(usage, tariffs, today, config, info)
                rows = (
                    cost_statistics.cost_rows(usage.values(), tariffs, anchor, from_hour)
                    if want_rows
                    else None
                )
                return usage, snapshot, rows

            try:
                usage, snapshot, rows = await self.hass.async_add_executor_job(compute)
            except Exception:
                _LOGGER.exception("Billing calculation failed; consumption data is unaffected")
                self.snapshot = BillingSnapshot(status=STATUS_ERROR, problems=["calculation"])
                return self.snapshot
            self.usage = usage
            self._initial = False
            if self._dirty_from == dirty:
                self._dirty_from = None
            self.snapshot = snapshot
            if rows is not None:
                await self._import_cost_rows(rows, rewrite)
                stats["signature"] = signature
                if stats.get("dirty_from") == from_hour:
                    stats["dirty_from"] = None
                self.store.async_schedule_save()
            return snapshot

    async def _import_cost_rows(self, rows: list, rewrite: bool) -> None:
        from .. import statistics

        try:
            if rewrite:
                await statistics.async_clear_cost(self.hass, self.entry.data[CONF_METER_ID])
            await statistics.async_import_cost(
                self.hass, self.entry.data[CONF_METER_ID], self.entry.title, rows
            )
        except Exception:
            _LOGGER.exception("Could not import the energy cost statistic")

    def current_prices(self, now: datetime | None = None) -> dict[str, Any]:
        return current_prices(self.tariffs, now or datetime.now(UTC))

    # ----------------------------------------------------------- Selectra

    def _selectra_client(self) -> SelectraClient | None:
        token = self.entry.data.get(CONF_SELECTRA_TOKEN)
        if not token:
            return None
        return SelectraClient(async_get_clientsession(self.hass), token)

    def selectra_due(self, now: datetime) -> bool:
        if not self.enabled or self.source_mode != SOURCE_MODE_SELECTRA:
            return False
        if not (self.config.get("selectra") or {}).get("inputs"):
            return False
        state = self.meta["selectra"]
        last_success = _ts(state.get("last_success"))
        last_attempt = _ts(state.get("last_attempt"))
        if last_attempt and state.get("last_error"):
            retry = _retry_after(state.get("last_error"))
            if state.get("last_error") == "rate_limited" and state.get("retry_after"):
                retry = max(retry, timedelta(seconds=float(state["retry_after"])))
            if now - last_attempt < retry:
                return False
        if self.supplier_extended:
            # The retrieved prices have ended: ask for their successor daily
            # instead of weekly (still one call a day at most).
            return last_attempt is None or now - last_attempt >= SELECTRA_RETRY_AFTER_ERROR
        return last_success is None or now - last_success >= SELECTRA_MIN_INTERVAL

    def spot_due(self, now: datetime) -> bool:
        if not self.enabled or not self.entry.data.get(CONF_SELECTRA_TOKEN):
            return False
        if not any(v.kind == KIND_DYNAMIC for v in self.tariffs.suppliers):
            return False
        state = self.meta["spot"]
        last_success = _ts(state.get("last_success"))
        last_attempt = _ts(state.get("last_attempt"))
        if (
            last_attempt
            and state.get("last_error")
            and now - last_attempt < _retry_after(state.get("last_error"))
        ):
            return False
        return last_success is None or now - last_success >= SPOT_MIN_INTERVAL

    async def async_refresh_prices(self, force: bool = False) -> bool:
        """Refresh automatic prices if due. Returns True if tariffs changed."""
        now = datetime.now(UTC)
        changed = False
        client = self._selectra_client()
        if client is None:
            return False
        if force or self.selectra_due(now):
            changed |= await self._refresh_selectra(client, now)
        if force or self.spot_due(now):
            changed |= await self._refresh_spot(client, now)
        self.selectra_requests += client.request_count
        if changed:
            self.tariffs = self.build_tariffs()
            self._built_on = local_today()
        return changed

    def _error_code(self, err: Exception) -> str:
        if isinstance(err, SelectraAuthError):
            return "invalid_auth"
        if isinstance(err, SelectraForbidden):
            return "not_in_plan"
        if isinstance(err, SelectraRateLimited):
            return "rate_limited"
        if isinstance(err, SelectraInputError):
            return "package_unavailable"
        if isinstance(err, SelectraUnsupported):
            return "unsupported_offer"
        return "unavailable"

    async def _refresh_selectra(self, client: SelectraClient, now: datetime) -> bool:
        state = self.meta["selectra"]
        state["last_attempt"] = now.isoformat()
        inputs = dict((self.config.get("selectra") or {}).get("inputs") or {})
        try:
            details = await client.details(inputs)
            version = normalize_details(details, self._vat(), now)
        except SelectraError as err:
            state["last_error"] = self._error_code(err)
            state["retry_after"] = getattr(err, "retry_after", None)
            state["quota_remaining"] = client.quota_remaining
            _LOGGER.warning("Selectra prices not refreshed (%s); using cached prices", err)
            self.store.async_schedule_save()
            return False
        state["last_success"] = now.isoformat()
        state["last_error"] = None
        state["next_update"] = details.get("next_update_at")
        state["quota_remaining"] = client.quota_remaining
        versions = merge_versions(
            [v for raw in state.get("versions") or [] if (v := supplier_from_json(raw))], version
        )
        new = [supplier_to_json(v) for v in versions]
        changed = new != state.get("versions")
        state["versions"] = new
        self.store.async_schedule_save()
        return changed

    async def _refresh_spot(self, client: SelectraClient, now: datetime) -> bool:
        state = self.meta["spot"]
        state["last_attempt"] = now.isoformat()
        prices: dict[str, str] = dict(state.get("prices") or {})
        known = sorted(int(k) for k in prices)
        today = local_today(now)
        start = (
            interval_day(known[-1]) - timedelta(days=1)
            if known
            else today - timedelta(days=SPOT_FIRST_FETCH_DAYS)
        )
        try:
            result = await client.qualify(dict(SPOT_INPUTS))
            if not result.get("done"):
                raise SelectraInputError("spot qualification needs more answers")
            payload = await client.prices(result["inputs"], start_date=min(start, today))
            fetched = parse_spot(payload)
        except SelectraError as err:
            state["last_error"] = self._error_code(err)
            if isinstance(err, SelectraForbidden):
                _LOGGER.warning(
                    "Market prices for the dynamic package need a paid Selectra plan "
                    "(the free Home Assistant plan does not include raw spot prices)"
                )
            else:
                _LOGGER.warning("Market prices not refreshed (%s)", err)
            self.store.async_schedule_save()
            return False
        earliest = None
        for end, price in fetched.items():
            key = str(end)
            if prices.get(key) != str(price):
                prices[key] = str(price)
                earliest = end if earliest is None else min(earliest, end)
        cutoff = int((now - timedelta(days=SPOT_KEEP_DAYS)).timestamp())
        state["prices"] = {k: v for k, v in prices.items() if int(k) >= cutoff}
        state["last_success"] = now.isoformat()
        state["last_error"] = None
        if earliest is not None:
            self.invalidate(earliest)
        self.store.async_schedule_save()
        return earliest is not None

    def _vat(self) -> Decimal:
        version = self.tariffs.contributions_on(local_today())
        return version.vat if version else DEFAULT_VAT

    def status(self) -> dict[str, Any]:
        """Non-secret billing status for diagnostics."""
        selectra = dict(self.meta["selectra"])
        selectra.pop("versions", None)
        return {
            "enabled": self.enabled,
            "source": self.source_mode,
            "selectra": selectra,
            "selectra_versions": len(self.meta["selectra"].get("versions") or []),
            "spot_prices": len(self.meta["spot"].get("prices") or {}),
            "spot_last_success": self.meta["spot"].get("last_success"),
            "spot_last_error": self.meta["spot"].get("last_error"),
            "cost_statistics": dict(self.meta["stats"]),
            "cached_days": len(self.usage),
            "snapshot_status": self.snapshot.status if self.snapshot else None,
            "problems": list(self.snapshot.problems) if self.snapshot else [],
            "selectra_requests_this_session": self.selectra_requests,
        }


def _retry_after(error: str | None) -> timedelta:
    return (
        SELECTRA_RETRY_AFTER_PERMANENT if error in PERMANENT_ERRORS else SELECTRA_RETRY_AFTER_ERROR
    )


def reset_selectra_errors(meta: dict[str, Any]) -> None:
    """New token or package: allow an immediate retry."""
    for key in ("selectra", "spot"):
        state = meta.get(key) or {}
        state["last_error"] = None
        state["last_attempt"] = None
        state.pop("retry_after", None)


def merge_versions(existing: list, new) -> list:
    """Add a retrieved version, keeping history: the previous one now ends."""
    out = [v for v in existing if v.valid_from != new.valid_from]
    adjusted = []
    for v in out:
        if v.valid_from < new.valid_from and (v.valid_to is None or v.valid_to >= new.valid_from):
            v = type(v)(
                **{
                    **{f: getattr(v, f) for f in v.__dataclass_fields__},
                    "valid_to": new.valid_from - timedelta(days=1),
                }
            )
        adjusted.append(v)
    adjusted.append(new)
    adjusted.sort(key=lambda v: v.valid_from)
    return [v for v in adjusted if v.source == SOURCE_SELECTRA]


def _copy_register(register: RegisterData) -> RegisterData:
    clone = RegisterData()
    clone.chunks = {
        day: Chunk(list(chunk.values), dict(chunk.qualities))
        for day, chunk in register.chunks.items()
    }
    return clone


def _refresh_usage(
    register: RegisterData,
    cached: dict[date, DayUsage],
    dirty_from: date | None,
    full: bool,
) -> dict[date, DayUsage]:
    first, last = register.earliest_end(), register.latest_end()
    if first is None or last is None:
        return {}
    start, end = interval_day(first), interval_day(last)
    usage = {} if full else {d: u for d, u in cached.items() if start <= d <= end}
    day = start
    while day <= end:
        if full or day not in usage or (dirty_from is not None and day >= dirty_from):
            usage[day] = day_usage(register, day)
        day += timedelta(days=1)
    return usage
