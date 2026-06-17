import yfinance as yf


def get_historical_data(
        symbol: str,
        period: str = "1y",
        interval: str = "1d"
):
    ticker = yf.Ticker(symbol)

    df = ticker.history(
        period=period,
        interval=interval
    )

    if df.empty:
        return []

    df = df.reset_index()

    data = []

    for _, row in df.iterrows():
        data.append({
            "date": str(row["Date"]),
            "open": float(row["Open"]),
            "high": float(row["High"]),
            "low": float(row["Low"]),
            "close": float(row["Close"]),
            "volume": int(row["Volume"])
        })

    return data