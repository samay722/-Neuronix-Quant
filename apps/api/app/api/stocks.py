from fastapi import APIRouter
from app.services.market_data import get_stock_info
from app.services.historical_data import get_historical_data
from app.services.technical_indicators import get_technical_indicators
from app.services.risk_calculator import get_risk_metrics
from app.services.research_report import generate_report
from app.services.market_movers import get_market_movers, get_sector_performance, get_market_overview

router = APIRouter(
    prefix="/stocks",
    tags=["Stocks"]
)


@router.get("/market/overview")
def market_overview():
    """Get current market index levels (S&P, NASDAQ, Dow, VIX)"""
    return get_market_overview()


@router.get("/market/movers")
def market_movers(limit: int = 10):
    """Get top gainers and losers"""
    return get_market_movers(limit)


@router.get("/market/sectors")
def sector_performance():
    """Get sector ETF performance"""
    return get_sector_performance()


@router.get("/{symbol}")
def stock_details(symbol: str):
    """Get stock fundamental data"""
    return get_stock_info(symbol)


@router.get("/{symbol}/history")
def stock_history(
    symbol: str,
    period: str = "1y",
    interval: str = "1d"
):
    """Get historical OHLCV data"""
    return get_historical_data(symbol, period, interval)


@router.get("/{symbol}/technicals")
def stock_technicals(symbol: str):
    """Get technical indicators (RSI, MACD, SMA50/200)"""
    return get_technical_indicators(symbol)


@router.get("/{symbol}/risk")
def stock_risk(symbol: str):
    """Get risk metrics: Beta, Sharpe, VaR, Max Drawdown, Volatility"""
    return get_risk_metrics(symbol)


@router.get("/{symbol}/report")
def stock_report(symbol: str):
    """Get full research report: fundamentals + technicals + sentiment + health score"""
    return generate_report(symbol)