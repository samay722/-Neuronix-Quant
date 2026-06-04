from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database import get_db
from app.models.user import User
from app.schemas.trade import TradeCreate, TradeResponse
from app.auth.dependencies import get_current_user
from app.services.trade_journal import (
    add_trade,
    get_trades,
    delete_trade,
    get_trade_analytics
)

router = APIRouter(
    prefix="/trades",
    tags=["Trade Journal"]
)


@router.post("/", response_model=TradeResponse)
def log_trade(
    data: TradeCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Log a new trade (buy or sell)"""
    return add_trade(
        db=db,
        user_id=user.id,
        symbol=data.symbol,
        action=data.action,
        quantity=data.quantity,
        price=data.price,
        fees=data.fees,
        notes=data.notes,
        sector=data.sector,
        strategy=data.strategy
    )


@router.get("/", response_model=list[TradeResponse])
def get_trade_history(
    symbol: Optional[str] = Query(None, description="Filter by symbol"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Get trade history, optionally filtered by symbol"""
    return get_trades(db, user.id, symbol)


@router.get("/analytics")
def trade_analytics(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Get comprehensive P&L analytics and performance metrics"""
    return get_trade_analytics(db, user.id)


@router.delete("/{trade_id}")
def remove_trade(
    trade_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Delete a trade record"""
    success = delete_trade(db, trade_id, user.id)
    return {
        "success": success,
        "message": "Trade deleted" if success else "Trade not found"
    }
