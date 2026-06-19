from app.services.screener import screen_stocks


def run(symbol: str) -> dict:
    """Screen stocks — if a symbol is given, return info for that stock in screener format"""
    results = screen_stocks(symbols=[symbol])
    return {"results": results, "count": len(results)}