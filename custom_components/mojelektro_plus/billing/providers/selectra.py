"""Selectra Electricity Planning API (automatic supplier prices).

Implemented against the published OpenAPI specification
(https://api.selectra.com/electricity_planning/openapi.json, version 1.0.0):

* ``POST /planning/qualification``: a multi-step questionnaire (country,
  supplier, offer, option ...). Send ``inputs`` back with each answer until
  ``done`` is true; the final ``inputs`` identify the household's offer.
* ``POST /planning/details`` (``api_version: 2``): every price line of the
  offer: the supplier's lines (``supply``), network and national lines, each
  with ``value``, ``unit_code`` (currency, scale, per) and ``period_names``,
  plus ``vat_mode`` (whether supply values include VAT), ``valid_from`` and
  ``valid_until``.
* ``POST /planning/prices``: the all-in kWh price per slot. Only used here
  with ``price_basis: spot`` for the raw day-ahead market price, which has
  nothing added (no margin, network, tax or VAT).

Authentication is a Bearer token. The free plan allows 60 calls a month;
every plan allows 30 requests a second. This integration makes at most one
successful details call a day per meter (usually far fewer, see
``next_update_at``) and never one call per interval.

Only the supplier's own energy prices and fixed fees are taken from Selectra.
Network charges, contributions and VAT come from the official dataset and the
user's configuration, so nothing is counted twice. Dynamic offers are not
decomposed: their supplier part cannot be separated reliably from the all-in
price, so a dynamic package is configured manually as market price + margin.
"""

from __future__ import annotations

from datetime import UTC, date, datetime
from decimal import Decimal
import logging
from typing import Any

import aiohttp

from ...const import INTERVAL_SECONDS
from ...timeutil import parse_timestamp
from ..models import (
    KIND_ET,
    KIND_VTMT,
    SOURCE_SELECTRA,
    SupplierVersion,
    dec,
    excl_vat,
    parse_date,
)
from .base import (
    DYNAMIC_PRICES,
    FIXED_CHARGES,
    PACKAGE_DISCOVERY,
    SUPPLIER_DISCOVERY,
    SUPPLIER_TARIFF,
)

_LOGGER = logging.getLogger(__name__)

API_BASE = "https://api.selectra.com/api"
REGISTER_URL = "https://api.selectra.com/ha/register"
TIMEOUT = aiohttp.ClientTimeout(total=30)
COUNTRY = "si"
LANG = "sl"

SPOT_INPUTS = {
    "country_code": COUNTRY,
    "lang": LANG,
    "price_basis": "spot",
    "metering_system": "15_minute",
}

CAPABILITIES = frozenset(
    {SUPPLIER_DISCOVERY, PACKAGE_DISCOVERY, SUPPLIER_TARIFF, FIXED_CHARGES, DYNAMIC_PRICES}
)


class SelectraError(Exception):
    """Any failure talking to Selectra."""


class SelectraAuthError(SelectraError):
    """401: missing or invalid token, or inactive subscription."""


class SelectraForbidden(SelectraError):
    """403: the plan does not include the feature."""


class SelectraRateLimited(SelectraError):
    """429: per-second limit or monthly free quota."""

    def __init__(self, message: str, retry_after: float | None = None) -> None:
        super().__init__(message)
        self.retry_after = retry_after


class SelectraInputError(SelectraError):
    """400/422: inputs incomplete, unknown offer, or offer no longer priced."""

    def __init__(self, message: str, questions: list[dict[str, Any]] | None = None) -> None:
        super().__init__(message)
        self.questions = questions or []


class SelectraUnsupported(SelectraError):
    """The offer's structure cannot be mapped reliably."""


class SelectraClient:
    """Minimal async client; every call is one HTTP request."""

    id = SOURCE_SELECTRA
    capabilities = CAPABILITIES

    def __init__(self, session: aiohttp.ClientSession, token: str) -> None:
        self._session = session
        self._token = token
        self.request_count = 0
        self.quota_remaining: int | None = None

    def supports(self, capability: str) -> bool:
        return capability in self.capabilities

    async def _post(self, path: str, body: dict[str, Any]) -> dict[str, Any]:
        self.request_count += 1
        headers = {
            "Authorization": f"Bearer {self._token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        try:
            async with self._session.post(
                f"{API_BASE}{path}", json=body, headers=headers, timeout=TIMEOUT
            ) as resp:
                remaining = resp.headers.get("X-Quota-Remaining")
                if remaining is not None and remaining.isdigit():
                    self.quota_remaining = int(remaining)
                try:
                    payload = await resp.json(content_type=None)
                except (aiohttp.ContentTypeError, ValueError):
                    payload = None
                status = resp.status
                retry_after = resp.headers.get("Retry-After")
        except TimeoutError as err:
            raise SelectraError("timeout") from err
        except aiohttp.ClientError as err:
            raise SelectraError(f"connection error: {type(err).__name__}") from err
        message = ""
        if isinstance(payload, dict):
            message = str(payload.get("message") or payload.get("error") or "")[:200]
        if status == 401:
            raise SelectraAuthError(message or "unauthorized")
        if status == 403:
            raise SelectraForbidden(message or "forbidden")
        if status == 429:
            try:
                wait = float(retry_after) if retry_after else None
            except ValueError:
                wait = None
            raise SelectraRateLimited(message or "rate limited", wait)
        if status in (400, 422):
            questions = payload.get("questions") if isinstance(payload, dict) else None
            raise SelectraInputError(message or f"HTTP {status}", questions)
        if status >= 400 or not isinstance(payload, dict):
            raise SelectraError(message or f"HTTP {status}")
        return payload

    async def qualify(self, inputs: dict[str, Any]) -> dict[str, Any]:
        result = await self._post("/planning/qualification", inputs)
        if not isinstance(result.get("inputs"), dict):
            raise SelectraError("qualification response without inputs")
        return result

    async def details(self, inputs: dict[str, Any]) -> dict[str, Any]:
        return await self._post("/planning/details", {**inputs, "api_version": 2})

    async def prices(
        self, inputs: dict[str, Any], start_date: date | None = None
    ) -> dict[str, Any]:
        body = dict(inputs)
        if start_date is not None:
            body["start_date"] = start_date.isoformat()
        return await self._post("/planning/prices", body)


# --------------------------------------------------------------- questions


def question_options(question: dict[str, Any]) -> dict[str, str]:
    """Return {value: label} for a select question (map or list form)."""
    options = question.get("options")
    if isinstance(options, dict):
        return {str(k): str(v) for k, v in options.items()}
    if isinstance(options, list):
        out = {}
        for item in options:
            if isinstance(item, dict) and "value" in item:
                out[str(item["value"])] = str(item.get("label") or item["value"])
        return out
    return {}


def answer_value(question: dict[str, Any], raw: Any) -> Any:
    """Convert a form answer to the type the API documents for the field."""
    field = str(question.get("field") or "")
    kind = question.get("type")
    if kind == "number":
        return float(raw)
    if field.endswith("_id") and field != "off_peak_hours_id":
        text = str(raw)
        return int(text) if text.lstrip("-").isdigit() else text
    return str(raw)


# ------------------------------------------------------------ normalising

_VT_NAMES = {"vt", "višja tarifa", "visja tarifa", "višja dnevna tarifa", "peak", "higher tariff"}
_MT_NAMES = {
    "mt",
    "nižja tarifa",
    "nizja tarifa",
    "nižja dnevna tarifa",
    "off-peak",
    "lower tariff",
}
_ET_NAMES = {"et", "enotna tarifa", "enotna dnevna tarifa", "single tariff", "base"}


def _scaled(line: dict[str, Any], per: tuple[str, ...]) -> Decimal | None:
    unit = line.get("unit_code")
    value = dec(line.get("value"))
    if not isinstance(unit, dict) or value is None:
        return None
    if unit.get("currency") != "EUR" or unit.get("per") not in per:
        return None
    scale = dec(unit.get("scale")) or Decimal(1)
    amount = value * scale
    if unit.get("per") == "MWh":
        amount /= 1000
    return amount


def _vat_rate(details: dict[str, Any]) -> Decimal | None:
    for line in (details.get("country_prices") or {}).get("features") or []:
        unit = line.get("unit_code") or {}
        text = f"{line.get('key', '')} {line.get('name', '')}".lower()
        if (
            unit.get("currency") is None
            and unit.get("per") is None
            and ("vat" in text or "ddv" in text)
        ):
            value = dec(line.get("value"))
            if value is not None:
                value *= dec(unit.get("scale")) or Decimal(1)
                # Percent (22) or fraction (0.22): both mean 22 %.
                return value / 100 if value > 1 else value
    return None


def _period(line: dict[str, Any]) -> str | None:
    names = {str(n).strip().lower() for n in line.get("period_names") or []}
    text = str(line.get("name") or "").strip().lower()
    candidates = names or {text}
    if candidates & _VT_NAMES:
        return "vt"
    if candidates & _MT_NAMES:
        return "mt"
    if not names or candidates & _ET_NAMES:
        return "et"
    return None


def normalize_details(
    details: dict[str, Any], fallback_vat: Decimal, retrieved: datetime | None = None
) -> SupplierVersion:
    """Map a ``/planning/details`` v2 response to a supplier version (excl. VAT)."""
    category = details.get("category")
    if category not in ("flat_rate", "time_of_use"):
        raise SelectraUnsupported(f"offer category {category!r} is not supported")
    if details.get("currency") not in (None, "EUR"):
        raise SelectraUnsupported("offer is not priced in EUR")
    bucket_mode = details.get("vat_mode")
    vat = _vat_rate(details) or fallback_vat
    supply = (details.get("supply") or {}).get("features") or []
    rates: dict[str, Decimal] = {}
    fee = Decimal(0)
    has_fee = False
    included = False
    for line in supply:
        mode = line.get("vat_mode") or bucket_mode
        line_vat = dec(line.get("vat_rate"))
        rate_vat = (line_vat / 100 if line_vat and line_vat > 1 else line_vat) or vat
        if line.get("type") == "consumption":
            amount = _scaled(line, ("kWh", "MWh"))
            if amount is None:
                continue
            period = _period(line)
            if period is None or period in rates:
                raise SelectraUnsupported("time-of-use periods cannot be mapped to VT/MT")
            if mode == "incl":
                amount, included = excl_vat(amount, rate_vat), True
            rates[period] = amount
        elif line.get("type") == "subscription":
            amount = _scaled(line, ("month",))
            if amount is None:
                continue
            if mode == "incl":
                amount, included = excl_vat(amount, rate_vat), True
            fee += amount
            has_fee = True
    if set(rates) == {"et"}:
        kind = KIND_ET
    elif set(rates) == {"vt", "mt"}:
        kind = KIND_VTMT
    else:
        raise SelectraUnsupported(f"unexpected supply lines: {sorted(rates)}")
    offer = details.get("offer") or {}
    names = offer.get("name") if isinstance(offer.get("name"), dict) else {}
    package = names.get(LANG) or next(iter(names.values()), "") if names else ""
    provider = offer.get("provider") if isinstance(offer.get("provider"), dict) else {}
    valid_from = parse_date(details.get("valid_from")) or (retrieved or datetime.now(UTC)).date()
    return SupplierVersion(
        valid_from=valid_from,
        valid_to=parse_date(details.get("valid_until")),
        source=SOURCE_SELECTRA,
        supplier=str(provider.get("name") or ""),
        package=str(package or ""),
        kind=kind,
        rates=rates,
        monthly_fee=fee if has_fee else None,
        vat_included_at_source=included,
        retrieved=(retrieved or datetime.now(UTC)).isoformat(),
        reference=str(offer.get("slug") or "") or None,
    )


def parse_spot(payload: dict[str, Any]) -> dict[int, Decimal]:
    """Map spot slots to interval-end epochs (EUR/kWh, nothing added)."""
    if payload.get("currency") not in (None, "EUR"):
        raise SelectraUnsupported("spot prices are not in EUR")
    out: dict[int, Decimal] = {}
    for slot in payload.get("prices") or []:
        price = dec(slot.get("price"))
        try:
            start = int(parse_timestamp(str(slot["start"])).timestamp())
            end = int(parse_timestamp(str(slot["end"])).timestamp())
        except (KeyError, TypeError, ValueError):
            continue
        if price is None or end <= start or start % INTERVAL_SECONDS:
            continue
        for moment in range(start + INTERVAL_SECONDS, end + 1, INTERVAL_SECONDS):
            out[moment] = price
    return out
