import yfinance as yf
from app.services.technical_indicators import get_technical_indicators
from app.services.news_service import get_stock_news
from app.services.sentiment_service import analyze_news_sentiment


def calculate_stock_score(symbol: str) -> dict:
    """
    Calculate a comprehensive health score (0-100) for a stock.
    Scoring breakdown:
    - Technicals (RSI, trend):       25 points
    - Sentiment (news analysis):     20 points
    - Fundamentals (market cap, P/E): 30 points
    - Momentum (price vs SMA):       15 points
    - Risk adjustment:               10 points
    """
    score = 0
    breakdown = {}

    # 1. Technicals (25 pts)
    try:
        technicals = get_technical_indicators(symbol)
        rsi = technicals.get("rsi", 50)
        sma50 = technicals.get("sma50")
        sma200 = technicals.get("sma200")
        price = technicals.get("price")
        macd = technicals.get("macd", 0)

        tech_score = 0
        if 40 <= rsi <= 65:
            tech_score += 15  # Healthy RSI range
        elif 30 <= rsi < 40 or 65 < rsi <= 75:
            tech_score += 8   # Borderline

        if macd and macd > 0:
            tech_score += 5   # Positive MACD momentum
        if price and sma50 and price > sma50:
            tech_score += 5   # Price above 50-day SMA

        score += tech_score
        breakdown["technicals"] = {"score": tech_score, "max": 25, "rsi": rsi}
    except Exception:
        breakdown["technicals"] = {"score": 0, "max": 25, "error": "data unavailable"}

    # 2. Sentiment (20 pts)
    try:
        news = get_stock_news(symbol)
        sentiment = analyze_news_sentiment(news)
        sentiment_label = sentiment.get("overall_sentiment")
        sentiment_score_val = sentiment.get("sentiment_score", 0)

        sent_score = 0
        if sentiment_label == "Bullish":
            sent_score = 20
        elif sentiment_label == "Neutral":
            sent_score = 10
        else:
            sent_score = 2

        score += sent_score
        breakdown["sentiment"] = {"score": sent_score, "max": 20, "label": sentiment_label}
    except Exception:
        breakdown["sentiment"] = {"score": 0, "max": 20}

    # 3. Fundamentals (30 pts)
    try:
        ticker = yf.Ticker(symbol)
        info = ticker.info

        market_cap = info.get("marketCap", 0)
        pe_ratio = info.get("trailingPE") or info.get("forwardPE")
        revenue_growth = info.get("revenueGrowth")
        profit_margin = info.get("profitMargins")

        fund_score = 0
        if market_cap and market_cap > 10_000_000_000:
            fund_score += 15  # Large cap
        elif market_cap and market_cap > 2_000_000_000:
            fund_score += 8   # Mid cap

        if pe_ratio and 5 < pe_ratio < 35:
            fund_score += 8   # Reasonable P/E
        elif pe_ratio and 35 <= pe_ratio < 60:
            fund_score += 4

        if revenue_growth and revenue_growth > 0.10:
            fund_score += 4   # Growing revenue
        if profit_margin and profit_margin > 0.10:
            fund_score += 3   # Healthy margins

        score += fund_score
        breakdown["fundamentals"] = {"score": fund_score, "max": 30, "pe_ratio": pe_ratio}
    except Exception:
        breakdown["fundamentals"] = {"score": 0, "max": 30}

    # 4. Momentum (15 pts)
    try:
        if sma200 and price:
            if price > sma200:
                score += 15  # Long-term uptrend
            elif price > sma200 * 0.95:
                score += 8
            breakdown["momentum"] = {"score": 15 if price > sma200 else 8, "max": 15}
        else:
            breakdown["momentum"] = {"score": 5, "max": 15}
            score += 5
    except Exception:
        score += 5
        breakdown["momentum"] = {"score": 5, "max": 15}

    # 5. Risk (10 pts) — default allocation for base score
    score += 10
    breakdown["risk"] = {"score": 10, "max": 10}

    # Cap at 100
    score = min(score, 100)

    # Rating
    if score >= 80:
        rating = "Strong Buy"
        rating_emoji = "🟢"
    elif score >= 65:
        rating = "Buy"
        rating_emoji = "🔵"
    elif score >= 45:
        rating = "Hold"
        rating_emoji = "🟡"
    elif score >= 30:
        rating = "Sell"
        rating_emoji = "🟠"
    else:
        rating = "Strong Sell"
        rating_emoji = "🔴"

    return {
        "symbol": symbol,
        "score": score,
        "rating": rating,
        "rating_emoji": rating_emoji,
        "breakdown": breakdown,
        "sentiment": sentiment_label if "sentiment_label" in dir() else "N/A"
    }