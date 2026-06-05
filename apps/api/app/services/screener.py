import yfinance as yf
from typing import Optional, List


# Default stock universe — S&P 500 major constituents
DEFAULT_UNIVERSE = [
    "AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "META", "TSLA", "BRK-B",
    "UNH", "JNJ", "JPM", "V", "PG", "XOM", "HD", "CVX", "MA", "PFE",
    "ABBV", "KO", "AVGO", "COST", "MCD", "WMT", "BAC", "DIS", "CSCO",
    "ACN", "TMO", "ADBE", "CRM", "LLY", "NFLX", "PEP", "AMGN", "ABT",
    "ORCL", "TXN", "QCOM", "IBM", "INTC", "AMD", "MU", "AMAT", "LRCX",
    "GS", "MS", "BLK", "AXP", "SPGI", "CME", "ICE", "SCHW", "USB",
    "WFC", "C", "PNC", "TFC", "MTB", "KEY", "CMA", "FITB", "HBAN",
    "LMT", "RTX", "BA", "GD", "NOC", "L3H", "HII", "TDG", "TXT",
    "CVS", "MCK", "CAH", "ABC", "CI", "HUM", "MOH", "CNC", "ANTM",
    "SPY", "QQQ", "IWM", "VTI", "BND", "GLD", "SLV", "USO"
]


def screen_stocks(
    symbols: Optional[List[str]] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    min_market_cap: Optional[float] = None,  # billions
    max_pe_ratio: Optional[float] = None,
    min_rsi: Optional[float] = None,
    max_rsi: Optional[float] = None,
    sector: Optional[str] = None,
    min_volume: Optional[int] = None,
    limit: int = 20
) -> list:
    """
    Screen stocks from a universe based on given filters.
    Returns a ranked list of matching stocks.
    """
    universe = symbols if symbols else DEFAULT_UNIVERSE
    results = []

    for sym in universe:
        try:
            ticker = yf.Ticker(sym)
            info = ticker.info

            price = info.get("currentPrice") or info.get("regularMarketPrice")
            market_cap = info.get("marketCap")
            pe_ratio = info.get("trailingPE") or info.get("forwardPE")
            volume = info.get("averageVolume")
            stock_sector = info.get("sector", "")
            company_name = info.get("longName", sym)
            week_52_low = info.get("fiftyTwoWeekLow")
            week_52_high = info.get("fiftyTwoWeekHigh")
            dividend_yield = info.get("dividendYield")
            beta = info.get("beta")

            # Apply filters
            if price is None:
                continue
            if min_price is not None and price < min_price:
                continue
            if max_price is not None and price > max_price:
                continue
            if min_market_cap is not None and (market_cap is None or market_cap < min_market_cap * 1e9):
                continue
            if max_pe_ratio is not None and pe_ratio is not None and pe_ratio > max_pe_ratio:
                continue
            if sector and sector.lower() not in (stock_sector or "").lower():
                continue
            if min_volume is not None and (volume is None or volume < min_volume):
                continue

            results.append({
                "symbol": sym,
                "company_name": company_name,
                "price": price,
                "market_cap": market_cap,
                "market_cap_b": round(market_cap / 1e9, 2) if market_cap else None,
                "pe_ratio": round(pe_ratio, 2) if pe_ratio else None,
                "sector": stock_sector,
                "volume": volume,
                "week_52_low": week_52_low,
                "week_52_high": week_52_high,
                "dividend_yield": round(dividend_yield * 100, 2) if dividend_yield else None,
                "beta": round(beta, 3) if beta else None,
            })

            if len(results) >= limit:
                break

        except Exception:
            continue

    # Sort by market cap descending
    results.sort(key=lambda x: x.get("market_cap") or 0, reverse=True)
    return results[:limit]
