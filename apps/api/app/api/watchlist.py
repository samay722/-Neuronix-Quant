from fastapi import APIRouter
from fastapi import Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.watchlist import Watchlist
from app.schemas.watchlist import (
    WatchlistCreate,
    WatchlistResponse
)
from app.auth.dependencies import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/watchlist",
    tags=["Watchlist"]
)

@router.post(
    "/",
    response_model=WatchlistResponse
)
def add_to_watchlist(
    data: WatchlistCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    item = Watchlist(
        user_id=user.id,
        symbol=data.symbol.upper()
    )

    db.add(item)
    db.commit()
    db.refresh(item)

    return item

@router.get(
    "/",
    response_model=list[WatchlistResponse]
)
def get_watchlist(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return db.query(
        Watchlist
    ).filter(
        Watchlist.user_id == user.id
    ).all()

@router.delete("/{symbol}")
def remove_watchlist(
    symbol: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    item = db.query(
        Watchlist
    ).filter(
        Watchlist.user_id == user.id,
        Watchlist.symbol == symbol.upper()
    ).first()

    if item:
        db.delete(item)
        db.commit()

    return {
        "message": "Removed successfully"
    }