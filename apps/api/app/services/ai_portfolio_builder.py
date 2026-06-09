import yfinance as yf
from app.core.groq_client import client
from app.core.config import settings
from app.services.risk_calculator import get_portfolio_risk
import json


def build_ai_portfolio(
    capital: float,
    risk: str,
    horizon: int,
    sectors: list = None
) -> dict:
    """
    AI-powered portfolio construction using Groq LLM combined with
    real market data for fundamentally sound allocation.
    """
    # Static allocation templates based on risk profile
    allocation_templates = {
        "low": {
            "description": "Conservative — Capital preservation with steady income",
            "etf_weight": 60,
            "bond_weight": 30,
            "cash_weight": 10,
            "picks": [
                {"symbol": "SPY", "weight": 30, "rationale": "Broad market exposure"},
                {"symbol": "BND", "weight": 30, "rationale": "Bond stability"},
                {"symbol": "VYM", "weight": 20, "rationale": "High-dividend value stocks"},
                {"symbol": "GLD", "weight": 10, "rationale": "Inflation hedge"},
                {"symbol": "SCHD", "weight": 10, "rationale": "Dividend growth"},
            ]
        },
        "medium": {
            "description": "Balanced — Growth with moderate risk",
            "etf_weight": 40,
            "growth_weight": 40,
            "bond_weight": 20,
            "picks": [
                {"symbol": "SPY", "weight": 20, "rationale": "Core market exposure"},
                {"symbol": "QQQ", "weight": 20, "rationale": "Tech sector growth"},
                {"symbol": "AAPL", "weight": 10, "rationale": "Blue chip tech"},
                {"symbol": "MSFT", "weight": 10, "rationale": "Cloud & AI leader"},
                {"symbol": "BND", "weight": 15, "rationale": "Fixed income stability"},
                {"symbol": "VGT", "weight": 15, "rationale": "Technology ETF"},
                {"symbol": "JNJ", "weight": 10, "rationale": "Defensive healthcare"},
            ]
        },
        "high": {
            "description": "Growth — Higher risk for superior returns",
            "picks": [
                {"symbol": "NVDA", "weight": 20, "rationale": "AI semiconductor leader"},
                {"symbol": "MSFT", "weight": 15, "rationale": "Cloud & AI ecosystem"},
                {"symbol": "AAPL", "weight": 15, "rationale": "Consumer tech dominance"},
                {"symbol": "GOOGL", "weight": 15, "rationale": "Search & cloud growth"},
                {"symbol": "AMZN", "weight": 15, "rationale": "E-commerce & AWS"},
                {"symbol": "META", "weight": 10, "rationale": "Social media + AI"},
                {"symbol": "TSLA", "weight": 10, "rationale": "EV & energy disruption"},
            ]
        },
        "aggressive": {
            "description": "Aggressive — Maximum growth, high volatility tolerance",
            "picks": [
                {"symbol": "NVDA", "weight": 25, "rationale": "AI GPU monopoly"},
                {"symbol": "TSLA", "weight": 20, "rationale": "EV + energy + robotics"},
                {"symbol": "AMD", "weight": 15, "rationale": "CPU/GPU market share gains"},
                {"symbol": "PLTR", "weight": 15, "rationale": "Government AI contracts"},
                {"symbol": "SOFI", "weight": 10, "rationale": "Fintech disruption"},
                {"symbol": "RKLB", "weight": 10, "rationale": "Space economy exposure"},
                {"symbol": "IONQ", "weight": 5, "rationale": "Quantum computing"},
            ]
        }
    }

    template = allocation_templates.get(risk.lower(), allocation_templates["medium"])
    picks = template["picks"]

    # Build portfolio positions with actual dollar amounts
    portfolio_positions = []
    total_check = 0

    for pick in picks:
        amount = capital * pick["weight"] / 100
        total_check += pick["weight"]

        try:
            ticker = yf.Ticker(pick["symbol"])
            info = ticker.info
            price = info.get("currentPrice") or info.get("regularMarketPrice") or 1.0
            shares = amount / price if price > 0 else 0
        except Exception:
            price = None
            shares = None

        portfolio_positions.append({
            "symbol": pick["symbol"],
            "weight_pct": pick["weight"],
            "dollar_amount": round(amount, 2),
            "shares_to_buy": round(shares, 4) if shares else None,
            "current_price": round(price, 2) if price else None,
            "rationale": pick["rationale"]
        })

    # Generate AI insights
    picks_summary = "\n".join([
        f"- {p['symbol']}: {p['weight_pct']}% (${p['dollar_amount']:,.0f}) — {p['rationale']}"
        for p in portfolio_positions
    ])

    prompt = f"""You are a senior portfolio manager at a top investment firm.
A client wants to invest ${capital:,.0f} with a {risk} risk profile over {horizon} years.

Portfolio allocation:
{picks_summary}

Provide a concise 3-paragraph analysis covering:
1. Why this allocation suits the client's risk/horizon profile
2. Key risks to watch in this portfolio
3. Rebalancing recommendation (when and how)

Be professional, specific, and actionable. No bullet points."""

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=600
        )
        ai_analysis = response.choices[0].message.content
    except Exception as e:
        ai_analysis = f"AI analysis unavailable: {str(e)}"

    # Sector breakdown
    sector_exposure = _calculate_sector_exposure(portfolio_positions)

    return {
        "capital": capital,
        "risk_profile": risk,
        "investment_horizon_years": horizon,
        "strategy_description": template["description"],
        "portfolio": portfolio_positions,
        "sector_exposure": sector_exposure,
        "ai_analysis": ai_analysis,
        "disclaimer": "This is AI-generated investment guidance for educational purposes only. Always consult a registered financial advisor."
    }


def _calculate_sector_exposure(positions: list) -> dict:
    """Estimate sector exposure based on known stock sectors"""
    sector_map = {
        "NVDA": "Technology", "AMD": "Technology", "INTC": "Technology",
        "AAPL": "Technology", "MSFT": "Technology", "GOOGL": "Technology",
        "META": "Technology", "ADBE": "Technology", "CRM": "Technology",
        "TSLA": "Consumer Discretionary", "AMZN": "Consumer Discretionary",
        "NFLX": "Communication Services", "DIS": "Communication Services",
        "JNJ": "Healthcare", "PFE": "Healthcare", "UNH": "Healthcare",
        "JPM": "Financials", "BAC": "Financials", "GS": "Financials",
        "XOM": "Energy", "CVX": "Energy",
        "SPY": "Diversified", "QQQ": "Technology", "BND": "Fixed Income",
        "VTI": "Diversified", "GLD": "Commodities", "VYM": "Diversified",
        "SCHD": "Diversified", "VGT": "Technology",
        "PLTR": "Technology", "SOFI": "Financials",
        "RKLB": "Industrials", "IONQ": "Technology"
    }
    sectors = {}
    for pos in positions:
        sector = sector_map.get(pos["symbol"], "Other")
        sectors[sector] = sectors.get(sector, 0) + pos["weight_pct"]

    return [{"sector": k, "weight_pct": v} for k, v in sorted(sectors.items(), key=lambda x: -x[1])]
