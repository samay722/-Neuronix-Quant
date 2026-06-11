import asyncio
import json
from app.core.groq_client import client
from app.core.config import settings

async def generate_bull_thesis(symbol: str, market_context: str) -> str:
    prompt = f"""You are 'The Bull', an aggressive, optimistic portfolio manager. 
Analyze the ticker {symbol.upper()} based on the following market context, or your own knowledge.
Focus EXCLUSIVELY on:
- Revenue growth and margin expansion
- Moats and competitive advantages
- Technical breakouts and bullish patterns
- Upside catalysts

Keep it to 2-3 short, punchy paragraphs. Be highly convincing and optimistic.

Context: {market_context}
"""
    try:
        # Wrap the synchronous groq call in asyncio.to_thread for concurrency
        response = await asyncio.to_thread(
            client.chat.completions.create,
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=300,
            temperature=0.7
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"Bull Agent offline: {str(e)}"

async def generate_bear_thesis(symbol: str, market_context: str) -> str:
    prompt = f"""You are 'The Bear', a skeptical, risk-averse short seller. 
Analyze the ticker {symbol.upper()} based on the following market context, or your own knowledge.
Focus EXCLUSIVELY on:
- Valuation risks, debt, and shrinking margins
- Competitor threats and macro headwinds
- Technical breakdowns and resistance
- Downside catalysts

Keep it to 2-3 short, punchy paragraphs. Be highly convincing and pessimistic.

Context: {market_context}
"""
    try:
        response = await asyncio.to_thread(
            client.chat.completions.create,
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=300,
            temperature=0.7
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"Bear Agent offline: {str(e)}"

async def generate_judge_verdict(symbol: str, bull_thesis: str, bear_thesis: str) -> dict:
    prompt = f"""You are 'The Judge', the Chief Investment Officer.
You must review the Bull and Bear theses for {symbol.upper()} and render a final, objective verdict.

Bull Thesis: {bull_thesis}
Bear Thesis: {bear_thesis}

Output ONLY valid JSON in the exact following format:
{{
    "summary": "Your 2 sentence final conclusion synthesizing both arguments.",
    "verdict": "BUY" | "HOLD" | "SELL",
    "confidence_score": <int 1-100>
}}
"""
    try:
        response = await asyncio.to_thread(
            client.chat.completions.create,
            model=settings.GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=200,
            temperature=0.1,
            response_format={"type": "json_object"}
        )
        return json.loads(response.choices[0].message.content)
    except Exception as e:
        return {
            "summary": f"Judge Agent offline: {str(e)}",
            "verdict": "HOLD",
            "confidence_score": 50
        }

async def run_war_room(symbol: str, context: str = "Standard market conditions"):
    """
    Executes the multi-agent debate concurrently and returns the final synthesized results.
    """
    # 1. Run Bull and Bear concurrently
    bull_thesis, bear_thesis = await asyncio.gather(
        generate_bull_thesis(symbol, context),
        generate_bear_thesis(symbol, context)
    )
    
    # 2. Feed results to the Judge
    judge_result = await generate_judge_verdict(symbol, bull_thesis, bear_thesis)
    
    return {
        "symbol": symbol.upper(),
        "bull_thesis": bull_thesis,
        "bear_thesis": bear_thesis,
        "judge": judge_result
    }
