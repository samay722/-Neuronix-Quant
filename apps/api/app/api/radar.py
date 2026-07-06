"""
AI Market Radar — Daily Briefing Endpoint
Generates a full morning market briefing using existing services + Groq AI.
"""
import asyncio
from fastapi import APIRouter
from datetime import datetime
from app.services.market_movers import get_market_overview, get_market_movers, get_sector_performance
from app.core.groq_client import client
from app.core.config import settings
from app.core.cache import get_cached, set_cached

router = APIRouter(prefix="/radar", tags=["AI Market Radar"])


def _build_briefing() -> dict:
    """Synchronously build the full market briefing data."""
    overview = get_market_overview()
    movers = get_market_movers(limit=5)
    sectors = get_sector_performance()

    # Build context for AI
    indices_text = "\n".join([
        f"- {idx['name']}: {idx['value']:,.2f} ({'+' if idx['change_pct'] > 0 else ''}{idx['change_pct']}%)"
        for idx in overview.get("indices", [])
    ])

    gainers_text = ", ".join([
        f"{m['symbol']} +{m['change_pct']}%" for m in movers.get("gainers", [])[:3]
    ])
    losers_text = ", ".join([
        f"{m['symbol']} {m['change_pct']}%" for m in movers.get("losers", [])[:3]
    ])

    top_sectors = [s for s in sectors if s["trend"] == "up"][:3]
    weak_sectors = [s for s in sectors if s["trend"] == "down"][:3]

    sector_text = f"Gaining: {', '.join(s['sector'] for s in top_sectors)} | Losing: {', '.join(s['sector'] for s in weak_sectors)}"

    # Generate AI analysis
    try:
        prompt = f"""You are Neuronix AI, a professional market analyst. Generate a structured morning market briefing.

Current Market Data:
{indices_text}

Top Gainers Today: {gainers_text}
Top Losers Today: {losers_text}
Sector Rotation: {sector_text}

Provide a JSON response in this EXACT format:
{{
  "headline": "one sharp sentence summary of market conditions",
  "market_tone": "Bullish" or "Bearish" or "Mixed" or "Cautious",
  "key_insight": "one key insight investors should know today",
  "opportunity": "one specific opportunity or trade idea",
  "risk": "one key risk to watch today",
  "ai_prediction": "brief 1-sentence AI prediction for today's session"
}}

Return ONLY the JSON, no markdown, no code blocks."""

        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=400,
            temperature=0.4,
        )
        import json
        ai_content = response.choices[0].message.content.strip()
        ai_data = json.loads(ai_content)
    except Exception as e:
        ai_data = {
            "headline": "Markets open — check indices for current direction.",
            "market_tone": "Mixed",
            "key_insight": "AI analysis temporarily unavailable.",
            "opportunity": "Review top movers for momentum plays.",
            "risk": "Monitor VIX for volatility signals.",
            "ai_prediction": "Session direction unclear — await early price action.",
        }

    return {
        "timestamp": datetime.utcnow().isoformat(),
        "date": datetime.utcnow().strftime("%A, %B %d %Y"),
        "overview": overview,
        "movers": movers,
        "sectors": sectors,
        "ai": ai_data,
    }


@router.get("/briefing")
async def get_market_briefing():
    """
    AI-generated morning market radar.
    Returns full briefing: indices, movers, sector rotation, and AI analysis.
    Cached for 10 minutes to avoid hammering Groq/yfinance.
    """
    cached = get_cached("radar_briefing", ttl=600)
    if cached is not None:
        return {"status": "ok", "data": cached, "cached": True}

    data = await asyncio.to_thread(_build_briefing)
    set_cached("radar_briefing", data)
    return {"status": "ok", "data": data, "cached": False}
