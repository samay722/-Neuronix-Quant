from fastapi import APIRouter
from app.services.health_service import (
    calculate_stock_score
)

router = APIRouter(
    prefix="/analysis",
    tags=["Analysis"]
)


@router.get("/{symbol}/score")
def stock_score(symbol: str):
    return calculate_stock_score(
        symbol
    )