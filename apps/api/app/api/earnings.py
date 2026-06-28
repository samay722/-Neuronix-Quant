"""
AI Earnings Calendar Endpoint
Uses yfinance to fetch upcoming earnings and AI to estimate expected move + beat/miss probability.
"""
import asyncio
from fastapi import APIRouter, Query
from datetime import datetime, timedelta
import yfinance as yf
from app.core.groq_client import client
from app.core.config import settings
import json
from app.core.cache import get_cached, set_cached

router = APIRouter(prefix="/earnings", tags=["Earnings Calendar"])

# Major tickers to track for earnings
EARNINGS_WATCHLIST = [
    "AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "META", "TSLA",
    "JPM", "BAC", "GS", "V", "MA", "JNJ", "UNH", "XOM", "LLY",
    "AMD", "NFLX", "CRM", "ORCL", "INTC", "QCOM", "ADBE", "AVGO",
]


def _fetch_earnings_data(tickers: list[str]) -> list[dict]:
    results = []
    for sym in tickers:
        try:
            ticker = yf.Ticker(sym)
            cal = ticker.calendar
            info = ticker.fast_info

            # Get earnings date
            earnings_date = None
            if cal is not None and not cal.empty:
                # Calendar is a DataFrame with dates as columns
                cols = cal.columns.tolist()
                if cols:
                    earnings_date = str(cols[0].date()) if hasattr(cols[0], 'date') else str(cols[0])

            if not earnings_date:
                continue

            price = getattr(info, "last_price", None)
            prev_close = getattr(info, "previous_close", None)
            change_pct = None
            if price and prev_close and prev_close > 0:
                change_pct = round((price - prev_close) / prev_close * 100, 2)

            # Get EPS data
            try:
                eps_fwd = ticker.info.get("forwardEps")
                eps_ttm = ticker.info.get("trailingEps")
                market_cap = ticker.info.get("marketCap")
                sector = ticker.info.get("sector", "Unknown")
                name = ticker.info.get("shortName", sym)
            except Exception:
                eps_fwd = None
                eps_ttm = None
                market_cap = None
                sector = "Unknown"
                name = sym

            results.append({
                "symbol": sym,
                "name": name,
                "earnings_date": earnings_date,
                "price": round(price, 2) if price else None,
                "change_pct": change_pct,
                "eps_forward": eps_fwd,
                "eps_ttm": eps_ttm,
                "sector": sector,
                "market_cap": market_cap,
            })
        except Exception:
            continue

    # Sort by earnings date
    results.sort(key=lambda x: x["earnings_date"])
    return results[:15]


def _get_ai_predictions(earnings: list[dict]) -> list[dict]:
    """Adds AI expected move and beat/miss probability to each earnings entry."""
    enriched = []
    for e in earnings:
        try:
            prompt = f"""For {e['symbol']} ({e.get('name', e['symbol'])}) reporting earnings on {e['earnings_date']}:
- Current price: ${e.get('price', 'N/A')}
- Forward EPS: {e.get('eps_forward', 'N/A')}
- Sector: {e.get('sector', 'N/A')}

Provide a JSON response ONLY (no markdown):
{{
  "expected_move_pct": <number like 5.2>,
  "beat_probability": <number 0-100>,
  "miss_probability": <number 0-100>,
  "sentiment": "Bullish" or "Neutral" or "Bearish",
  "key_metric": "one thing to watch like 'Cloud Revenue Growth'"
}}"""

            response = client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=150,
                temperature=0.5,
            )
            ai_raw = response.choices[0].message.content.strip()
            ai_data = json.loads(ai_raw)
        except Exception:
            ai_data = {
                "expected_move_pct": 5.0,
                "beat_probability": 60,
                "miss_probability": 40,
                "sentiment": "Neutral",
                "key_metric": "EPS vs Consensus",
            }

        enriched.append({**e, "ai": ai_data})

    return enriched


@router.get("/calendar")
async def get_earnings_calendar(
    tickers: str = Query(None, description="Comma-separated ticker list")
):
    """Returns upcoming earnings with AI-generated expected move and beat/miss probabilities.
    Cached for 30 minutes to prevent repeated Groq + yfinance calls.
    """
    cache_key = f"earnings_{tickers or 'default'}"
    cached = get_cached(cache_key, ttl=1800)
    if cached is not None:
        return {**cached, "cached": True}

    ticker_list = [t.strip().upper() for t in tickers.split(",")] if tickers else EARNINGS_WATCHLIST
    raw_earnings = await asyncio.to_thread(_fetch_earnings_data, ticker_list)
    enriched = await asyncio.to_thread(_get_ai_predictions, raw_earnings)

    result = {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat(),
        "count": len(enriched),
        "data": enriched,
    }
    set_cached(cache_key, result)
    return {**result, "cached": False}
