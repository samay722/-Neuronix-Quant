from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AlertCreate(BaseModel):
    symbol: str
    alert_type: str  # price_above / price_below / percent_change / rsi_overbought / rsi_oversold
    target_price: Optional[float] = None
    percent_change: Optional[float] = None
    message: Optional[str] = None


class AlertResponse(BaseModel):
    id: int
    user_id: int
    symbol: str
    alert_type: str
    target_price: Optional[float] = None
    percent_change: Optional[float] = None
    message: Optional[str] = None
    is_active: bool
    created_at: Optional[datetime] = None
    triggered_at: Optional[datetime] = None

    class Config:
        from_attributes = True
