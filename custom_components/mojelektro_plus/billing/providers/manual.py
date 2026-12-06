"""Manual tariffs, entered by the user in the integration's options.

Works without any external service. Each list holds versions with a
``valid_from`` date; a version is valid until the day before the next one of
the same list starts. Manual versions take precedence over automatically
retrieved prices from their ``valid_from`` date, which is how overrides work.
"""

from __future__ import annotations

from collections.abc import Iterable
from datetime import date, timedelta
from typing import Any

from ..models import (
    DEFAULT_VAT,
    KIND_DYNAMIC,
    KIND_ET,
    KIND_VTMT,
    SOURCE_MANUAL,
    SUPPLIER_KINDS,
    ContributionVersion,
    NetworkVersion,
    PowerVersion,
    SupplierVersion,
    dec,
    excl_vat,
    parse_date,
)
from .base import CONTRIBUTIONS, FIXED_CHARGES, HISTORICAL_TARIFF, NETWORK_TARIFF, SUPPLIER_TARIFF

CAPABILITIES = frozenset(
    {SUPPLIER_TARIFF, NETWORK_TARIFF, HISTORICAL_TARIFF, FIXED_CHARGES, CONTRIBUTIONS}
)


class ManualProvider:
    """Versions from the options dictionary ``billing``."""

    id = SOURCE_MANUAL
    capabilities = CAPABILITIES

    def __init__(self, config: dict[str, Any]) -> None:
        self.config = config

    def supports(self, capability: str) -> bool:
        return capability in self.capabilities

    def contributions(self) -> list[ContributionVersion]:
        out = []
        for raw, valid_to in _chain(self.config.get("contribution_versions")):
            vat_percent = dec(raw.get("vat_percent"))
            out.append(
                ContributionVersion(
                    valid_from=parse_date(raw["valid_from"]),
                    valid_to=valid_to,
                    source=SOURCE_MANUAL,
                    market_operator=dec(raw.get("market_operator")),
                    energy_efficiency=dec(raw.get("energy_efficiency")),
                    excise=dec(raw.get("excise")),
                    ove_spte=dec(raw.get("ove_spte")),
                    vat=(vat_percent / 100) if vat_percent is not None else DEFAULT_VAT,
                )
            )
        return out

    def vat_on(self, day: date) -> Any:
        for version in self.contributions():
            if version.covers(day):
                return version.vat
        return DEFAULT_VAT

    def suppliers(self) -> list[SupplierVersion]:
        out = []
        for raw, valid_to in _chain(self.config.get("supplier_versions")):
            kind = raw.get("kind") or KIND_ET
            if kind not in SUPPLIER_KINDS:
                continue
            valid_from = parse_date(raw["valid_from"])
            includes_vat = bool(raw.get("includes_vat"))
            vat = self.vat_on(valid_from)

            def norm(value: Any, vat=vat, includes_vat=includes_vat):
                price = dec(value)
                if price is None:
                    return None
                return excl_vat(price, vat) if includes_vat else price

            keys = {KIND_ET: ("et",), KIND_VTMT: ("vt", "mt"), KIND_DYNAMIC: ()}[kind]
            rates = {k: r for k in keys if (r := norm(raw.get(k))) is not None}
            out.append(
                SupplierVersion(
                    valid_from=valid_from,
                    valid_to=valid_to,
                    source=SOURCE_MANUAL,
                    supplier=str(raw.get("supplier") or ""),
                    package=str(raw.get("package") or ""),
                    kind=kind,
                    rates=rates,
                    margin=norm(raw.get("margin")) if kind == KIND_DYNAMIC else None,
                    monthly_fee=norm(raw.get("monthly_fee")),
                    vat_included_at_source=includes_vat,
                )
            )
        return out

    def power(self) -> list[PowerVersion]:
        out = []
        for raw, valid_to in _chain(self.config.get("power_versions")):
            blocks = tuple(dec(raw.get(f"block_{i}")) for i in range(1, 6))
            if any(b is None for b in blocks):
                continue
            out.append(
                PowerVersion(
                    valid_from=parse_date(raw["valid_from"]),
                    valid_to=valid_to,
                    source=SOURCE_MANUAL,
                    blocks=blocks,  # type: ignore[arg-type]
                    contribution_kw=dec(raw.get("contribution_kw")),
                )
            )
        return out

    def network_overrides(self, user_group: int) -> list[NetworkVersion]:
        out = []
        for raw, valid_to in _chain(self.config.get("network_overrides")):
            energy = tuple(dec(raw.get(f"energy_{i}")) for i in range(1, 6))
            power = tuple(dec(raw.get(f"power_{i}")) for i in range(1, 6))
            if any(v is None for v in energy + power):
                continue
            out.append(
                NetworkVersion(
                    valid_from=parse_date(raw["valid_from"]),
                    valid_to=valid_to,
                    source=SOURCE_MANUAL,
                    user_group=user_group,
                    energy=energy,  # type: ignore[arg-type]
                    power=power,  # type: ignore[arg-type]
                )
            )
        return out


def _chain(raw: Iterable[dict[str, Any]] | None) -> list[tuple[dict[str, Any], date | None]]:
    """Sort versions by date; each ends the day before the next starts."""
    items = sorted(
        (r for r in raw or [] if isinstance(r, dict) and parse_date(r.get("valid_from"))),
        key=lambda r: parse_date(r["valid_from"]),
    )
    out = []
    for index, item in enumerate(items):
        nxt = items[index + 1] if index + 1 < len(items) else None
        out.append((item, parse_date(nxt["valid_from"]) - timedelta(days=1) if nxt else None))
    return out
