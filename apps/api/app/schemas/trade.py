from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TradeCreate(BaseModel):
    symbol: str
    action: str  # buy / sell
    quantity: float
    price: float
    fees: Optional[float] = 0.0
    notes: Optional[str] = None
    sector: Optional[str] = None
    strategy: Optional[str] = None


class TradeResponse(BaseModel):
    id: int
    user_id: int
    symbol: str
    action: str
    quantity: float
    price: float
    fees: float
    notes: Optional[str] = None
    sector: Optional[str] = None
    strategy: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TradeAnalytics(BaseModel):
    total_trades: int
    buy_trades: int
    sell_trades: int
    total_invested: float
    total_realized_pnl: float
    win_rate: float
    avg_trade_size: float
    most_traded_symbol: Optional[str] = None
