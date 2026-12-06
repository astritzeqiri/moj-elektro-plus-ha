"""Slovenian network time blocks, seasons, work-free days and supplier VT/MT.

Network time blocks (časovni bloki 1-5) come from the Agency for Energy's
methodology act (Akt o metodologiji za obračunavanje omrežnine). The hour
tables below were transcribed from the official tables published at
https://www.uro.si/prenova-omrežnine/časovni-bloki (pages "Leto 2026 in prej"
and "Leto 2027"):

* High season (višja sezona): November, December, January, February.
* Low season (nižja sezona): March to October.
* A work-free day (dela prost dan) is a Saturday, a Sunday or a public holiday
  that is a work-free day under the Slovenian holidays act.

Rules are versioned by date so a future regulatory change never alters how
past measurements are classified. Before 1 October 2024 there were no network
time blocks; intervals before then have no block.

Supplier VT/MT (higher/lower daily tariff) is a different schedule from the
network blocks and must not be confused with them.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta
from functools import lru_cache

from ..const import INTERVAL_SECONDS
from ..timeutil import LJUBLJANA, from_epoch

HIGH = "high"
LOW = "low"
WORKING = "working"
WORK_FREE = "work_free"

BLOCKS = (1, 2, 3, 4, 5)


def _hours(*parts: tuple[int, int]) -> tuple[int, ...]:
    """Expand (block, hours) runs into a 24-hour table."""
    table: list[int] = []
    for block, count in parts:
        table += [block] * count
    if len(table) != 24:  # pragma: no cover - guarded by tests
        raise ValueError("a block table must cover 24 hours")
    return tuple(table)


@dataclass(frozen=True, slots=True)
class BlockScheme:
    """The hour → block table valid for a date range."""

    id: str
    valid_from: date
    valid_to: date | None
    # (season, day type) → 24 entries, one per local clock hour.
    tables: dict[tuple[str, str], tuple[int, ...]]
    source: str

    def blocks_in_season(self, season: str) -> frozenset[int]:
        return frozenset(
            block for (s, _), table in self.tables.items() if s == season for block in table
        )


# 1 October 2024 to 31 December 2026 ("Leto 2026 in prej").
_SCHEME_2024 = BlockScheme(
    id="uro-2024-10",
    valid_from=date(2024, 10, 1),
    valid_to=date(2026, 12, 31),
    tables={
        (HIGH, WORKING): _hours((3, 6), (2, 1), (1, 7), (2, 2), (1, 4), (2, 2), (3, 2)),
        (HIGH, WORK_FREE): _hours((4, 6), (3, 1), (2, 7), (3, 2), (2, 4), (3, 2), (4, 2)),
        (LOW, WORKING): _hours((4, 6), (3, 1), (2, 7), (3, 2), (2, 4), (3, 2), (4, 2)),
        (LOW, WORK_FREE): _hours((5, 6), (4, 1), (3, 7), (4, 2), (3, 4), (4, 2), (5, 2)),
    },
    source="https://www.uro.si/prenova-omrežnine/časovni-bloki/2026",
)

# From 1 January 2027 ("Leto 2027").
_SCHEME_2027 = BlockScheme(
    id="uro-2027-01",
    valid_from=date(2027, 1, 1),
    valid_to=None,
    tables={
        (HIGH, WORKING): _hours((3, 6), (1, 6), (2, 5), (1, 3), (2, 2), (3, 2)),
        (HIGH, WORK_FREE): _hours((4, 6), (3, 6), (4, 5), (3, 5), (4, 2)),
        (LOW, WORKING): _hours((5, 6), (3, 6), (4, 5), (3, 5), (5, 2)),
        (LOW, WORK_FREE): _hours((5, 6), (4, 6), (5, 5), (4, 5), (5, 2)),
    },
    source="https://www.uro.si/prenova-omrežnine/časovni-bloki/2027",
)

SCHEMES: tuple[BlockScheme, ...] = (_SCHEME_2024, _SCHEME_2027)

# Work-free public holidays (Zakon o praznikih in dela prostih dnevih v RS),
# as in force since 2017, when 2 January became work-free again.
_FIXED_HOLIDAYS = (
    (1, 1),
    (1, 2),
    (2, 8),
    (4, 27),
    (5, 1),
    (5, 2),
    (6, 25),
    (8, 15),
    (10, 31),
    (11, 1),
    (12, 25),
    (12, 26),
)


def easter_sunday(year: int) -> date:
    """Gregorian Easter Sunday (anonymous Gregorian algorithm)."""
    a = year % 19
    b, c = divmod(year, 100)
    d, e = divmod(b, 4)
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = divmod(c, 4)
    ell = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * ell) // 451
    month, day = divmod(h + ell - 7 * m + 114, 31)
    return date(year, month, day + 1)


@lru_cache(maxsize=64)
def holidays(year: int) -> frozenset[date]:
    """Return the work-free public holidays of a year."""
    easter = easter_sunday(year)
    days = {date(year, m, d) for m, d in _FIXED_HOLIDAYS}
    days |= {easter, easter + timedelta(days=1), easter + timedelta(days=49)}
    return frozenset(days)


def is_work_free(day: date) -> bool:
    """Saturday, Sunday or a work-free public holiday."""
    return day.weekday() >= 5 or day in holidays(day.year)


def season(day: date) -> str:
    return HIGH if day.month in (11, 12, 1, 2) else LOW


def day_type(day: date) -> str:
    return WORK_FREE if is_work_free(day) else WORKING


def scheme_for(day: date) -> BlockScheme | None:
    for scheme in SCHEMES:
        if scheme.valid_from <= day and (scheme.valid_to is None or day <= scheme.valid_to):
            return scheme
    return None


def block_at(day: date, hour: int) -> int | None:
    """Network block of a local clock hour on a Ljubljana day, or None."""
    scheme = scheme_for(day)
    if scheme is None:
        return None
    return scheme.tables[(season(day), day_type(day))][hour]


def local_start(end_epoch: int) -> tuple[date, int]:
    """Return (Ljubljana date, local hour) at which an interval starts."""
    start = from_epoch(end_epoch - INTERVAL_SECONDS).astimezone(LJUBLJANA)
    return start.date(), start.hour


def interval_block(end_epoch: int) -> int | None:
    """Network block of the 15-minute interval ending at ``end_epoch``."""
    day, hour = local_start(end_epoch)
    return block_at(day, hour)


def blocks_in_month(month_first: date) -> frozenset[int]:
    """Blocks that occur in a month; network power is charged for these only."""
    scheme = scheme_for(month_first)
    if scheme is None:
        return frozenset()
    return scheme.blocks_in_season(season(month_first))


# Supplier daily tariffs: VT on working days 6:00-22:00, MT otherwise
# (22:00-6:00, Saturdays, Sundays and work-free holidays).
VT = "vt"
MT = "mt"
ET = "et"


def supplier_period(day: date, hour: int) -> str:
    if is_work_free(day) or hour < 6 or hour >= 22:
        return MT
    return VT
