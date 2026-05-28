from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.portfolio import Portfolio
from app.models.user import User
from app.schemas.portfolio import (
    PortfolioCreate,
    PortfolioResponse,
    PortfolioRequest
)
from app.auth.dependencies import get_current_user
from app.services.portfolio_analyzer import analyze_portfolio
from app.services.ai_portfolio_builder import build_ai_portfolio
from app.services.risk_calculator import get_portfolio_risk
from app.agents.portfolio_agent import run_portfolio_analysis

router = APIRouter(
    prefix="/portfolio",
    tags=["Portfolio"]
)


@router.post("/", response_model=PortfolioResponse)
def add_position(
    data: PortfolioCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Add a new position to portfolio"""
    position = Portfolio(
        user_id=user.id,
        symbol=data.symbol.upper(),
        quantity=data.quantity,
        average_price=data.average_price,
        sector=data.sector,
        notes=data.notes,
        target_price=data.target_price,
        stop_loss=data.stop_loss
    )
    db.add(position)
    db.commit()
    db.refresh(position)
    return position


@router.get("/", response_model=list[PortfolioResponse])
def get_portfolio(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Get all portfolio positions"""
    return db.query(Portfolio).filter(
        Portfolio.user_id == user.id
    ).all()


@router.get("/analyze")
def portfolio_analysis(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Analyze portfolio: live P&L, weights, sector exposure"""
    positions = db.query(Portfolio).filter(
        Portfolio.user_id == user.id
    ).all()
    return analyze_portfolio(positions)


@router.get("/summary")
def portfolio_summary(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """
    Full portfolio summary with:
    - Live P&L per position
    - Portfolio-level risk metrics (VaR, Sharpe, volatility)
    - AI commentary
    """
    positions = db.query(Portfolio).filter(
        Portfolio.user_id == user.id
    ).all()

    if not positions:
        return {"message": "No positions found", "total_value": 0}

    # Get analysis + AI commentary
    full_analysis = run_portfolio_analysis(positions)

    # Get portfolio risk metrics
    weights = full_analysis.get("weights", [])
    risk_metrics = get_portfolio_risk(weights) if weights else {}

    return {
        **full_analysis,
        "portfolio_risk": risk_metrics
    }


@router.post("/ai-build")
def ai_build_portfolio(request: PortfolioRequest):
    """
    Generate an AI-powered portfolio allocation based on
    capital, risk profile, and investment horizon.
    """
    return build_ai_portfolio(
        capital=request.capital,
        risk=request.risk,
        horizon=request.horizon,
        sectors=request.sectors
    )


@router.delete("/{position_id}")
def delete_position(
    position_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    """Delete a portfolio position"""
    position = db.query(Portfolio).filter(
        Portfolio.id == position_id,
        Portfolio.user_id == user.id
    ).first()

    if position:
        db.delete(position)
        db.commit()

    return {"message": "Position deleted", "id": position_id}