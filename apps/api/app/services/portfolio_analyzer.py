import yfinance as yf


def get_live_price(symbol: str):
    ticker = yf.Ticker(symbol)

    info = ticker.info

    return info.get("currentPrice", 0)

def analyze_portfolio(positions):
    portfolio = []

    total_value = 0

    for position in positions:
        current_price = get_live_price(
            position.symbol
        )

        invested = (
            position.quantity
            * position.average_price
        )

        current_value = (
            position.quantity
            * current_price
        )

        pnl = (
            current_value
            - invested
        )

        portfolio.append({
            "symbol": position.symbol,
            "quantity": position.quantity,
            "average_price": position.average_price,
            "current_price": current_price,
            "invested": invested,
            "current_value": current_value,
            "pnl": pnl
        })

        total_value += current_value

    return {
       
    "total_value": total_value,
    "positions": portfolio,
    "weights": calculate_weights(
        portfolio,
        total_value
    )
}
    


def calculate_weights(
    positions,
    total_value
):
    weights = []

    for p in positions:
        weight = (
            p["current_value"]
            / total_value
        )

        weights.append({
            "symbol": p["symbol"],
            "weight": round(
                weight * 100,
                2
            )
        })

    return weights