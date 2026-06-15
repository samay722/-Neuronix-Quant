def build_portfolio(
        capital: float,
        risk: str,
        horizon: int
):
    if risk.lower() == "low":
        allocation = {
            "SPY": 40,
            "QQQ": 20,
            "BND": 40
        }

    elif risk.lower() == "medium":
        allocation = {
            "AAPL": 20,
            "MSFT": 20,
            "GOOGL": 20,
            "SPY": 20,
            "BND": 20
        }

    else:
        allocation = {
            "NVDA": 30,
            "TSLA": 30,
            "AAPL": 20,
            "MSFT": 20
        }

    portfolio = []

    for stock, weight in allocation.items():
        portfolio.append(
            {
                "symbol": stock,
                "weight": weight,
                "amount":
                    capital * weight / 100
            }
        )

    return {
        "capital": capital,
        "risk": risk,
        "horizon": horizon,
        "portfolio": portfolio
    }