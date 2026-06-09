from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    risk_profile = Column(String, default="medium")  # low / medium / high / aggressive
    investment_goals = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    portfolio_positions = relationship("Portfolio", back_populates="owner", cascade="all, delete")
    watchlist_items = relationship("Watchlist", back_populates="owner", cascade="all, delete")
    alerts = relationship("Alert", back_populates="owner", cascade="all, delete")
    trades = relationship("Trade", back_populates="owner", cascade="all, delete")