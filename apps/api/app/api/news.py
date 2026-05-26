from fastapi import APIRouter

from app.services.news_service import (
    get_stock_news
)

from app.services.sentiment_service import (
    analyze_news_sentiment
)

router = APIRouter(
    prefix="/news",
    tags=["News"]
)


@router.get("/{symbol}")
def stock_news(
        symbol: str
):
    return get_stock_news(symbol)


@router.get("/{symbol}/sentiment")
def stock_sentiment(
        symbol: str
):
    news = get_stock_news(symbol)

    return analyze_news_sentiment(
        news
    )