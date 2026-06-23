"""
Macro Economic Indicators Endpoint
Fetches real macro data: VIX, Dollar Index, Bond Yields, Gold, Oil, and AI portfolio impact.
"""
import asyncio
from fastapi import APIRouter
from datetime import datetime
import yfinance as yf
from app.core.groq_client import client
from app.core.config import settings
from app.core.cache import get_cached, set_cached

router = APIRouter(prefix="/macro", tags=["Macro Dashboard"])

MACRO_INDICATORS = {
    "VIX (Fear Index)": {"symbol": "^VIX", "unit": "pts", "desc": "Market volatility gauge"},
    "Dollar Index": {"symbol": "DX=F", "unit": "pts", "desc": "USD strength vs major currencies"},
    "10Y Treasury Yield": {"symbol": "^TNX", "unit": "%", "desc": "US 10-year bond yield"},
    "2Y Treasury Yield": {"symbol": "^IRX", "unit": "%", "desc": "US 2-year bond yield"},
    "Gold Futures": {"symbol": "GC=F", "unit": "$", "desc": "Safe haven demand indicator"},
    "Crude Oil WTI": {"symbol": "CL=F", "unit": "$", "desc": "Energy and inflation proxy"},
    "S&P 500": {"symbol": "^GSPC", "unit": "pts", "desc": "Broad US equity market"},
}


def _fetch_macro() -> list[dict]:
    results = []
    for name, info in MACRO_INDICATORS.items():
        try:
            ticker = yf.Ticker(info["symbol"])
            fast = ticker.fast_info
            price = getattr(fast, "last_price", None)
            prev = getattr(fast, "previous_close", None)

            change_pct = None
            if price and prev and prev > 0:
                change_pct = round((price - prev) / prev * 100, 3)

            results.append({
                "name": name,
                "symbol": info["symbol"],
                "value": round(price, 3) if price else None,
                "change_pct": change_pct,
                "unit": info["unit"],
                "desc": info["desc"],
                "trend": "up" if (change_pct or 0) > 0 else "down",
            })
        except Exception:
            results.append({
                "name": name,
                "symbol": info["symbol"],
                "value": None,
                "change_pct": None,
                "unit": info["unit"],
                "desc": info["desc"],
                "trend": "flat",
            })
    return results


def _get_ai_impact(macro_data: list[dict]) -> str:
    try:
        lines = [
            f"- {m['name']}: {m['value']} {m['unit']} ({'+' if (m['change_pct'] or 0) > 0 else ''}{m['change_pct']}%)"
            for m in macro_data if m["value"]
        ]
        prompt = f"""Current macroeconomic snapshot:
{chr(10).join(lines)}

In 2-3 sentences, explain what these macro conditions mean for a diversified equity portfolio. 
Be specific: mention which sectors benefit, which are at risk, and one actionable suggestion.
Keep it professional and concise."""

        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=200,
            temperature=0.3,
        )
        return response.choices[0].message.content.strip()
    except Exception:
        return "AI portfolio impact analysis temporarily unavailable."


@router.get("/indicators")
async def get_macro_indicators():
    """Returns real macro economic indicators and AI portfolio impact analysis.
    Cached for 15 minutes — macro data doesn't change second-to-second.
    """
    cached = get_cached("macro_indicators", ttl=900)
    if cached is not None:
        return {**cached, "cached": True}

    macro_data = await asyncio.to_thread(_fetch_macro)
    ai_impact = await asyncio.to_thread(_get_ai_impact, macro_data)

    result = {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat(),
        "indicators": macro_data,
        "ai_portfolio_impact": ai_impact,
    }
    set_cached("macro_indicators", result)
    return {**result, "cached": False}
