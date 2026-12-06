"""Tariff data model.

Every price is held **excluding VAT** as a :class:`~decimal.Decimal`. Prices a
source publishes including VAT are converted once, when they enter the model
(:func:`excl_vat`), and the conversion is recorded on the version
(``vat_included_at_source``). VAT itself is a separate line, so it can never
be applied twice.

Tariffs are versioned: each version has a ``valid_from`` date and an optional
``valid_to`` date (inclusive). A version never changes the past of another:
historical costs are always calculated with the version that was valid on the
day the energy was measured.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from typing import Any

# Sources, highest precedence first.
SOURCE_MANUAL = "manual"
SOURCE_SELECTRA = "selectra"
SOURCE_URO = "uro_dataset"
SOURCE_PRIORITY = {SOURCE_MANUAL: 0, SOURCE_SELECTRA: 1, SOURCE_URO: 2}

# Supplier tariff kinds.
KIND_ET = "et"
KIND_VTMT = "vtmt"
KIND_DYNAMIC = "dynamic"
SUPPLIER_KINDS = (KIND_ET, KIND_VTMT, KIND_DYNAMIC)

# Tariff record categories (the flat, normalised view).
CAT_SUPPLIER_ENERGY = "supplier_energy"
CAT_NETWORK_ENERGY = "network_energy"
CAT_NETWORK_POWER = "network_power"
CAT_EXCESS_POWER = "excess_power"
CAT_CONTRIBUTION_KWH = "contribution_kwh"
CAT_CONTRIBUTION_KW = "contribution_kw"
CAT_FIXED_MONTHLY = "fixed_monthly"
CAT_VAT = "vat"

ZERO = Decimal(0)
CENT = Decimal("0.01")
DEFAULT_VAT = Decimal("0.22")


def dec(value: Any) -> Decimal | None:
    """Parse a number into a Decimal; None for missing or invalid values."""
    if value is None or value == "" or isinstance(value, bool):
        return None
    try:
        result = Decimal(str(value).replace(",", ".").strip())
    except (InvalidOperation, ValueError):
        return None
    return result if result.is_finite() else None


def parse_date(value: Any) -> date | None:
    if isinstance(value, date) and not isinstance(value, datetime):
        return value
    try:
        return date.fromisoformat(str(value)[:10])
    except (TypeError, ValueError):
        return None


def excl_vat(price: Decimal, vat_rate: Decimal) -> Decimal:
    """Convert a VAT-inclusive price to the price excluding VAT."""
    return price / (1 + vat_rate)


@dataclass(frozen=True, slots=True)
class Version:
    """Common fields of every tariff version."""

    valid_from: date
    valid_to: date | None
    source: str

    def covers(self, day: date) -> bool:
        return self.valid_from <= day and (self.valid_to is None or day <= self.valid_to)


@dataclass(frozen=True, slots=True)
class SupplierVersion(Version):
    """Supplier energy prices (EUR/kWh, excl. VAT) and the monthly fee."""

    supplier: str = ""
    package: str = ""
    kind: str = KIND_ET
    # "et", or "vt" and "mt". Empty for dynamic.
    rates: dict[str, Decimal] = field(default_factory=dict)
    # Dynamic: price = market (spot) price of the interval + margin.
    margin: Decimal | None = None
    monthly_fee: Decimal | None = None
    vat_included_at_source: bool = False
    retrieved: str | None = None
    reference: str | None = None


@dataclass(frozen=True, slots=True)
class NetworkVersion(Version):
    """Network tariff for one user group: five energy and five power rates."""

    user_group: int = 0
    energy: tuple[Decimal, ...] = ()
    power: tuple[Decimal, ...] = ()
    # (first month, last month, block, reduced power rate)
    reductions: tuple[tuple[date, date, int, Decimal], ...] = ()
    reference: str | None = None

    def power_rate(self, block: int, month_first: date) -> tuple[Decimal, bool]:
        """Return (rate, reduced) for a block in a month."""
        for first, last, red_block, rate in self.reductions:
            if red_block == block and first <= month_first <= last:
                return rate, True
        return self.power[block - 1], False


@dataclass(frozen=True, slots=True)
class ContributionVersion(Version):
    """Contributions, excise duty and VAT (excl. VAT, except the VAT rate)."""

    market_operator: Decimal | None = None  # EUR/kWh
    energy_efficiency: Decimal | None = None  # EUR/kWh
    excise: Decimal | None = None  # EUR/kWh
    ove_spte: Decimal | None = None  # EUR/kW/month
    vat: Decimal = DEFAULT_VAT  # fraction, 0.22 = 22 %


@dataclass(frozen=True, slots=True)
class PowerVersion(Version):
    """Agreed (contracted) billing power per block, and the contribution basis."""

    blocks: tuple[Decimal, ...] = ()
    contribution_kw: Decimal | None = None


@dataclass(frozen=True, slots=True)
class TariffRecord:
    """One normalised price, the flat view of the versions above."""

    id: str
    supplier: str | None
    package: str | None
    category: str
    rate: Decimal
    unit: str
    currency: str
    vat_included: bool
    vat_rate: Decimal | None
    valid_from: date
    valid_to: date | None
    block: int | None
    season: str | None
    user_group: int | None
    source: str
    retrieved: str | None
    period: str | None = None

    def as_json(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "supplier": self.supplier,
            "package": self.package,
            "category": self.category,
            "rate": str(self.rate),
            "unit": self.unit,
            "currency": self.currency,
            "vat_included": self.vat_included,
            "vat_rate": str(self.vat_rate) if self.vat_rate is not None else None,
            "valid_from": self.valid_from.isoformat(),
            "valid_to": self.valid_to.isoformat() if self.valid_to else None,
            "block": self.block,
            "season": self.season,
            "user_group": self.user_group,
            "source": self.source,
            "retrieved": self.retrieved,
            "period": self.period,
        }


# ------------------------------------------------------------ serialisation


def supplier_to_json(v: SupplierVersion) -> dict[str, Any]:
    return {
        "valid_from": v.valid_from.isoformat(),
        "valid_to": v.valid_to.isoformat() if v.valid_to else None,
        "source": v.source,
        "supplier": v.supplier,
        "package": v.package,
        "kind": v.kind,
        "rates": {k: str(r) for k, r in v.rates.items()},
        "margin": str(v.margin) if v.margin is not None else None,
        "monthly_fee": str(v.monthly_fee) if v.monthly_fee is not None else None,
        "vat_included_at_source": v.vat_included_at_source,
        "retrieved": v.retrieved,
        "reference": v.reference,
    }


def supplier_from_json(raw: dict[str, Any]) -> SupplierVersion | None:
    valid_from = parse_date(raw.get("valid_from"))
    kind = raw.get("kind")
    if valid_from is None or kind not in SUPPLIER_KINDS:
        return None
    rates = {
        str(k): r
        for k, v in (raw.get("rates") or {}).items()
        if (r := dec(v)) is not None and k in ("et", "vt", "mt")
    }
    return SupplierVersion(
        valid_from=valid_from,
        valid_to=parse_date(raw.get("valid_to")),
        source=str(raw.get("source") or SOURCE_SELECTRA),
        supplier=str(raw.get("supplier") or ""),
        package=str(raw.get("package") or ""),
        kind=kind,
        rates=rates,
        margin=dec(raw.get("margin")),
        monthly_fee=dec(raw.get("monthly_fee")),
        vat_included_at_source=bool(raw.get("vat_included_at_source")),
        retrieved=raw.get("retrieved"),
        reference=raw.get("reference"),
    )
