from app.services.portfolio_analyzer import analyze_portfolio
from app.core.groq_client import client
from app.core.config import settings


def run_portfolio_analysis(positions: list) -> dict:
    """Portfolio agent: analyze positions + generate AI insight"""
    analysis = analyze_portfolio(positions)

    # Generate AI commentary
    positions_text = "\n".join([
        f"- {p['symbol']}: {p['quantity']} shares @ ${p['average_price']:.2f} avg | "
        f"Current: ${p['current_price']:.2f} | P&L: ${p['pnl']:.2f}"
        for p in analysis.get("positions", [])
    ])

    prompt = f"""Portfolio Analysis:
Total Value: ${analysis.get('total_value', 0):,.2f}

Holdings:
{positions_text}

Provide a brief 2-sentence professional portfolio assessment covering:
1. Overall performance and diversification
2. One key recommendation for improvement"""

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=200
        )
        ai_commentary = response.choices[0].message.content
    except Exception:
        ai_commentary = "AI commentary temporarily unavailable."

    return {
        **analysis,
        "ai_commentary": ai_commentary
    }