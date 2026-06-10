import yfinance as yf
import numpy as np
import pandas as pd


def get_risk_metrics(symbol: str) -> dict:
    """
    Calculate comprehensive risk metrics for a stock:
    - Beta (vs S&P 500)
    - Annualized Volatility
    - Sharpe Ratio
    - Max Drawdown
    - Value at Risk (VaR) at 95% and 99%
    """
    try:
        # Download 2 years of data for statistical significance
        stock_df = yf.download(symbol, period="2y", interval="1d", progress=False)
        spy_df = yf.download("SPY", period="2y", interval="1d", progress=False)

        if stock_df.empty or spy_df.empty:
            return _empty_risk_metrics(symbol)

        # Align dates
        stock_returns = stock_df["Close"].pct_change().dropna()
        spy_returns = spy_df["Close"].pct_change().dropna()

        # Align both series on common dates
        common_dates = stock_returns.index.intersection(spy_returns.index)
        stock_r = stock_returns.loc[common_dates].values.flatten()
        spy_r = spy_returns.loc[common_dates].values.flatten()

        # Beta
        cov_matrix = np.cov(stock_r, spy_r)
        beta = float(cov_matrix[0][1] / cov_matrix[1][1]) if cov_matrix[1][1] != 0 else 1.0

        # Annualized Volatility (252 trading days)
        volatility = float(np.std(stock_r) * np.sqrt(252) * 100)

        # Sharpe Ratio (risk-free rate ~5.25%)
        risk_free_daily = 0.0525 / 252
        excess_returns = stock_r - risk_free_daily
        sharpe = float(np.mean(excess_returns) / np.std(excess_returns) * np.sqrt(252)) if np.std(excess_returns) != 0 else 0.0

        # Max Drawdown
        close_prices = stock_df["Close"].values.flatten()
        cumulative = (1 + np.array(stock_r)).cumprod()
        rolling_max = np.maximum.accumulate(cumulative)
        drawdowns = (cumulative - rolling_max) / rolling_max
        max_drawdown = float(np.min(drawdowns) * 100)

        # Value at Risk (VaR) — historical simulation
        var_95 = float(np.percentile(stock_r, 5) * 100)
        var_99 = float(np.percentile(stock_r, 1) * 100)

        # Classify risk level
        if abs(beta) < 0.8 and volatility < 15:
            risk_level = "Low"
        elif abs(beta) < 1.2 and volatility < 25:
            risk_level = "Medium"
        elif abs(beta) < 1.8 and volatility < 40:
            risk_level = "High"
        else:
            risk_level = "Very High"

        return {
            "symbol": symbol,
            "beta": round(beta, 3),
            "volatility_annualized_pct": round(volatility, 2),
            "sharpe_ratio": round(sharpe, 3),
            "max_drawdown_pct": round(max_drawdown, 2),
            "var_95_pct": round(var_95, 3),
            "var_99_pct": round(var_99, 3),
            "risk_level": risk_level,
            "data_period": "2 years"
        }

    except Exception as e:
        return _empty_risk_metrics(symbol, error=str(e))


def _empty_risk_metrics(symbol: str, error: str = "Data unavailable") -> dict:
    return {
        "symbol": symbol,
        "beta": None,
        "volatility_annualized_pct": None,
        "sharpe_ratio": None,
        "max_drawdown_pct": None,
        "var_95_pct": None,
        "var_99_pct": None,
        "risk_level": "Unknown",
        "error": error
    }


def get_portfolio_risk(positions: list) -> dict:
    """
    Calculate portfolio-level risk metrics.
    positions: list of dicts with 'symbol' and 'weight' keys
    """
    try:
        symbols = [p["symbol"] for p in positions]
        weights = np.array([p["weight"] / 100 for p in positions])

        # Download returns for all symbols
        data = yf.download(symbols, period="1y", interval="1d", progress=False)["Close"]

        if data.empty:
            return {"error": "No data available for portfolio risk"}

        returns = data.pct_change().dropna()

        # Portfolio return (annualized)
        mean_returns = returns.mean()
        portfolio_return = float(np.dot(weights, mean_returns) * 252 * 100)

        # Portfolio volatility
        cov_matrix = returns.cov() * 252
        portfolio_variance = float(np.dot(weights.T, np.dot(cov_matrix.values, weights)))
        portfolio_volatility = float(np.sqrt(portfolio_variance) * 100)

        # Portfolio Sharpe
        risk_free = 5.25
        portfolio_sharpe = float((portfolio_return - risk_free) / portfolio_volatility) if portfolio_volatility != 0 else 0.0

        # Portfolio VaR (95%)
        portfolio_returns_series = returns.dot(weights)
        portfolio_var_95 = float(np.percentile(portfolio_returns_series, 5) * 100)

        return {
            "portfolio_annual_return_pct": round(portfolio_return, 2),
            "portfolio_volatility_pct": round(portfolio_volatility, 2),
            "portfolio_sharpe_ratio": round(portfolio_sharpe, 3),
            "portfolio_var_95_pct": round(portfolio_var_95, 3),
        }

    except Exception as e:
        return {"error": str(e)}
