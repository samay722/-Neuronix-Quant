from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.models.alert import Alert
from app.schemas.alert import AlertCreate, AlertResponse
from app.auth.dependencies import get_current_user
from app.services.alert_service import (
    create_alert,
    get_user_alerts,
    delete_alert,
    check_alerts
)

router = APIRouter(
    prefix="/alerts",
    tags=["Price Alerts"]
)


@router.post("/", response_model=AlertResponse)
def add_alert(
    data: AlertCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Create a new price alert"""
    return create_alert(
        db=db,
        user_id=user.id,
        symbol=data.symbol,
        alert_type=data.alert_type,
        target_price=data.target_price,
        percent_change=data.percent_change,
        message=data.message
    )


@router.get("/", response_model=list[AlertResponse])
def list_alerts(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Get all alerts for the current user"""
    return get_user_alerts(db, user.id)


@router.get("/check")
def trigger_check(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Check all active alerts against current market prices"""
    return {
        "triggered": check_alerts(db, user.id)
    }


@router.delete("/{alert_id}")
def remove_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Delete a specific alert"""
    success = delete_alert(db, alert_id, user.id)
    return {
        "success": success,
        "message": "Alert deleted" if success else "Alert not found"
    }
