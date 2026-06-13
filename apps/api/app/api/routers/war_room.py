from fastapi import APIRouter, Depends, Query, HTTPException
from app.services.ai_war_room import run_war_room
from app.auth.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/war-room", tags=["AI War Room"])

@router.get("/debate/{symbol}")
async def get_ai_debate(symbol: str, current_user: User = Depends(get_current_user)):
    """
    Executes a multi-agent debate (Bull, Bear, Judge) for a given stock symbol.
    """
    if not symbol:
        raise HTTPException(status_code=400, detail="Symbol is required")
        
    try:
        # Run the concurrent agents
        result = await run_war_room(symbol=symbol)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
