from app.services.market_data import (
    get_stock_info
)
from app.services.technical_indicators import (
    get_technical_indicators
)
from app.services.news_service import (
    get_stock_news
)
from app.services.sentiment_service import (
    analyze_news_sentiment
)
from app.services.health_service import (
    calculate_stock_score
)


def generate_report(symbol: str):

    info = get_stock_info(symbol)
    technicals = get_technical_indicators(symbol)
    news = get_stock_news(symbol)
    sentiment = analyze_news_sentiment(news)
    score = calculate_stock_score(symbol)

    return {
        "company": info,
        "technicals": technicals,
        "sentiment": sentiment,
        "score": score,
        "latest_news": news[:5]
    }