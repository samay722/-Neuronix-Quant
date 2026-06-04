import pandas as pd
import yfinance as yf
import ta


def get_technical_indicators(
        symbol: str
):
    df = yf.download(
        symbol,
        period="1y"
    )

    if df.empty:
        return {}

    df["RSI"] = ta.momentum.RSIIndicator(
        close=df["Close"]
    ).rsi()

    df["SMA50"] = ta.trend.SMAIndicator(
        close=df["Close"],
        window=50
    ).sma_indicator()

    df["SMA200"] = ta.trend.SMAIndicator(
        close=df["Close"],
        window=200
    ).sma_indicator()

    df["MACD"] = ta.trend.MACD(
        close=df["Close"]
    ).macd()

    latest = df.iloc[-1]

    return {
        "symbol": symbol,
        "price": float(latest["Close"]),
        "rsi": float(latest["RSI"]),
        "sma50": float(latest["SMA50"]),
        "sma200": float(latest["SMA200"]),
        "macd": float(latest["MACD"])
    }