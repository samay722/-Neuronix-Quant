from fastapi import APIRouter
from app.schemas.screener import ScreenerFilters
from app.services.screener import screen_stocks

router = APIRouter(
    prefix="/screener",
    tags=["Stock Screener"]
)


@router.post("/")
def run_screener(filters: ScreenerFilters):
    """
    Screen stocks based on provided filters.
    If no symbols provided, screens from the S&P 500 major constituents universe.
    """
    results = screen_stocks(
        symbols=filters.symbols,
        min_price=filters.min_price,
        max_price=filters.max_price,
        min_market_cap=filters.min_market_cap,
        max_pe_ratio=filters.max_pe_ratio,
        min_rsi=filters.min_rsi,
        max_rsi=filters.max_rsi,
        sector=filters.sector,
        min_volume=filters.min_volume,
        limit=filters.limit or 20
    )

    return {
        "count": len(results),
        "results": results
    }


@router.get("/universe")
def get_universe():
    """Get the default stock universe used by the screener"""
    from app.services.screener import DEFAULT_UNIVERSE
    return {
        "count": len(DEFAULT_UNIVERSE),
        "symbols": DEFAULT_UNIVERSE
    }
