from app.services.risk_calculator import get_risk_metrics


def run(symbol: str) -> dict:
    """Real risk analysis using statistical calculations"""
    return get_risk_metrics(symbol)