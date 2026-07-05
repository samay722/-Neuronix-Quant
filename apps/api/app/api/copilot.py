from fastapi import APIRouter
from pydantic import BaseModel
from app.services.ai_copilot import answer_stock_question, generate_market_summary
from app.core.cache import get_cached, set_cached

router = APIRouter(
    prefix="/copilot",
    tags=["AI Copilot"]
)


class CopilotRequest(BaseModel):
    symbol: str
    question: str


@router.post("/")
def ask_copilot(request: CopilotRequest):
    """Ask a natural language investment question about a specific stock"""
    return answer_stock_question(request.symbol, request.question)


@router.get("/market-summary")
def market_summary():
    """Get AI-generated market briefing with index levels.
    Cached for 5 minutes — called on every dashboard load.
    """
    cached = get_cached("market_summary", ttl=300)
    if cached is not None:
        return cached

    result = generate_market_summary()
    set_cached("market_summary", result)
    return result