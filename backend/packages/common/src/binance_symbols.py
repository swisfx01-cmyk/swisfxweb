"""Binance symbol registry — the ONE place platform symbols map to Binance.

This map used to exist in three places that drifted apart: the live
WebSocket feed carried five pairs, while the gateway's history fetcher and
the bar seeder carried eight. The result was BNBUSD / DOGEUSD / ADAUSD
having chart history but no live price — so no P&L, and no fill price for
an order. Anything that talks to Binance now imports from here, and adding
a coin is a one-line change in this file.

Binance's public REST + WebSocket endpoints used by this platform need no
API key and no account:

  • wss://stream.binance.com:9443  — combined trade streams (live ticks)
  • https://api.binance.com/api/v3/klines — historical candles, 1000/page

Both are rate-limited by IP, not by key. The backfill paginates with that
in mind (see `market-data/src/binance_backfill.py`).
"""
from __future__ import annotations

# Platform symbol → Binance spot pair. USD instruments are quoted against
# USDT: it is the deepest book on Binance and tracks USD closely enough for
# a CFD quote, and there is no USD spot pair for most of these coins.
#
# To add a coin: add the row here AND an `instruments` row in the database
# (symbol, digits, contract_size). Nothing else needs editing — decimals and
# spread fall back to sane defaults derived from price magnitude.
BINANCE_PAIRS: dict[str, str] = {
    "BTCUSD":  "BTCUSDT",
    "ETHUSD":  "ETHUSDT",
    "LTCUSD":  "LTCUSDT",
    "XRPUSD":  "XRPUSDT",
    "SOLUSD":  "SOLUSDT",
    "BNBUSD":  "BNBUSDT",
    "DOGEUSD": "DOGEUSDT",
    "ADAUSD":  "ADAUSDT",
}

# Reverse lookup, lowercased — the WebSocket payload's `s` field arrives as
# "BTCUSDT" and stream names are lowercase.
PAIR_TO_SYMBOL: dict[str, str] = {
    pair.lower(): sym for sym, pair in BINANCE_PAIRS.items()
}

# Platform timeframe slug → Binance kline interval. Identical strings today,
# but the indirection keeps a provider rename from leaking into call-sites.
TF_TO_INTERVAL: dict[str, str] = {
    "1m": "1m", "5m": "5m", "15m": "15m", "30m": "30m",
    "1h": "1h", "4h": "4h", "1d": "1d",
}

WS_BASE = "wss://stream.binance.com:9443/ws"
REST_KLINES = "https://api.binance.com/api/v3/klines"

# Binance caps a klines page at 1000 candles.
MAX_KLINES_PER_PAGE = 1000


def is_binance_symbol(symbol: str) -> bool:
    """True when this platform symbol is priced from Binance (i.e. crypto).

    Callers use it to decide 24/7 behaviour: crypto never has a weekend
    close, so weekend-gap filtering and market-closed messaging must skip it.
    """
    return (symbol or "").strip().upper() in BINANCE_PAIRS


def pair_for(symbol: str) -> str | None:
    return BINANCE_PAIRS.get((symbol or "").strip().upper())


def default_decimals(price: float) -> int:
    """Digits to round a quote to when the instrument table has no opinion.

    Magnitude-based so a newly added coin renders sensibly without a code
    change: sub-cent coins need five places, four-figure coins need two.
    """
    p = abs(float(price or 0))
    if p >= 1000: return 2
    if p >= 100:  return 2
    if p >= 1:    return 4
    if p >= 0.01: return 5
    return 8


def default_spread(price: float) -> tuple[float, float]:
    """(min, max) absolute spread when the instrument has no configured range.

    Expressed as a fraction of price (~1.5-4 bp) so it stays proportionate
    across a $100k BTC and a $0.20 DOGE. The admin spread engine overrides
    this downstream — it only has to be sane, not final.
    """
    p = abs(float(price or 0))
    return (p * 0.00015, p * 0.0004)
