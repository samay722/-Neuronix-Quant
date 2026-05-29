from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class PortfolioCreate(BaseModel):
    symbol: str
    quantity: float
    average_price: float
    sector: Optional[str] = None
    notes: Optional[str] = None
    target_price: Optional[float] = None
    stop_loss: Optional[float] = None


class PortfolioResponse(BaseModel):
    id: int
    user_id: int
    symbol: str
    quantity: float
    average_price: float
    sector: Optional[str] = None
    notes: Optional[str] = None
    target_price: Optional[float] = None
    stop_loss: Optional[float] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class PortfolioRequest(BaseModel):
    """Used by the AI portfolio builder endpoint"""
    capital: float
    risk: str  # low / medium / high / aggressive
    horizon: int  # years
    sectors: Optional[list[str]] = None