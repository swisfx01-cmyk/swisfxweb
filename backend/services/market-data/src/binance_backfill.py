"""Deep, gap-free candle history from Binance into `ohlc_bars`.

The chart reads the durable store, never the provider, so the store has to
BE complete. Three jobs, in order of cost:

  1. `backfill_symbol` — page `/api/v3/klines` backwards until the target
     depth is reached or Binance runs out of history.
  2. `fill_gaps` — walk the stored grid for holes (a feed outage, a restart,
     a redeploy) and refetch only those ranges.
  3. `top_up` — pull the most recent candles so the stored tail meets the
     live aggregator's in-progress bar with no step between them.

Why holes appear at all: the live aggregator only writes candles it saw
form. Anything that happened while market-data was down was never seen, and
nothing else would ever go back for it. That is the "candle break" this
module exists to remove.

Binance's klines endpoint is keyless and IP-rate-limited (weight 2 per call
against a 6000/min budget). One page is 1000 candles, so a year of 1h bars
is nine calls. `_PAGE_PAUSE` keeps a full rebuild far inside that budget.
"""
from __future__ import annotations

import asyncio
import logging
import time

import httpx

from sqlalchemy import text

from packages.common.src.database import AsyncSessionLocal
from packages.common.src.bars_store import (
    TF_SECONDS, ensure_bars_table, grid_snap, read_bars, upsert_bars,
)
from packages.common.src.binance_symbols import (
    BINANCE_PAIRS, MAX_KLINES_PER_PAGE, REST_KLINES, TF_TO_INTERVAL,
)

logger = logging.getLogger("market-data.backfill")

# How much history to hold per timeframe. Chosen so each timeframe covers a
# comparable *span* rather than a comparable bar count: 3000 one-minute bars
# is about two days, 1500 daily bars is about four years.
TARGET_BARS: dict[str, int] = {
    "1m": 3000, "5m": 3000, "15m": 2500, "30m": 2500,
    "1h": 2500, "4h": 2000, "1d": 1500,
}

_PAGE_PAUSE = 0.25      # seconds between pages — stays well inside the IP budget
_HTTP_TIMEOUT = 20.0


def _parse_klines(raw: list) -> list[dict]:
    """Binance kline row to our bar dict.

    Row layout is [openTime(ms), open, high, low, close, volume, closeTime, ...].
    `openTime` is the bar's start, which is exactly the grid slot `ohlc_bars`
    keys on, so on-grid data needs no re-alignment. `grid_snap` still runs
    downstream as the guard.
    """
    out: list[dict] = []
    for k in raw:
        try:
            out.append({
                "time": int(k[0]) // 1000,
                "open": float(k[1]), "high": float(k[2]),
                "low": float(k[3]), "close": float(k[4]),
                "volume": float(k[5]),
            })
        except (IndexError, TypeError, ValueError):
            continue
    return out


async def _fetch_page(
    client: httpx.AsyncClient, pair: str, interval: str,
    end_ms: int | None = None, start_ms: int | None = None,
    limit: int = MAX_KLINES_PER_PAGE,
) -> list[dict]:
    params: dict = {"symbol": pair, "interval": interval, "limit": limit}
    if end_ms is not None:
        params["endTime"] = int(end_ms)
    if start_ms is not None:
        params["startTime"] = int(start_ms)
    try:
        resp = await client.get(REST_KLINES, params=params)
    except Exception as exc:
        logger.warning("binance klines %s %s request failed: %s", pair, interval, exc)
        return []
    if resp.status_code in (429, 418):
        # Rate limited or temporarily banned. Back off hard. The next
        # scheduled pass resumes correctly because the STORE is the record of
        # what is still missing — nothing is tracked in memory.
        logger.warning("binance rate-limited (HTTP %s) — backing off", resp.status_code)
        await asyncio.sleep(30)
        return []
    if resp.status_code != 200:
        logger.warning("binance klines %s %s HTTP %s", pair, interval, resp.status_code)
        return []
    try:
        return _parse_klines(resp.json())
    except Exception as exc:
        logger.warning("binance klines %s %s parse failed: %s", pair, interval, exc)
        return []


async def _store(symbol: str, tf: str, bars: list[dict]) -> int:
    if not bars:
        return 0
    snapped = grid_snap(bars, TF_SECONDS[tf])
    async with AsyncSessionLocal() as session:
        n = await upsert_bars(session, symbol, tf, snapped)
        await session.commit()
    return n


async def backfill_symbol(
    client: httpx.AsyncClient, symbol: str, tf: str, target: int | None = None,
) -> int:
    """Page backwards from the oldest bar held until `target` depth is met.

    Returns bars written. Stops early on a short page: that means the
    listing's own history ran out, not that the fetch failed.
    """
    pair = BINANCE_PAIRS.get(symbol)
    interval = TF_TO_INTERVAL.get(tf)
    if not pair or not interval:
        return 0
    want = target or TARGET_BARS.get(tf, 1500)

    async with AsyncSessionLocal() as session:
        have = await read_bars(session, symbol, tf, limit=want + 10)
    if len(have) >= want:
        return 0

    # Walk backwards from whatever is already held; on an empty store start
    # at "now" and let Binance hand back the most recent page first.
    cursor_ms = (have[0]["time"] * 1000 - 1) if have else None
    written = 0
    while len(have) + written < want:
        page = await _fetch_page(client, pair, interval, end_ms=cursor_ms)
        if not page:
            break
        written += await _store(symbol, tf, page)
        oldest = min(b["time"] for b in page)
        cursor_ms = oldest * 1000 - 1
        if len(page) < MAX_KLINES_PER_PAGE:
            break                      # provider history exhausted
        await asyncio.sleep(_PAGE_PAUSE)
    if written:
        logger.info("backfill %s %s: +%d bars (target %d)", symbol, tf, written, want)
    return written


def find_missing_slots(bars: list[dict], tf_s: int) -> list[int]:
    """Grid slots absent between the oldest and newest stored bar.

    Only the INTERIOR is checked: a series that simply starts late is short,
    not holed, and extending it is `backfill_symbol`'s job. Crypto trades
    24/7, so on a Binance symbol every interior slot must exist — there is no
    session break that could explain one away, which is what makes this exact
    rather than heuristic.
    """
    if len(bars) < 2:
        return []
    have = {int(b["time"]) for b in bars}
    first, last = int(bars[0]["time"]), int(bars[-1]["time"])
    return [t for t in range(first, last + tf_s, tf_s) if t not in have]


def group_slots(slots: list[int], tf_s: int) -> list[tuple[int, int]]:
    """Collapse consecutive slots into (start, end) ranges, inclusive.

    One outage becomes one request instead of one request per candle — a
    six-hour 1m hole is 360 slots but a single fetch.
    """
    if not slots:
        return []
    ranges: list[tuple[int, int]] = []
    start = prev = slots[0]
    for t in slots[1:]:
        if t == prev + tf_s:
            prev = t
            continue
        ranges.append((start, prev))
        start = prev = t
    ranges.append((start, prev))
    return ranges


async def fill_gaps(client: httpx.AsyncClient, symbol: str, tf: str) -> int:
    """Find holes in the stored grid and refetch exactly those ranges.

    A hole is any missing slot between the oldest and newest bar held.
    Crypto trades 24/7, so on a Binance symbol EVERY interior slot should
    exist — there is no session break to explain one away. That makes the
    check exact and, unlike the forex path, free of weekend false positives.
    """
    pair = BINANCE_PAIRS.get(symbol)
    interval = TF_TO_INTERVAL.get(tf)
    if not pair or not interval:
        return 0
    tf_s = TF_SECONDS[tf]

    async with AsyncSessionLocal() as session:
        bars = await read_bars(session, symbol, tf, limit=TARGET_BARS.get(tf, 1500) + 50)
    if len(bars) < 2:
        return 0

    missing = find_missing_slots(bars, tf_s)
    if not missing:
        return 0
    ranges = group_slots(missing, tf_s)

    logger.info(
        "gap heal %s %s: %d missing slot(s) in %d range(s)",
        symbol, tf, len(missing), len(ranges),
    )
    written = 0
    for lo, hi in ranges:
        span = (hi - lo) // tf_s + 1
        page = await _fetch_page(
            client, pair, interval,
            start_ms=lo * 1000, end_ms=(hi + tf_s) * 1000 - 1,
            limit=min(MAX_KLINES_PER_PAGE, span + 2),
        )
        written += await _store(symbol, tf, page)
        await asyncio.sleep(_PAGE_PAUSE)
    return written


async def reconcile_provider_bars(
    client: httpx.AsyncClient, symbol: str, tf: str, max_ranges: int = 12,
) -> int:
    """Replace aggregator-written candles with Binance's official OHLC.

    Two writers share `ohlc_bars`. The live aggregator builds candles from the
    ticks it happens to see, so a sparse or interrupted window yields a bar
    whose open does not connect to the previous close — measured on
    production: 22 of 249 consecutive 5m bars jumping >5bp, worst 119bp
    (~$920 on BTC). Those discontinuities ARE the "candle breakouts" on the
    chart; the series has no missing timestamps at all.

    `volume = 0` is the aggregator's signature. It does not track traded
    volume, while every Binance kline for these eight pairs carries real
    volume — they are the most liquid books on the exchange and a 24/7
    market has no empty candle. So a closed bar with zero volume is one the
    provider never confirmed, and it gets refetched and overwritten.

    This is self-limiting: once a slot holds provider data its volume is
    non-zero and it is never selected again. The in-progress candle is left
    alone — it legitimately has no provider bar yet, and it is what keeps the
    chart moving between passes.
    """
    pair = BINANCE_PAIRS.get(symbol)
    interval = TF_TO_INTERVAL.get(tf)
    if not pair or not interval:
        return 0
    tf_s = TF_SECONDS[tf]
    # Only CLOSED slots: the current one has no provider candle yet.
    current_slot = (int(time.time()) // tf_s) * tf_s

    async with AsyncSessionLocal() as session:
        rows = (await session.execute(text(
            "SELECT ts FROM ohlc_bars "
            "WHERE symbol = :s AND tf = :tf AND volume = 0 AND ts < :cur "
            "ORDER BY ts"
        ), {"s": symbol.upper(), "tf": tf, "cur": current_slot})).all()
    suspect = [int(r[0]) for r in rows]
    if not suspect:
        return 0

    ranges = group_slots(suspect, tf_s)
    logger.info(
        "reconcile %s %s: %d unconfirmed bar(s) in %d range(s) — refetching from provider",
        symbol, tf, len(suspect), len(ranges),
    )
    written = 0
    # Cap the work per pass so one very stale series cannot monopolise the
    # rate budget; the remainder is picked up next hour.
    for lo, hi in ranges[:max_ranges]:
        span = (hi - lo) // tf_s + 1
        page = await _fetch_page(
            client, pair, interval,
            start_ms=lo * 1000, end_ms=(hi + tf_s) * 1000 - 1,
            limit=min(MAX_KLINES_PER_PAGE, span + 2),
        )
        written += await _store(symbol, tf, page)
        await asyncio.sleep(_PAGE_PAUSE)
    return written


async def top_up(client: httpx.AsyncClient, symbol: str, tf: str) -> int:
    """Pull the newest closed candles so stored history meets the live bar.

    Without this the stored tail ends wherever the last restart left it and
    the chart shows a step between the last stored candle and the forming
    one the aggregator publishes.
    """
    pair = BINANCE_PAIRS.get(symbol)
    interval = TF_TO_INTERVAL.get(tf)
    if not pair or not interval:
        return 0
    page = await _fetch_page(client, pair, interval, limit=MAX_KLINES_PER_PAGE)
    return await _store(symbol, tf, page)


async def run_once(
    symbols: list[str] | None = None, timeframes: list[str] | None = None,
    deep: bool = True,
) -> int:
    """One pass over every pair/timeframe.

    `deep=True` (hourly) does the lot: extend history to the target depth,
    scan the whole stored grid for holes, reconcile unconfirmed bars, top up
    the tail.

    `deep=False` (every few minutes) runs only the two cheap steps that keep
    the VISIBLE part of the chart honest — reconcile and top up. At steady
    state that is one request per series and no full-grid read, which is what
    lets it run often enough that an aggregator-written bar is replaced by
    provider truth within minutes instead of within the hour.
    """
    syms = symbols or list(BINANCE_PAIRS)
    tfs = timeframes or list(TARGET_BARS)
    started = time.monotonic()
    total = 0
    async with AsyncSessionLocal() as session:
        await ensure_bars_table(session)
    async with httpx.AsyncClient(timeout=_HTTP_TIMEOUT) as client:
        for sym in syms:
            for tf in tfs:
                try:
                    if deep:
                        total += await backfill_symbol(client, sym, tf)
                        total += await fill_gaps(client, sym, tf)
                    total += await reconcile_provider_bars(client, sym, tf)
                    total += await top_up(client, sym, tf)
                except asyncio.CancelledError:
                    raise
                except Exception as exc:
                    logger.warning("backfill pass failed for %s %s: %s", sym, tf, exc)
    logger.info(
        "binance %s pass done: %d bars written across %d symbol(s) x %d tf in %.1fs",
        "deep" if deep else "refresh", total, len(syms), len(tfs),
        time.monotonic() - started,
    )
    return total
