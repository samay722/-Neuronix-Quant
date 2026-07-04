from pydantic import BaseModel
from typing import Optional, List


class ScreenerFilters(BaseModel):
    symbols: Optional[List[str]] = None  # If None, uses default S&P500 universe
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    min_market_cap: Optional[float] = None  # In billions
    max_pe_ratio: Optional[float] = None
    min_rsi: Optional[float] = None
    max_rsi: Optional[float] = None
    sector: Optional[str] = None
    min_volume: Optional[int] = None
    min_health_score: Optional[int] = None
    limit: Optional[int] = 20
