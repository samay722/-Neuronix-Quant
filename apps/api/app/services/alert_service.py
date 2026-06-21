from datetime import datetime
from sqlalchemy.orm import Session
from app.models.alert import Alert
from app.services.market_data import get_stock_info


def create_alert(
    db: Session,
    user_id: int,
    symbol: str,
    alert_type: str,
    target_price: float = None,
    percent_change: float = None,
    message: str = None
) -> Alert:
    """Create a new price alert"""
    alert = Alert(
        user_id=user_id,
        symbol=symbol.upper(),
        alert_type=alert_type,
        target_price=target_price,
        percent_change=percent_change,
        message=message,
        is_active=True
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert


def get_user_alerts(db: Session, user_id: int) -> list:
    """Get all alerts for a user"""
    return db.query(Alert).filter(
        Alert.user_id == user_id
    ).order_by(Alert.created_at.desc()).all()


def delete_alert(db: Session, alert_id: int, user_id: int) -> bool:
    """Delete a specific alert"""
    alert = db.query(Alert).filter(
        Alert.id == alert_id,
        Alert.user_id == user_id
    ).first()
    if alert:
        db.delete(alert)
        db.commit()
        return True
    return False


def check_alerts(db: Session, user_id: int) -> list:
    """
    Check all active alerts against current market data.
    Returns list of triggered alerts.
    """
    active_alerts = db.query(Alert).filter(
        Alert.user_id == user_id,
        Alert.is_active == True
    ).all()

    triggered = []

    for alert in active_alerts:
        try:
            info = get_stock_info(alert.symbol)
            current_price = info.get("price")

            if current_price is None:
                continue

            is_triggered = False

            if alert.alert_type == "price_above":
                is_triggered = current_price >= alert.target_price

            elif alert.alert_type == "price_below":
                is_triggered = current_price <= alert.target_price

            elif alert.alert_type == "percent_change":
                # Check against target reference price
                if alert.target_price:
                    change_pct = ((current_price - alert.target_price) / alert.target_price) * 100
                    is_triggered = abs(change_pct) >= abs(alert.percent_change or 5)

            if is_triggered:
                alert.is_active = False
                alert.triggered_at = datetime.utcnow()
                db.commit()
                triggered.append({
                    "alert_id": alert.id,
                    "symbol": alert.symbol,
                    "alert_type": alert.alert_type,
                    "target_price": alert.target_price,
                    "current_price": current_price,
                    "message": alert.message or f"{alert.symbol} alert triggered!",
                    "triggered_at": alert.triggered_at.isoformat()
                })

        except Exception:
            continue

    return triggered
