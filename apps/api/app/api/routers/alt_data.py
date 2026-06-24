from fastapi import APIRouter, Depends
from typing import List
from app.services.alt_data_service import get_simulated_insider_trades
from app.auth.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/alt-data", tags=["Alternative Data"])

@router.get("/insider/congress")
async def get_congress_trades(limit: int = 50, current_user: User = Depends(get_current_user)):
    """Get latest Congress insider trades."""
    return get_simulated_insider_trades(trade_type="congress", limit=limit)

@router.get("/insider/corporate")
async def get_corporate_trades(limit: int = 50, current_user: User = Depends(get_current_user)):
    """Get latest Corporate insider trades."""
    return get_simulated_insider_trades(trade_type="corporate", limit=limit)
