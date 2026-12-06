"""Common provider interface.

A provider declares what it can do; it is never forced to implement a
capability its underlying source does not offer. Every provider returns the
shared versioned model of :mod:`..models` (prices excluding VAT).
"""

from __future__ import annotations

from typing import Protocol

# Capabilities.
SUPPLIER_DISCOVERY = "supplier_discovery"
PACKAGE_DISCOVERY = "package_discovery"
SUPPLIER_TARIFF = "supplier_tariff"
NETWORK_TARIFF = "network_tariff"
HISTORICAL_TARIFF = "historical_tariff"
FIXED_CHARGES = "fixed_charges"
DYNAMIC_PRICES = "dynamic_prices"
CONTRIBUTIONS = "contributions"


class TariffProvider(Protocol):
    """What every provider exposes."""

    id: str
    capabilities: frozenset[str]

    def supports(self, capability: str) -> bool: ...
