"""
Celery background tasks for Neuronix Quant.
"""
from app.workers.celery_app import celery_app
from app.db.database import SessionLocal
import logging

logger = logging.getLogger(__name__)


@celery_app.task(bind=True, name="app.workers.tasks.check_all_alerts")
def check_all_alerts(self):
    """
    Check all active price alerts against current market prices.
    Marks triggered alerts and logs notifications.
    """
    from app.models.alert import Alert
    from app.services.market_data import get_stock_info

    db = SessionLocal()
    triggered = []

    try:
        active_alerts = db.query(Alert).filter(Alert.is_active == True).all()
        logger.info(f"Checking {len(active_alerts)} active alerts...")

        for alert in active_alerts:
            try:
                data = get_stock_info(alert.symbol)
                current_price = data.get("price")
                if current_price is None:
                    continue

                fired = False

                if alert.alert_type == "price_above" and alert.target_price:
                    fired = current_price >= alert.target_price

                elif alert.alert_type == "price_below" and alert.target_price:
                    fired = current_price <= alert.target_price

                elif alert.alert_type == "percent_change" and alert.target_price and alert.percent_change:
                    change_pct = abs((current_price - alert.target_price) / alert.target_price * 100)
                    fired = change_pct >= alert.percent_change

                if fired:
                    alert.is_active = False
                    db.commit()
                    triggered.append({
                        "symbol": alert.symbol,
                        "alert_type": alert.alert_type,
                        "target_price": alert.target_price,
                        "current_price": current_price,
                    })
                    logger.info(f"🔔 Alert triggered: {alert.symbol} @ {current_price}")

            except Exception as e:
                logger.warning(f"Alert check failed for {alert.symbol}: {e}")

        return {
            "checked": len(active_alerts),
            "triggered": len(triggered),
            "details": triggered,
        }

    finally:
        db.close()


@celery_app.task(bind=True, name="app.workers.tasks.refresh_market_data")
def refresh_market_data(self):
    """
    Refresh and cache market overview data.
    Currently logs; in production, push to Redis cache.
    """
    from app.services.market_movers import get_market_overview
    try:
        data = get_market_overview()
        indices = data.get("indices", [])
        logger.info(f"Market refresh complete. Indices: {[i['name'] for i in indices]}")
        return {"status": "ok", "indices_count": len(indices)}
    except Exception as e:
        logger.error(f"Market refresh failed: {e}")
        return {"status": "error", "error": str(e)}


@celery_app.task(bind=True, name="app.workers.tasks.generate_stock_report")
def generate_stock_report(self, symbol: str):
    """
    Generate a full research report for a symbol (can be triggered on demand).
    """
    from app.services.research_report import generate_report
    try:
        report = generate_report(symbol.upper())
        logger.info(f"Report generated for {symbol}")
        return {"status": "ok", "symbol": symbol, "report": report}
    except Exception as e:
        logger.error(f"Report generation failed for {symbol}: {e}")
        return {"status": "error", "error": str(e)}
