import yfinance as yf


def get_stock_info(symbol: str):
    ticker = yf.Ticker(symbol)

    info = ticker.info

    return {
        "symbol": symbol,
        "company_name": info.get("longName"),
        "price": info.get("currentPrice"),
        "market_cap": info.get("marketCap"),
        "sector": info.get("sector"),
        "industry": info.get("industry"),
        "website": info.get("website")
    }