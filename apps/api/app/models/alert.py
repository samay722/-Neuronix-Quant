from sqlalchemy import Column, Integer, Float, ForeignKey, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    symbol = Column(String, nullable=False, index=True)
    alert_type = Column(String, nullable=False)  # price_above, price_below, percent_change, rsi_overbought, rsi_oversold
    target_price = Column(Float, nullable=True)
    percent_change = Column(Float, nullable=True)
    message = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    triggered_at = Column(DateTime, nullable=True)

    # Relationship
    owner = relationship("User", back_populates="alerts")
