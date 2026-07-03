"""
Real-time Options Flow Endpoint
Fetches live options chains from Yahoo Finance via yfinance.
Identifies unusual volume contracts as "institutional flow".
"""
import asyncio
from fastapi import APIRouter, Query
import yfinance as yf
from datetime import datetime
from typing import Optional
from app.core.cache import get_cached, set_cached

router = APIRouter(prefix="/options", tags=["Options"])

# High-liquidity tickers to scan by default
DEFAULT_TICKERS = ["SPY", "QQQ", "AAPL", "TSLA", "NVDA", "AMD", "MSFT", "META"]


def _fetch_options_flow(tickers: list[str], min_volume: int = 500) -> list[dict]:
    """
    Fetch unusual options activity for given tickers.
    Flags contracts where volume > open_interest * 0.5 and volume > min_volume.
    """
    results = []

    for ticker_sym in tickers:
        try:
            ticker = yf.Ticker(ticker_sym)
            expirations = ticker.options
            if not expirations:
                continue

            # Only look at the next 2 nearest expirations for speed
            for exp in expirations[:2]:
                chain = ticker.option_chain(exp)

                for opt_type, df in [("CALL", chain.calls), ("PUT", chain.puts)]:
                    if df is None or df.empty:
                        continue

                    # Filter for unusual volume
                    df = df.dropna(subset=["volume", "openInterest", "lastPrice", "strike"])
                    unusual = df[
                        (df["volume"] >= min_volume) &
                        (df["openInterest"] > 0) &
                        (df["volume"] / df["openInterest"] >= 0.5)
                    ]

                    for _, row in unusual.iterrows():
                        volume = int(row.get("volume", 0))
                        premium = round(float(row["lastPrice"]) * volume * 100, 2)

                        # Classify order type
                        if volume > int(row.get("openInterest", 1)) * 2:
                            order_type = "SWEEP"
                        elif volume > 2000:
                            order_type = "BLOCK"
                        else:
                            order_type = "UNUSUAL"

                        results.append({
                            "time": datetime.utcnow().strftime("%H:%M:%S"),
                            "ticker": ticker_sym,
                            "type": order_type,
                            "opt_type": opt_type,
                            "strike": f"${row['strike']:.0f}",
                            "exp": exp,
                            "premium": _format_premium(premium),
                            "volume": volume,
                            "open_interest": int(row.get("openInterest", 0)),
                            "sentiment": "bull" if opt_type == "CALL" else "bear",
                            "iv": round(float(row.get("impliedVolatility", 0)) * 100, 1),
                        })

        except Exception as e:
            # Skip tickers that fail (e.g. market closed, no options)
            print(f"Options fetch failed for {ticker_sym}: {e}")
            continue

    # Sort by volume descending (most active first)
    results.sort(key=lambda x: x["volume"], reverse=True)
    return results[:50]  # Return top 50 most unusual


def _format_premium(value: float) -> str:
    if value >= 1_000_000:
        return f"${value/1_000_000:.1f}M"
    elif value >= 1_000:
        return f"${value/1_000:.0f}K"
    return f"${value:.0f}"


@router.get("/flow")
async def get_options_flow(
    tickers: Optional[str] = Query(None, description="Comma-separated tickers, e.g. AAPL,TSLA"),
    min_volume: int = Query(500, description="Minimum contract volume to include"),
):
    """
    Returns unusual options activity (high volume vs open interest).
    Flags sweeps, blocks, and unusual flow.
    Cached for 3 minutes — options chains are expensive to scrape.
    """
    ticker_list = [t.strip().upper() for t in tickers.split(",")] if tickers else DEFAULT_TICKERS
    cache_key = f"options_flow_{','.join(ticker_list)}_{min_volume}"

    cached = get_cached(cache_key, ttl=180)
    if cached is not None:
        return {**cached, "cached": True}

    flow = await asyncio.to_thread(_fetch_options_flow, ticker_list, min_volume)

    result = {
        "status": "ok",
        "source": "Yahoo Finance (yfinance)",
        "tickers_scanned": ticker_list,
        "timestamp": datetime.utcnow().isoformat(),
        "count": len(flow),
        "data": flow,
    }
    set_cached(cache_key, result)
    return {**result, "cached": False}
