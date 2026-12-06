"""Billing steps of the options flow.

Billing is optional and off by default, so existing installations keep
working unchanged. Every tariff list stores *versions* with a ``valid_from``
date: adding a version never changes the price of earlier days, which keeps
past bills and the cost statistic correct.
"""

from __future__ import annotations

from datetime import date
import html
import itertools
import logging
import re
from typing import Any

try:  # Home Assistant 2026.9+ validates schemas with probatio.
    import probatio as vol
except ImportError:  # pragma: no cover - older Home Assistant
    import voluptuous as vol

from homeassistant.config_entries import ConfigFlowResult
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    BooleanSelector,
    DateSelector,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .billing.forecasting import DEFAULT_METHOD, METHODS
from .billing.manager import reset_selectra_errors
from .billing.models import (
    DEFAULT_VAT,
    KIND_DYNAMIC,
    KIND_ET,
    KIND_VTMT,
    SUPPLIER_KINDS,
    dec,
    parse_date,
)
from .billing.providers.selectra import (
    COUNTRY,
    LANG,
    REGISTER_URL,
    SelectraAuthError,
    SelectraClient,
    SelectraError,
    SelectraForbidden,
    SelectraInputError,
    SelectraRateLimited,
    SelectraUnsupported,
    answer_value,
    normalize_details,
    question_options,
)
from .billing.providers.uro import USER_GROUPS
from .const import CONF_BILLING, CONF_SELECTRA_TOKEN
from .timeutil import interval_day, local_today

_LOGGER = logging.getLogger(__name__)

SOURCES = ["manual", "selectra"]
LISTS = {
    "supplier_versions": "supplier",
    "contribution_versions": "contributions",
    "power_versions": "power",
    "network_overrides": "network",
}
MAX_PRICE = 5  # EUR/kWh; anything above is a typing error
MAX_POWER = 1000  # kW
QUALIFY_START = {"country_code": COUNTRY, "lang": LANG, "price_basis": "offer", "feed_in": "no"}


def _number(unit: str | None = None, maximum: float | None = None) -> NumberSelector:
    return NumberSelector(
        NumberSelectorConfig(
            min=0, max=maximum, step="any", mode=NumberSelectorMode.BOX, unit_of_measurement=unit
        )
    )


def _select(options: list[str], key: str) -> SelectSelector:
    return SelectSelector(
        SelectSelectorConfig(options=options, translation_key=key, mode=SelectSelectorMode.DROPDOWN)
    )


PRICE = _number("EUR/kWh", MAX_PRICE)
MONTHLY = _number("EUR/month", 1000)
PER_KW = _number("EUR/kW/month", 100)
KW = _number("kW", MAX_POWER)


def _optional(key: str, defaults: dict[str, Any]) -> vol.Optional:
    value = defaults.get(key)
    return vol.Optional(key, description={"suggested_value": value} if value is not None else None)


def _latest(versions: list[dict[str, Any]] | None) -> dict[str, Any]:
    items = [v for v in versions or [] if parse_date(v.get("valid_from"))]
    return dict(max(items, key=lambda v: parse_date(v["valid_from"]))) if items else {}


def _clean_number(value: Any) -> str | None:
    number = dec(value)
    return str(number) if number is not None else None


# Selectra asks one to a few questions per step; the form shows them as
# numbered answers with translated labels instead of the API's field names.
MAX_QUESTIONS = 4


def _answer_keys(questions: list[dict[str, Any]]) -> list[str]:
    return [f"answer_{i}" for i in range(1, len(questions) + 1)]


def _plain(text: Any) -> str:
    """Selectra labels may contain <br>; show them as plain text lines."""
    return html.unescape(re.sub(r"<br\s*/?>", "\n", str(text or ""), flags=re.I)).strip()


class BillingOptionsMixin:
    """Mixed into the options flow; needs ``self.config_entry`` and ``self.hass``."""

    _qualify_inputs: dict[str, Any]
    _qualify_questions: list[dict[str, Any]]

    # ------------------------------------------------------------- helpers

    @property
    def _billing(self) -> dict[str, Any]:
        return dict(self.config_entry.options.get(CONF_BILLING) or {})

    def _save_billing(self, billing: dict[str, Any]) -> ConfigFlowResult:
        return self.async_create_entry(data={**self.config_entry.options, CONF_BILLING: billing})

    def _add_version(self, list_key: str, version: dict[str, Any]) -> ConfigFlowResult:
        billing = self._billing
        versions = [
            v for v in billing.get(list_key) or [] if v.get("valid_from") != version["valid_from"]
        ]
        versions.append(version)
        versions.sort(key=lambda v: v["valid_from"])
        billing[list_key] = versions
        return self._save_billing(billing)

    def _start_field(
        self, list_key: str, user_input: dict[str, Any] | None, *, history: bool = True
    ) -> vol.Optional:
        """The "valid from" field: never quietly today.

        With no prices yet, it starts on the first day of stored readings, so
        the whole history gets priced. Once prices exist, it starts empty: the
        user picks the day the new prices apply, and an existing date is
        replaced rather than a new version silently starting today.
        """
        value = (user_input or {}).get("valid_from")
        if value is None and history and not self._billing.get(list_key):
            value = str(self._first_reading_day())
        return vol.Optional("valid_from", description={"suggested_value": value} if value else None)

    def _first_reading_day(self) -> date:
        coordinator = getattr(self.config_entry, "runtime_data", None)
        register = coordinator.store.registers.get("import") if coordinator else None
        earliest = register.earliest_end() if register is not None else None
        if earliest is not None:
            return interval_day(earliest)
        return local_today().replace(day=1)

    # ----------------------------------------------------------- settings

    async def async_step_billing(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        billing = self._billing
        if user_input is not None:
            billing.update(
                {
                    "enabled": bool(user_input["enabled"]),
                    "supplier_source": user_input["supplier_source"],
                    "user_group": int(user_input["user_group"]),
                    "forecast_method": user_input["forecast_method"],
                    "excess_power_charged": bool(user_input["excess_power_charged"]),
                }
            )
            return self._save_billing(billing)
        schema = vol.Schema(
            {
                vol.Required("enabled", default=bool(billing.get("enabled"))): BooleanSelector(),
                vol.Required(
                    "supplier_source", default=billing.get("supplier_source") or "manual"
                ): _select(SOURCES, "supplier_source"),
                vol.Required("user_group", default=str(billing.get("user_group") or 0)): _select(
                    [str(g) for g in USER_GROUPS], "user_group"
                ),
                vol.Required(
                    "forecast_method", default=billing.get("forecast_method") or DEFAULT_METHOD
                ): _select(list(METHODS), "forecast_method"),
                vol.Required(
                    "excess_power_charged", default=bool(billing.get("excess_power_charged"))
                ): BooleanSelector(),
            }
        )
        return self.async_show_form(step_id="billing", data_schema=schema)

    # -------------------------------------------------------------- tariffs

    async def async_step_supplier(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            if not user_input.get("valid_from"):
                errors["valid_from"] = "date_required"
            kind = user_input["kind"]
            required = {KIND_ET: ("et",), KIND_VTMT: ("vt", "mt"), KIND_DYNAMIC: ("margin",)}[kind]
            for key in required:
                if dec(user_input.get(key)) is None:
                    errors[key] = "price_required"
            if kind == KIND_DYNAMIC and not self.config_entry.data.get(CONF_SELECTRA_TOKEN):
                errors["base"] = "dynamic_needs_selectra"
            if not errors:
                version = {
                    "valid_from": str(user_input["valid_from"]),
                    "supplier": str(user_input.get("supplier") or "").strip(),
                    "package": str(user_input.get("package") or "").strip(),
                    "kind": kind,
                    "includes_vat": bool(user_input.get("includes_vat")),
                    "monthly_fee": _clean_number(user_input.get("monthly_fee")),
                }
                for key in ("et", "vt", "mt", "margin"):
                    if key in required:
                        version[key] = _clean_number(user_input.get(key))
                return self._add_version("supplier_versions", version)
        defaults = user_input or _latest(self._billing.get("supplier_versions"))
        schema = vol.Schema(
            {
                self._start_field("supplier_versions", user_input): DateSelector(),
                _optional("supplier", defaults): TextSelector(),
                _optional("package", defaults): TextSelector(),
                vol.Required("kind", default=defaults.get("kind") or KIND_ET): _select(
                    list(SUPPLIER_KINDS), "supplier_kind"
                ),
                _optional("et", defaults): PRICE,
                _optional("vt", defaults): PRICE,
                _optional("mt", defaults): PRICE,
                _optional("margin", defaults): PRICE,
                _optional("monthly_fee", defaults): MONTHLY,
                vol.Required(
                    "includes_vat", default=bool(defaults.get("includes_vat"))
                ): BooleanSelector(),
            }
        )
        return self.async_show_form(step_id="supplier", data_schema=schema, errors=errors)

    async def async_step_contributions(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        keys = ("market_operator", "energy_efficiency", "excise", "ove_spte", "vat_percent")
        errors: dict[str, str] = {}
        if user_input is not None:
            if not user_input.get("valid_from"):
                errors["valid_from"] = "date_required"
            for key in keys:
                if dec(user_input.get(key)) is None:
                    errors[key] = "price_required"
            if not errors:
                version = {"valid_from": str(user_input["valid_from"])}
                version.update({k: _clean_number(user_input[k]) for k in keys})
                return self._add_version("contribution_versions", version)
        defaults = user_input or _latest(self._billing.get("contribution_versions"))
        defaults.setdefault("vat_percent", 22)
        schema = vol.Schema(
            {
                self._start_field("contribution_versions", user_input): DateSelector(),
                _optional("market_operator", defaults): PRICE,
                _optional("energy_efficiency", defaults): PRICE,
                _optional("excise", defaults): PRICE,
                _optional("ove_spte", defaults): PER_KW,
                _optional("vat_percent", defaults): _number("%", 100),
            }
        )
        return self.async_show_form(step_id="contributions", data_schema=schema, errors=errors)

    async def async_step_power(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        keys = [f"block_{i}" for i in range(1, 6)]
        errors: dict[str, str] = {}
        if user_input is not None:
            if not user_input.get("valid_from"):
                errors["valid_from"] = "date_required"
            values = [dec(user_input.get(k)) for k in keys]
            for key, value in zip(keys, values, strict=True):
                if value is None or value <= 0:
                    errors[key] = "power_required"
            if not errors and any(a > b for a, b in itertools.pairwise(values)):
                # URO: the agreed power of a block may not exceed that of any
                # later (cheaper) block.
                errors["base"] = "power_order"
            if not errors:
                version = {"valid_from": str(user_input["valid_from"])}
                version.update({k: _clean_number(user_input[k]) for k in keys})
                version["contribution_kw"] = _clean_number(user_input.get("contribution_kw"))
                return self._add_version("power_versions", version)
        defaults = user_input or _latest(self._billing.get("power_versions"))
        fields: dict[Any, Any] = {self._start_field("power_versions", user_input): DateSelector()}
        for key in keys:
            fields[_optional(key, defaults)] = KW
        fields[_optional("contribution_kw", defaults)] = KW
        coordinator = getattr(self.config_entry, "runtime_data", None)
        meter = (coordinator.store.meta.get("meter") if coordinator else None) or {}
        return self.async_show_form(
            step_id="power",
            data_schema=vol.Schema(fields),
            errors=errors,
            description_placeholders={
                "connection_power": str(meter.get("connection_power_kw") or "—")
            },
        )

    async def async_step_network(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        keys = [f"energy_{i}" for i in range(1, 6)] + [f"power_{i}" for i in range(1, 6)]
        errors: dict[str, str] = {}
        if user_input is not None:
            if not user_input.get("valid_from"):
                errors["valid_from"] = "date_required"
            for key in keys:
                if dec(user_input.get(key)) is None:
                    errors[key] = "price_required"
            if not errors:
                version = {"valid_from": str(user_input["valid_from"])}
                version.update({k: _clean_number(user_input[k]) for k in keys})
                return self._add_version("network_overrides", version)
        defaults = user_input or _latest(self._billing.get("network_overrides"))
        fields: dict[Any, Any] = {
            self._start_field("network_overrides", user_input, history=False): DateSelector()
        }
        for key in keys:
            fields[_optional(key, defaults)] = PRICE if key.startswith("energy") else PER_KW
        return self.async_show_form(
            step_id="network", data_schema=vol.Schema(fields), errors=errors
        )

    async def async_step_remove_version(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        billing = self._billing
        choices: list[SelectOptionDict] = []
        for list_key, label in LISTS.items():
            for version in billing.get(list_key) or []:
                name = " ".join(
                    str(version.get(k) or "") for k in ("supplier", "package") if version.get(k)
                )
                choices.append(
                    SelectOptionDict(
                        value=f"{list_key}|{version.get('valid_from')}",
                        label=f"{label}: {version.get('valid_from')} {name}".strip(),
                    )
                )
        if not choices:
            return self.async_abort(reason="no_versions")
        if user_input is not None:
            list_key, valid_from = str(user_input["version"]).split("|", 1)
            billing[list_key] = [
                v for v in billing.get(list_key) or [] if str(v.get("valid_from")) != valid_from
            ]
            return self._save_billing(billing)
        schema = vol.Schema(
            {
                vol.Required("version"): SelectSelector(
                    SelectSelectorConfig(options=choices, mode=SelectSelectorMode.LIST)
                )
            }
        )
        return self.async_show_form(step_id="remove_version", data_schema=schema)

    # ------------------------------------------------------------- Selectra

    def _selectra_error(self, err: Exception) -> str:
        if isinstance(err, SelectraAuthError):
            return "selectra_invalid_auth"
        if isinstance(err, SelectraForbidden):
            return "selectra_not_in_plan"
        if isinstance(err, SelectraRateLimited):
            return "selectra_rate_limited"
        if isinstance(err, SelectraInputError):
            return "selectra_package_unavailable"
        if isinstance(err, SelectraUnsupported):
            return "selectra_unsupported_offer"
        return "selectra_unavailable"

    def _reset_selectra_errors(self) -> None:
        coordinator = getattr(self.config_entry, "runtime_data", None)
        if coordinator is not None:
            reset_selectra_errors(coordinator.billing.meta)
            coordinator.store.async_schedule_save()

    def _client(self) -> SelectraClient:
        return SelectraClient(
            async_get_clientsession(self.hass), self.config_entry.data[CONF_SELECTRA_TOKEN]
        )

    async def async_step_selectra(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Store or replace the Selectra token, then choose the package."""
        errors: dict[str, str] = {}
        if user_input is not None:
            token = str(user_input.get(CONF_SELECTRA_TOKEN) or "").strip()
            if token:
                self.hass.config_entries.async_update_entry(
                    self.config_entry, data={**self.config_entry.data, CONF_SELECTRA_TOKEN: token}
                )
                self._reset_selectra_errors()
            if not self.config_entry.data.get(CONF_SELECTRA_TOKEN):
                errors[CONF_SELECTRA_TOKEN] = "selectra_token_required"
            else:
                self._qualify_inputs = dict(QUALIFY_START)
                return await self.async_step_selectra_question()
        schema = vol.Schema(
            {
                vol.Optional(CONF_SELECTRA_TOKEN): TextSelector(
                    TextSelectorConfig(type=TextSelectorType.PASSWORD)
                )
            }
        )
        return self.async_show_form(
            step_id="selectra",
            data_schema=schema,
            errors=errors,
            description_placeholders={
                "register_url": REGISTER_URL,
                "token_stored": "✓" if self.config_entry.data.get(CONF_SELECTRA_TOKEN) else "—",
            },
        )

    async def async_step_selectra_question(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Answer Selectra's qualification questions until the offer is known."""
        errors: dict[str, str] = {}
        if user_input is not None:
            for key, question in zip(
                _answer_keys(self._qualify_questions), self._qualify_questions, strict=True
            ):
                raw = user_input.get(key)
                if raw is None or raw == "":
                    errors[key] = "answer_required"
                    continue
                try:
                    self._qualify_inputs[str(question["field"])] = answer_value(question, raw)
                except (TypeError, ValueError):
                    errors[key] = "invalid_answer"
        if not errors:
            try:
                result = await self._client().qualify(self._qualify_inputs)
            except SelectraError as err:
                _LOGGER.debug("Selectra qualification failed: %s", type(err).__name__)
                return self.async_abort(reason=self._selectra_error(err))
            self._qualify_inputs = dict(result["inputs"])
            if result.get("done"):
                return await self._async_finish_selectra()
            self._qualify_questions = [
                q for q in result.get("questions") or [] if isinstance(q, dict) and q.get("field")
            ][:MAX_QUESTIONS]
            if not self._qualify_questions:
                return self.async_abort(reason="selectra_unavailable")
        fields: dict[Any, Any] = {}
        texts = [_plain(q.get("label")) or str(q["field"]) for q in self._qualify_questions]
        for key, question in zip(
            _answer_keys(self._qualify_questions), self._qualify_questions, strict=True
        ):
            options = question_options(question)
            if options:
                selector: Any = SelectSelector(
                    SelectSelectorConfig(
                        options=[
                            SelectOptionDict(value=k, label=_plain(v)) for k, v in options.items()
                        ],
                        mode=SelectSelectorMode.DROPDOWN,
                    )
                )
            elif question.get("type") == "number":
                selector = _number()
            else:
                selector = TextSelector()
            # Optional so the form starts empty (a required dropdown would show
            # its first option as if it were chosen); answers are checked above.
            fields[vol.Optional(key)] = selector
        if len(texts) == 1:
            questions = texts[0]
        else:
            questions = "\n\n".join(f"{i}. {text}" for i, text in enumerate(texts, 1))
        return self.async_show_form(
            step_id="selectra_question",
            data_schema=vol.Schema(fields),
            errors=errors,
            description_placeholders={"questions": questions},
        )

    async def _async_finish_selectra(self) -> ConfigFlowResult:
        """Check that the chosen offer can be priced, then save it."""
        try:
            details = await self._client().details(self._qualify_inputs)
            version = normalize_details(details, DEFAULT_VAT)
        except SelectraError as err:
            _LOGGER.debug("Selectra details failed: %s", type(err).__name__)
            return self.async_abort(reason=self._selectra_error(err))
        self._reset_selectra_errors()
        billing = self._billing
        billing["supplier_source"] = "selectra"
        billing["selectra"] = {
            "inputs": self._qualify_inputs,
            "supplier": version.supplier,
            "package": version.package,
            "kind": version.kind,
        }
        return self._save_billing(billing)
