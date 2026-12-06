"""Official network tariffs from a versioned local dataset.

The Agency for Energy (URO, Agencija za energijo) publishes the network
tariff rates as PDF tables. Its "tarifni semafor" API documentation
(https://www.uro.si/o/api/tarifnisemafor/v1/api-docs) did not provide a
machine-readable specification when this was written, so the rates are
transcribed into ``data/network_tariffs.json``, one entry per official
publication, each with its validity period and source URL. Periods outside the
dataset have no network tariff: costs for them are reported as missing, never
priced with another period's rates.
"""

from __future__ import annotations

from datetime import date
import json
from pathlib import Path
from typing import Any

from ..models import SOURCE_URO, NetworkVersion, dec, parse_date
from .base import HISTORICAL_TARIFF, NETWORK_TARIFF

DATA_FILE = Path(__file__).parent.parent / "data" / "network_tariffs.json"

# Read once at import; integration modules are imported in an executor thread.
_DATASET: dict[str, Any] = json.loads(DATA_FILE.read_text(encoding="utf-8"))

USER_GROUPS = (0, 1, 2, 3, 4)


def _month(value: str) -> date:
    year, month = value.split("-")
    return date(int(year), int(month), 1)


def dataset_periods() -> list[dict[str, Any]]:
    return list(_DATASET["periods"])


class UroDatasetProvider:
    """Network energy and power rates for one user group."""

    id = SOURCE_URO
    capabilities = frozenset({NETWORK_TARIFF, HISTORICAL_TARIFF})

    def supports(self, capability: str) -> bool:
        return capability in self.capabilities

    def network(self, user_group: int) -> list[NetworkVersion]:
        out = []
        for period in _DATASET["periods"]:
            group = period["groups"].get(str(user_group))
            if group is None:
                continue
            reductions = tuple(
                (_month(r["from"]), _month(r["to"]), int(r["block"]), dec(r["rate"]))
                for r in group.get("reductions", [])
            )
            out.append(
                NetworkVersion(
                    valid_from=parse_date(period["valid_from"]),
                    valid_to=parse_date(period["valid_to"]),
                    source=SOURCE_URO,
                    user_group=user_group,
                    energy=tuple(dec(v) for v in group["energy"]),
                    power=tuple(dec(v) for v in group["power"]),
                    reductions=reductions,
                    reference=period.get("source"),
                )
            )
        return out

    def covered_until(self) -> date:
        return max(parse_date(p["valid_to"]) for p in _DATASET["periods"])

    def covered_from(self) -> date:
        return min(parse_date(p["valid_from"]) for p in _DATASET["periods"])
