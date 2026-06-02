from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

# DB setup
from app.db.database import engine
from app.db import base  # Import base to trigger all model registrations

# Routers
from app.api.auth import router as auth_router
from app.api.stocks import router as stock_router
from app.api.watchlist import router as watchlist_router
from app.api.portfolio import router as portfolio_router
from app.api.news import router as news_router
from app.api.analysis import router as analysis_router
from app.api.research import router as research_router
from app.api.copilot import router as copilot_router
from app.api.rag import router as rag_router
from app.api.alerts import router as alerts_router
from app.api.trades import router as trades_router
from app.api.screener import router as screener_router
from app.api.backtest import router as backtest_router
from app.api.ws_market import router as ws_router
from app.api.routers import alt_data, war_room
from app.api.options import router as options_router
from app.api.radar import router as radar_router
from app.api.macro import router as macro_router
from app.api.earnings import router as earnings_router
from app.api.phase2 import twin_router as phase2_twin_router, copilot_router as phase2_copilot_router, research_router as phase2_research_router, events_router as phase2_events_router
from app.api.reports import router as reports_router

# Create all database tables
base.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Neuronix Quant API",
    version="2.0.0",
    description="AI-Powered Investment Intelligence Platform — Complete Edition",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
if os.getenv("APP_ENV") == "production":
    origins = ["*"] # Adjust to specific domains in strict production

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === Register All Routers ===
# Auth
app.include_router(auth_router)

# Market Data
app.include_router(stock_router)
app.include_router(news_router)
app.include_router(alt_data.router)
app.include_router(options_router)
app.include_router(radar_router)
app.include_router(macro_router)
app.include_router(earnings_router)

# Phase 2 — AI Deep Features
app.include_router(phase2_twin_router)
app.include_router(phase2_copilot_router)
app.include_router(phase2_research_router)
app.include_router(phase2_events_router)

# Phase 3 — Premium Features
app.include_router(reports_router)

# User Features
app.include_router(watchlist_router)
app.include_router(portfolio_router)
app.include_router(alerts_router)
app.include_router(trades_router)

# AI & Analysis
app.include_router(analysis_router)
app.include_router(research_router)
app.include_router(copilot_router)
app.include_router(screener_router)
app.include_router(rag_router)
app.include_router(war_room.router)
app.include_router(backtest_router)

# WebSocket
app.include_router(ws_router)


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Welcome to Neuronix Quant API v2.0",
        "version": "2.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
        "features": [
            "AI Copilot with multi-agent routing",
            "Real-time stock data & technicals",
            "Portfolio management with live P&L",
            "AI-powered portfolio builder",
            "Stock screener with multi-filters",
            "Price alerts",
            "Trade journal with P&L analytics",
            "Risk metrics (Beta, Sharpe, VaR, Drawdown)",
            "News sentiment analysis",
            "RAG document Q&A"
        ]
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "Neuronix Quant API",
        "version": "2.0.0"
    }