"""Gap detection for the Binance candle backfill.

These two functions decide whether the chart has a hole in it, so they are
worth pinning: `find_missing_slots` is what notices a "candle break", and
`group_slots` is what turns a 360-candle outage into one request instead of
360. Everything else in that module is I/O.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "services" / "market-data"))

from src.binance_backfill import find_missing_slots, group_slots  # noqa: E402

M = 60  # 1m


def _bars(*times):
    return [{"time": t, "open": 1, "high": 1, "low": 1, "close": 1} for t in times]


def test_contiguous_series_has_no_gaps():
    assert find_missing_slots(_bars(0, 60, 120, 180), M) == []


def test_single_hole_is_found():
    assert find_missing_slots(_bars(0, 60, 180), M) == [120]


def test_multi_slot_outage_is_found():
    # Three consecutive minutes missing — a short feed outage.
    assert find_missing_slots(_bars(0, 60, 300), M) == [120, 180, 240]


def test_a_short_series_is_not_a_holed_one():
    # Only the interior is checked. A series that starts late needs
    # backfill_symbol to extend it, not gap-filling — reporting the whole
    # pre-history as "missing" would refetch everything on every pass.
    assert find_missing_slots(_bars(600, 660), M) == []
    assert find_missing_slots(_bars(600), M) == []
    assert find_missing_slots([], M) == []


def test_grouping_collapses_runs_into_ranges():
    assert group_slots([120, 180, 240], M) == [(120, 240)]


def test_grouping_keeps_separate_outages_apart():
    assert group_slots([120, 300, 360], M) == [(120, 120), (300, 360)]


def test_grouping_of_nothing_is_nothing():
    assert group_slots([], M) == []


def test_daily_timeframe_uses_its_own_step():
    day = 86400
    bars = _bars(0, day, 3 * day)
    assert find_missing_slots(bars, day) == [2 * day]
    assert group_slots([2 * day], day) == [(2 * day, 2 * day)]


def demo():
    """Round-trip the pair the way fill_gaps does: detect, then group."""
    bars = _bars(0, 60, 300, 360, 600)
    missing = find_missing_slots(bars, M)
    assert missing == [120, 180, 240, 420, 480, 540], missing
    assert group_slots(missing, M) == [(120, 240), (420, 540)]
    print("ok: 6 missing slots collapsed into 2 fetch ranges")


if __name__ == "__main__":
    demo()
