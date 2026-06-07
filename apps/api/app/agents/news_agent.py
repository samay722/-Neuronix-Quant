from app.services.news_service import (
    get_stock_news
)

from app.services.sentiment_service import (
    analyze_news_sentiment
)


def run(symbol):
    news = get_stock_news(symbol)

    sentiment = analyze_news_sentiment(
        news
    )

    return {
        "news": news,
        "sentiment": sentiment
    }