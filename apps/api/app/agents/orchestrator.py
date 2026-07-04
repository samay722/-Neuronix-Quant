from app.services.intent_classifier import classify
from app.agents.stock_agent import run as stock_run
from app.agents.news_agent import run as news_run
from app.agents.risk_agent import run as risk_run
from app.agents.screener_agent import run as screener_run
from app.agents.research_agent import run as research_run


def route(symbol: str, question: str) -> dict:
    """
    Route a question to the appropriate specialized agent based on intent.
    Returns context dict for the AI copilot to use.
    """
    intent = classify(question)

    if intent == "stock":
        return stock_run(symbol)

    if intent == "news":
        return news_run(symbol)

    if intent == "risk":
        return risk_run(symbol)

    if intent == "screener":
        return screener_run(symbol)

    if intent == "research":
        return research_run(symbol)

    # Default: full stock report
    return stock_run(symbol)