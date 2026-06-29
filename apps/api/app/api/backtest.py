"""
Backtesting API endpoints
"""
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Literal, Optional
from app.services.backtesting import run_backtest

router = APIRouter(
    prefix="/backtest",
    tags=["Backtesting"]
)


class BacktestRequest(BaseModel):
    symbol: str
    strategy: Literal["ma_crossover", "rsi", "buy_hold"] = "ma_crossover"
    start: str = "2020-01-01"
    end: str = "2024-12-31"
    initial_capital: float = 10000.0
    fast_period: Optional[int] = 20
    slow_period: Optional[int] = 50
    rsi_period: Optional[int] = 14
    rsi_oversold: Optional[int] = 30
    rsi_overbought: Optional[int] = 70


@router.post("/run")
def backtest_strategy(request: BacktestRequest):
    """
    Run a backtest for a given symbol and strategy.
    Strategies: ma_crossover | rsi | buy_hold
    """
    return run_backtest(
        symbol=request.symbol.upper(),
        strategy=request.strategy,
        start=request.start,
        end=request.end,
        initial_capital=request.initial_capital,
        fast_period=request.fast_period or 20,
        slow_period=request.slow_period or 50,
        rsi_period=request.rsi_period or 14,
        rsi_oversold=request.rsi_oversold or 30,
        rsi_overbought=request.rsi_overbought or 70,
    )


@router.get("/strategies")
def list_strategies():
    """List all available backtest strategies"""
    return {
        "strategies": [
            {
                "id": "ma_crossover",
                "name": "Moving Average Crossover",
                "description": "Buy when fast MA crosses above slow MA; sell when below.",
                "params": ["fast_period", "slow_period"]
            },
            {
                "id": "rsi",
                "name": "RSI Mean Reversion",
                "description": "Buy when RSI is oversold; sell when overbought.",
                "params": ["rsi_period", "rsi_oversold", "rsi_overbought"]
            },
            {
                "id": "buy_hold",
                "name": "Buy & Hold",
                "description": "Buy on day 1 and hold until end date. Benchmark strategy.",
                "params": []
            }
        ]
    }
