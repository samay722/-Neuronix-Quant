def classify(question: str) -> str:
    """
    Classify the investment question intent to route to the correct agent.
    """
    q = question.lower()

    if any(word in q for word in [
        "portfolio", "allocation", "diversif", "weight", "rebalance", "holdings"
    ]):
        return "portfolio"

    if any(word in q for word in [
        "news", "sentiment", "headline", "article", "media", "press"
    ]):
        return "news"

    if any(word in q for word in [
        "risk", "volatility", "drawdown", "beta", "sharpe", "var", "downside",
        "hedge", "safe", "dangerous"
    ]):
        return "risk"

    if any(word in q for word in [
        "screen", "find", "search", "filter", "list", "top", "best", "undervalued",
        "oversold", "overbought", "sector stocks"
    ]):
        return "screener"

    if any(word in q for word in [
        "research", "report", "fundamental", "analysis", "earnings", "revenue",
        "pe ratio", "growth", "moat", "competitive"
    ]):
        return "research"

    if any(word in q for word in [
        "technical", "rsi", "macd", "moving average", "support", "resistance",
        "chart", "pattern", "trend", "momentum"
    ]):
        return "stock"

    return "stock"