from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Float

from app.db.database import Base


class Stock(Base):
    __tablename__ = "stocks"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    symbol = Column(
        String,
        unique=True,
        index=True
    )

    company_name = Column(
        String
    )

    exchange = Column(
        String
    )

    sector = Column(
        String
    )

    industry = Column(
        String
    )

    market_cap = Column(
        Float
    )