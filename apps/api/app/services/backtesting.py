"""
Backtesting Engine — Neuronix Quant
Supports moving-average crossover, RSI mean-reversion, and custom buy-hold strategies.
Returns equity curve, trade log, Sharpe ratio, drawdown, CAGR, and win rate.
"""
from __future__ import annotations
import pandas as pd
import numpy as np
import yfinance as yf
from typing import Literal


def _download(symbol: str, start: str, end: str) -> pd.DataFrame:
    df = yf.download(symbol, start=start, end=end, auto_adjust=True, progress=False)
    if df.empty:
        raise ValueError(f"No data returned for {symbol}")
    return df


def _sharpe(returns: pd.Series, risk_free: float = 0.05) -> float:
    excess = returns - risk_free / 252
    std = excess.std()
    if std == 0:
        return 0.0
    return float(round((excess.mean() / std) * np.sqrt(252), 4))


def _max_drawdown(equity: pd.Series) -> float:
    peak = equity.cummax()
    dd = (equity - peak) / peak
    return float(round(dd.min() * 100, 4))


def _cagr(equity: pd.Series, years: float) -> float:
    if years <= 0 or equity.iloc[0] == 0:
        return 0.0
    return float(round(((equity.iloc[-1] / equity.iloc[0]) ** (1 / years) - 1) * 100, 4))


# ─── Strategies ───────────────────────────────────────────────────────────────

def _strategy_ma_crossover(df: pd.DataFrame, fast: int = 20, slow: int = 50) -> pd.Series:
    """Buy when fast-MA crosses above slow-MA; sell when it crosses below."""
    close = df["Close"].squeeze()
    fast_ma = close.rolling(fast).mean()
    slow_ma = close.rolling(slow).mean()
    signal = (fast_ma > slow_ma).astype(int)
    return signal.shift(1).fillna(0)  # shift to avoid look-ahead


def _strategy_rsi(df: pd.DataFrame, period: int = 14, oversold: int = 30, overbought: int = 70) -> pd.Series:
    """Buy when RSI < oversold; sell when RSI > overbought."""
    close = df["Close"].squeeze()
    delta = close.diff()
    gain = delta.clip(lower=0).rolling(period).mean()
    loss = (-delta.clip(upper=0)).rolling(period).mean()
    rs = gain / loss.replace(0, np.nan)
    rsi = 100 - 100 / (1 + rs)

    position = pd.Series(0, index=rsi.index)
    holding = False
    for i in range(len(rsi)):
        val = rsi.iloc[i]
        if pd.isna(val):
            continue
        if val < oversold and not holding:
            holding = True
        elif val > overbought and holding:
            holding = False
        position.iloc[i] = int(holding)

    return position.shift(1).fillna(0)


def _strategy_buy_hold(df: pd.DataFrame) -> pd.Series:
    return pd.Series(1, index=df.index)


# ─── Core backtest runner ──────────────────────────────────────────────────────

def run_backtest(
    symbol: str,
    strategy: Literal["ma_crossover", "rsi", "buy_hold"] = "ma_crossover",
    start: str = "2020-01-01",
    end: str = "2024-12-31",
    initial_capital: float = 10_000.0,
    fast_period: int = 20,
    slow_period: int = 50,
    rsi_period: int = 14,
    rsi_oversold: int = 30,
    rsi_overbought: int = 70,
) -> dict:
    """
    Run a backtest for a given symbol, strategy, and date range.
    Returns equity curve, trade log, and performance metrics.
    """
    df = _download(symbol, start, end)

    # Select strategy
    if strategy == "ma_crossover":
        signals = _strategy_ma_crossover(df, fast=fast_period, slow=slow_period)
        strategy_name = f"MA Crossover ({fast_period}/{slow_period})"
    elif strategy == "rsi":
        signals = _strategy_rsi(df, period=rsi_period, oversold=rsi_oversold, overbought=rsi_overbought)
        strategy_name = f"RSI Mean Reversion ({rsi_period}, {rsi_oversold}/{rsi_overbought})"
    else:
        signals = _strategy_buy_hold(df)
        strategy_name = "Buy & Hold"

    close = df["Close"].squeeze()
    daily_returns = close.pct_change().fillna(0)
    strategy_returns = signals * daily_returns

    # Equity curves
    equity = (1 + strategy_returns).cumprod() * initial_capital
    bh_equity = (1 + daily_returns).cumprod() * initial_capital

    # Trade log
    position_changes = signals.diff().fillna(0)
    trades = []
    buy_price = None
    buy_date = None

    for date, chg in position_changes.items():
        price = float(close.loc[date])
        if chg > 0:
            buy_price = price
            buy_date = str(date.date())
        elif chg < 0 and buy_price is not None:
            pnl_pct = round((price - buy_price) / buy_price * 100, 4)
            trades.append({
                "entry_date": buy_date,
                "exit_date": str(date.date()),
                "entry_price": round(buy_price, 4),
                "exit_price": round(price, 4),
                "pnl_pct": pnl_pct,
                "result": "Win" if pnl_pct > 0 else "Loss",
            })
            buy_price = None

    # Performance metrics
    years = (pd.to_datetime(end) - pd.to_datetime(start)).days / 365.25
    final_equity = float(equity.iloc[-1])
    total_return = round((final_equity - initial_capital) / initial_capital * 100, 4)
    wins = [t for t in trades if t["result"] == "Win"]
    win_rate = round(len(wins) / len(trades) * 100, 2) if trades else 0.0

    # Equity curve for charting (sampled to ~200 points)
    sample_step = max(1, len(equity) // 200)
    equity_chart = [
        {"date": str(d.date()), "value": round(float(v), 2), "bh": round(float(b), 2)}
        for d, v, b in zip(equity.index[::sample_step], equity.iloc[::sample_step], bh_equity.iloc[::sample_step])
    ]

    return {
        "symbol": symbol,
        "strategy": strategy_name,
        "start": start,
        "end": end,
        "initial_capital": initial_capital,
        "final_equity": round(final_equity, 2),
        "total_return_pct": total_return,
        "cagr_pct": _cagr(equity, years),
        "sharpe_ratio": _sharpe(strategy_returns),
        "max_drawdown_pct": _max_drawdown(equity),
        "total_trades": len(trades),
        "win_rate_pct": win_rate,
        "trades": trades[:50],  # return up to 50 trades
        "equity_curve": equity_chart,
    }
