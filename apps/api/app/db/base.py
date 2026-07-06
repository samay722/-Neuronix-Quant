# Import Base and all models so SQLAlchemy discovers them for create_all()
from app.db.database import Base
from app.models.user import User
from app.models.portfolio import Portfolio
from app.models.watchlist import Watchlist
from app.models.alert import Alert
from app.models.trade import Trade

__all__ = ["Base", "User", "Portfolio", "Watchlist", "Alert", "Trade"]