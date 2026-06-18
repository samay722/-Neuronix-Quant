import yfinance as yf


# Curated universe for market movers
MOVERS_UNIVERSE = [
    "AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "META", "TSLA", "NFLX",
    "AMD", "INTC", "QCOM", "AVGO", "CRM", "ORCL", "IBM", "ADBE",
    "JPM", "BAC", "GS", "MS", "WFC", "V", "MA", "AXP",
    "JNJ", "PFE", "UNH", "ABBV", "MRK", "LLY", "ABT",
    "XOM", "CVX", "COP", "SLB", "BP",
    "HD", "WMT", "COST", "TGT", "AMZN",
    "DIS", "NFLX", "CMCSA", "T", "VZ",
    "BA", "LMT", "RTX", "GD", "NOC",
    "SPY", "QQQ", "IWM"
]

SECTOR_ETFS = {
    "Technology": "XLK",
    "Healthcare": "XLV",
    "Financials": "XLF",
    "Energy": "XLE",
    "Consumer Discretionary": "XLY",
    "Consumer Staples": "XLP",
    "Industrials": "XLI",
    "Materials": "XLB",
    "Real Estate": "XLRE",
    "Utilities": "XLU",
    "Communication Services": "XLC"
}


def get_market_movers(limit: int = 10) -> dict:
    """Get top gainers and losers from the curated universe"""
    movers = []

    for sym in MOVERS_UNIVERSE:
        try:
            ticker = yf.Ticker(sym)
            hist = ticker.history(period="2d", interval="1d")

            if len(hist) < 2:
                continue

            prev_close = float(hist["Close"].iloc[-2])
            curr_close = float(hist["Close"].iloc[-1])

            if prev_close == 0:
                continue

            pct_change = ((curr_close - prev_close) / prev_close) * 100
            volume = int(hist["Volume"].iloc[-1])

            movers.append({
                "symbol": sym,
                "price": round(curr_close, 2),
                "prev_close": round(prev_close, 2),
                "change": round(curr_close - prev_close, 2),
                "change_pct": round(pct_change, 2),
                "volume": volume
            })

        except Exception:
            continue

    movers.sort(key=lambda x: x["change_pct"], reverse=True)
    gainers = movers[:limit]
    losers = sorted(movers, key=lambda x: x["change_pct"])[:limit]

    return {
        "gainers": gainers,
        "losers": losers
    }


def get_sector_performance() -> list:
    """Get performance of major market sectors via sector ETFs"""
    sector_perf = []

    for sector_name, etf in SECTOR_ETFS.items():
        try:
            ticker = yf.Ticker(etf)
            hist = ticker.history(period="5d", interval="1d")

            if len(hist) < 2:
                continue

            prev_close = float(hist["Close"].iloc[-2])
            curr_close = float(hist["Close"].iloc[-1])
            week_change = ((curr_close - float(hist["Close"].iloc[0])) / float(hist["Close"].iloc[0])) * 100

            pct_change = ((curr_close - prev_close) / prev_close) * 100 if prev_close != 0 else 0

            sector_perf.append({
                "sector": sector_name,
                "etf": etf,
                "price": round(curr_close, 2),
                "day_change_pct": round(pct_change, 2),
                "week_change_pct": round(week_change, 2),
                "trend": "up" if pct_change > 0 else "down"
            })

        except Exception:
            continue

    sector_perf.sort(key=lambda x: x["day_change_pct"], reverse=True)
    return sector_perf


def get_market_overview() -> dict:
    """Get key market index levels"""
    indices = {
        "S&P 500": "^GSPC",
        "NASDAQ 100": "^NDX",
        "Dow Jones": "^DJI",
        "Russell 2000": "^RUT",
        "VIX": "^VIX"
    }

    overview = []
    for name, symbol in indices.items():
        try:
            ticker = yf.Ticker(symbol)
            hist = ticker.history(period="2d", interval="1d")

            if len(hist) < 2:
                continue

            prev = float(hist["Close"].iloc[-2])
            curr = float(hist["Close"].iloc[-1])
            change_pct = ((curr - prev) / prev) * 100 if prev != 0 else 0

            overview.append({
                "name": name,
                "symbol": symbol,
                "value": round(curr, 2),
                "change_pct": round(change_pct, 2),
                "trend": "up" if change_pct > 0 else "down"
            })

        except Exception:
            continue

    return {"indices": overview}
