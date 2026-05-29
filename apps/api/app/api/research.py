from fastapi import APIRouter

from app.services.research_report import (
    generate_report
)

router = APIRouter(
    prefix="/research",
    tags=["Research"]
)


@router.get("/{symbol}")
def research_report(
        symbol: str
):
    return generate_report(
        symbol
    )