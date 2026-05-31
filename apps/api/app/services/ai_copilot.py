from app.core.groq_client import client
from app.core.config import settings
from app.agents.orchestrator import route
from app.services.market_movers import get_market_overview


SYSTEM_PROMPT = """You are Neuronix AI, a world-class investment analyst and portfolio strategist.
You have deep expertise in:
- Fundamental analysis (P/E ratios, earnings, revenue growth, moats)
- Technical analysis (RSI, MACD, moving averages, support/resistance)
- Risk management (Beta, Sharpe ratio, portfolio diversification)
- Market sentiment and news analysis
- Portfolio construction and optimization

Always provide:
1. A direct, confident answer to the question
2. Key risks to consider
3. Actionable opportunities
4. A clear recommendation (Buy/Hold/Sell/Watch)

Be professional, concise, and data-driven. Never give vague answers."""


def answer_stock_question(symbol: str, question: str) -> dict:
    """
    Answer an investment question about a specific stock using
    multi-agent context and Groq LLM.
    """
    # Gather context from the appropriate agent
    context = route(symbol, question)

    prompt = f"""Symbol: {symbol.upper()}
User Question: {question}

Market Data Context:
{context}

Based on the above context, provide a comprehensive investment analysis answer."""

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt}
            ],
            max_tokens=800,
            temperature=0.3  # Lower temperature for more precise financial analysis
        )
        answer = response.choices[0].message.content
    except Exception as e:
        answer = f"AI analysis temporarily unavailable: {str(e)}"

    return {
        "symbol": symbol.upper(),
        "question": question,
        "answer": answer,
        "context_used": type(context).__name__
    }


def generate_market_summary() -> dict:
    """
    Generate a concise AI market summary for the dashboard.
    """
    try:
        market = get_market_overview()
        indices_text = "\n".join([
            f"- {idx['name']}: {idx['value']:,.2f} ({'+' if idx['change_pct'] > 0 else ''}{idx['change_pct']}%)"
            for idx in market.get("indices", [])
        ])

        prompt = f"""Current market snapshot:
{indices_text}

Generate a 2-sentence professional market briefing for investors. 
Focus on the overall market direction, any notable divergences, and one key opportunity/risk to watch today.
Keep it sharp and actionable."""

        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=150
        )
        summary = response.choices[0].message.content
    except Exception:
        summary = "Market summary temporarily unavailable. Check indices for current levels."

    return {
        "summary": summary,
        "market_data": market
    }