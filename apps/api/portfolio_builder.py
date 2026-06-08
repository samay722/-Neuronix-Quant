from fastapi import APIRouter

from app.schemas.portfolio import (
    PortfolioRequest
)

from app.services.portfolio_builder import (
    build_portfolio
)

router = APIRouter(
    prefix="/portfolio-builder",
    tags=["Portfolio Builder"]
)


@router.post("/")
def create_portfolio(
        request: PortfolioRequest
):
    return build_portfolio(
        request.capital,
        request.risk,
        request.horizon
    )