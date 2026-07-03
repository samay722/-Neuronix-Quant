"""
Phase 2 — AI Features Router Registration
Portfolio Digital Twin + Portfolio Copilot + Autonomous Research Agent + Event Impact Engine
"""
import asyncio
import json
from fastapi import APIRouter, Query
from pydantic import BaseModel
from datetime import datetime, timedelta
from typing import Optional
import yfinance as yf
import numpy as np

from app.core.groq_client import client
from app.core.config import settings
from app.services.market_movers import get_market_overview
from app.core.cache import get_cached, set_cached

# ─────────────────────────────────────────────────────────────────
# 1. PORTFOLIO DIGITAL TWIN
# ─────────────────────────────────────────────────────────────────
twin_router = APIRouter(prefix="/portfolio-twin", tags=["Portfolio Digital Twin"])


class TwinScenarioRequest(BaseModel):
    positions: list[dict]  # [{"symbol": "NVDA", "quantity": 10, "avg_price": 400}]
    scenario: str          # e.g. "interest rates rise 2%", "NVDA drops 20%", "recession"


def _fetch_correlations(symbols: list[str]) -> dict:
    """Fetch 1-year daily returns for correlation analysis."""
    data = {}
    for sym in symbols:
        try:
            df = yf.download(sym, period="1y", interval="1d", progress=False)
            if not df.empty:
                data[sym] = df["Close"].pct_change().dropna().values
        except Exception:
            pass
    return data


def _run_stress_test(positions: list[dict], scenario: str) -> dict:
    symbols = [p["symbol"] for p in positions]
    returns_data = _fetch_correlations(symbols)

    # Build portfolio value
    portfolio_items = []
    total_value = 0
    for pos in positions:
        try:
            ticker = yf.Ticker(pos["symbol"])
            price = getattr(ticker.fast_info, "last_price", pos.get("avg_price", 100)) or pos.get("avg_price", 100)
        except Exception:
            price = pos.get("avg_price", 100)

        current_value = pos["quantity"] * price
        total_value += current_value
        portfolio_items.append({
            "symbol": pos["symbol"],
            "quantity": pos["quantity"],
            "current_price": round(price, 2),
            "current_value": round(current_value, 2),
        })

    # Get AI analysis of the scenario impact
    weights_text = "\n".join(
        f"- {item['symbol']}: ${item['current_value']:,.0f} ({item['current_value']/total_value*100:.1f}% of portfolio)"
        for item in portfolio_items
    )

    prompt = f"""You are an expert quantitative risk analyst. Stress-test this portfolio against the given scenario.

Portfolio (Total: ${total_value:,.0f}):
{weights_text}

Scenario: "{scenario}"

Provide a structured JSON response ONLY (no markdown):
{{
  "scenario_summary": "brief description of what this scenario means",
  "estimated_portfolio_impact_pct": <number, negative means loss>,
  "estimated_dollar_impact": <number>,
  "most_affected_positions": [
    {{"symbol": "X", "impact_pct": -15.2, "reason": "why"}}
  ],
  "hedges": ["suggestion 1", "suggestion 2"],
  "safe_havens": ["asset 1", "asset 2"],
  "ai_recommendation": "1-2 sentence actionable recommendation"
}}"""

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=600,
            temperature=0.3,
        )
        ai_data = json.loads(response.choices[0].message.content.strip())
    except Exception:
        ai_data = {
            "scenario_summary": scenario,
            "estimated_portfolio_impact_pct": -5.0,
            "estimated_dollar_impact": -total_value * 0.05,
            "most_affected_positions": [],
            "hedges": ["Consider trailing stop-losses", "Add inverse ETF hedges"],
            "safe_havens": ["Gold (GLD)", "Short-term Treasuries (BIL)"],
            "ai_recommendation": "Scenario analysis temporarily unavailable.",
        }

    return {
        "portfolio": portfolio_items,
        "total_value": round(total_value, 2),
        "scenario": scenario,
        "ai_analysis": ai_data,
        "timestamp": datetime.utcnow().isoformat(),
    }


@twin_router.post("/stress-test")
async def stress_test_portfolio(request: TwinScenarioRequest):
    """Run AI-powered stress test on a portfolio against any scenario."""
    result = await asyncio.to_thread(_run_stress_test, request.positions, request.scenario)
    return {"status": "ok", "data": result}


# ─────────────────────────────────────────────────────────────────
# 2. PORTFOLIO COPILOT
# ─────────────────────────────────────────────────────────────────
copilot_router = APIRouter(prefix="/portfolio-copilot", tags=["Portfolio Copilot"])


class CopilotPortfolioRequest(BaseModel):
    positions: list[dict]  # [{"symbol": "AAPL", "quantity": 10, "avg_price": 150}]
    question: str


def _answer_portfolio_question(positions: list[dict], question: str) -> dict:
    # Build portfolio context
    portfolio_lines = []
    total_value = 0
    sector_exposure: dict[str, float] = {}

    for pos in positions:
        try:
            ticker = yf.Ticker(pos["symbol"])
            price = getattr(ticker.fast_info, "last_price", pos.get("avg_price", 100)) or pos.get("avg_price", 100)
            sector = ticker.info.get("sector", "Unknown")
        except Exception:
            price = pos.get("avg_price", 100)
            sector = "Unknown"

        val = pos["quantity"] * price
        total_value += val
        sector_exposure[sector] = sector_exposure.get(sector, 0) + val
        portfolio_lines.append(
            f"- {pos['symbol']}: {pos['quantity']} shares @ ${pos.get('avg_price', 0):.2f} | Current: ${price:.2f} | Value: ${val:,.0f} | Sector: {sector}"
        )

    sector_text = "\n".join(
        f"- {s}: {v/total_value*100:.1f}%" for s, v in sorted(sector_exposure.items(), key=lambda x: -x[1])
    )

    prompt = f"""You are a professional Portfolio Copilot AI for Neuronix Quant.

User's Portfolio (Total: ${total_value:,.0f}):
{chr(10).join(portfolio_lines)}

Sector Exposure:
{sector_text}

User Question: "{question}"

Provide a detailed, data-driven answer. Reference specific positions and percentages where relevant.
Be direct, insightful, and actionable. Keep response under 300 words."""

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {"role": "system", "content": "You are Neuronix Portfolio Copilot — an elite AI portfolio advisor. Give specific, actionable investment insights based on the user's actual portfolio data."},
                {"role": "user", "content": prompt},
            ],
            max_tokens=500,
            temperature=0.4,
        )
        answer = response.choices[0].message.content.strip()
    except Exception as e:
        answer = f"Portfolio analysis temporarily unavailable: {str(e)}"

    return {
        "question": question,
        "answer": answer,
        "portfolio_value": round(total_value, 2),
        "sector_exposure": {s: round(v/total_value*100, 1) for s, v in sector_exposure.items()},
        "timestamp": datetime.utcnow().isoformat(),
    }


@copilot_router.post("/ask")
async def portfolio_copilot_ask(request: CopilotPortfolioRequest):
    """Ask any question about your portfolio — risk, exposure, optimization, etc."""
    result = await asyncio.to_thread(_answer_portfolio_question, request.positions, request.question)
    return {"status": "ok", "data": result}


# ─────────────────────────────────────────────────────────────────
# 3. AUTONOMOUS RESEARCH AGENT
# ─────────────────────────────────────────────────────────────────
research_router = APIRouter(prefix="/research-agent", tags=["Autonomous Research Agent"])


class ResearchRequest(BaseModel):
    query: str  # e.g. "Research all Indian AI companies"


def _run_research_agent(query: str) -> dict:
    # Phase 1: Extract intent & tickers
    intent_prompt = f"""You are a research extraction AI. The user wants: "{query}"

Return ONLY a JSON object (no markdown):
{{
  "research_topic": "clear topic name",
  "tickers": ["TICKER1", "TICKER2"],
  "scope": "what to analyze",
  "sectors": ["sector1"]
}}

For Indian companies, use NSE symbols like RELIANCE.NS, TCS.NS, INFY.NS etc.
Include up to 8 most relevant tickers."""

    try:
        resp1 = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": intent_prompt}],
            max_tokens=300,
        )
        intent = json.loads(resp1.choices[0].message.content.strip())
        tickers = intent.get("tickers", [])
        topic = intent.get("research_topic", query)
    except Exception:
        tickers = []
        topic = query

    # Phase 2: Fetch real data for each ticker
    company_data = []
    for sym in tickers[:8]:
        try:
            ticker = yf.Ticker(sym)
            info = ticker.info
            fast = ticker.fast_info
            price = getattr(fast, "last_price", None)

            company_data.append({
                "symbol": sym,
                "name": info.get("longName", sym),
                "sector": info.get("sector", "Unknown"),
                "industry": info.get("industry", "Unknown"),
                "market_cap": info.get("marketCap"),
                "revenue": info.get("totalRevenue"),
                "pe_ratio": info.get("trailingPE"),
                "forward_pe": info.get("forwardPE"),
                "profit_margin": info.get("profitMargins"),
                "revenue_growth": info.get("revenueGrowth"),
                "price": round(price, 2) if price else None,
                "52w_high": info.get("fiftyTwoWeekHigh"),
                "52w_low": info.get("fiftyTwoWeekLow"),
                "description": info.get("longBusinessSummary", "")[:300],
            })
        except Exception:
            company_data.append({"symbol": sym, "error": "Data unavailable"})

    # Phase 3: AI generates full research report
    data_text = json.dumps([
        {k: v for k, v in c.items() if k != "description"}
        for c in company_data
    ], indent=2)

    report_prompt = f"""You are an institutional research analyst at a top-tier investment bank.

Research Topic: {topic}
User Query: "{query}"

Company Data:
{data_text}

Generate a comprehensive investment research report with these sections:
1. **Executive Summary** (2-3 sentences)
2. **Sector Overview** (key trends and tailwinds)
3. **Company Comparison Table** (markdown table with key metrics)
4. **Top Picks** (2-3 best opportunities with thesis)
5. **Key Risks** (3 bullet points)
6. **Investment Thesis** (clear recommendation)

Be specific, data-driven, and institutional in tone."""

    try:
        resp3 = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {"role": "system", "content": "You are a world-class institutional research analyst. Generate professional, data-backed investment research."},
                {"role": "user", "content": report_prompt},
            ],
            max_tokens=1200,
            temperature=0.4,
        )
        report = resp3.choices[0].message.content.strip()
    except Exception as e:
        report = f"Report generation failed: {str(e)}"

    return {
        "query": query,
        "topic": topic,
        "tickers_analyzed": [c["symbol"] for c in company_data],
        "companies": company_data,
        "report": report,
        "timestamp": datetime.utcnow().isoformat(),
    }


@research_router.post("/research")
async def run_autonomous_research(request: ResearchRequest):
    """
    Autonomous research agent — given any query, it identifies tickers,
    fetches real data, and generates a full institutional research report.
    """
    result = await asyncio.to_thread(_run_research_agent, request.query)
    return {"status": "ok", "data": result}


# ─────────────────────────────────────────────────────────────────
# 4. EVENT IMPACT ENGINE
# ─────────────────────────────────────────────────────────────────
events_router = APIRouter(prefix="/events", tags=["Event Impact Engine"])

UPCOMING_EVENTS = [
    {"name": "FOMC Meeting", "date": "2025-09-17", "type": "Fed Policy", "importance": "Critical"},
    {"name": "CPI Report (August)", "date": "2025-09-11", "type": "Inflation", "importance": "High"},
    {"name": "Non-Farm Payrolls", "date": "2025-09-05", "type": "Employment", "importance": "High"},
    {"name": "GDP Q2 Revision", "date": "2025-08-29", "type": "Economic Growth", "importance": "Medium"},
    {"name": "Jackson Hole Symposium", "date": "2025-08-21", "type": "Fed Policy", "importance": "Critical"},
    {"name": "PPI Report", "date": "2025-09-12", "type": "Inflation", "importance": "Medium"},
    {"name": "Retail Sales", "date": "2025-09-16", "type": "Consumer", "importance": "Medium"},
    {"name": "US Presidential Election", "date": "2026-11-03", "type": "Political", "importance": "Critical"},
]

IMPORTANCE_COLORS = {
    "Critical": "warn",
    "High": "sky",
    "Medium": "gray",
}


def _get_event_impacts() -> list[dict]:
    prompt = """You are a macro event analyst. For each of these market events, predict the likely market impact.

Events:
""" + "\n".join(f"- {e['name']} ({e['type']}, {e['importance']})" for e in UPCOMING_EVENTS) + """

For EACH event, return a JSON array:
[
  {
    "name": "event name",
    "market_impact": "Bullish"/"Bearish"/"Neutral"/"Mixed",
    "equity_impact": "brief equity market impact",
    "bond_impact": "brief bond market impact",
    "sectors_at_risk": ["sector1"],
    "sectors_benefiting": ["sector2"],
    "expected_volatility": "Low"/"Medium"/"High"/"Extreme",
    "key_insight": "one sharp insight"
  }
]

Return ONLY the JSON array."""

    try:
        resp = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=1000,
            temperature=0.3,
        )
        ai_impacts = json.loads(resp.choices[0].message.content.strip())
        ai_map = {item["name"]: item for item in ai_impacts}
    except Exception:
        ai_map = {}

    result = []
    for event in UPCOMING_EVENTS:
        ai = ai_map.get(event["name"], {
            "market_impact": "Mixed",
            "equity_impact": "Analysis pending",
            "bond_impact": "Analysis pending",
            "sectors_at_risk": [],
            "sectors_benefiting": [],
            "expected_volatility": "Medium",
            "key_insight": "AI analysis temporarily unavailable.",
        })
        result.append({**event, "ai": ai})

    return result


@events_router.get("/calendar")
async def get_event_calendar():
    """Returns upcoming macro events with AI-predicted market impact.
    Cached for 1 hour — macro event list changes at most once a day.
    """
    cached = get_cached("events_calendar", ttl=3600)
    if cached is not None:
        return {**cached, "cached": True}

    events = await asyncio.to_thread(_get_event_impacts)
    result = {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat(),
        "count": len(events),
        "data": events,
    }
    set_cached("events_calendar", result)
    return {**result, "cached": False}
