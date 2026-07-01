from app.db.database import SessionLocal
from app.models.user import User

try:
    db = SessionLocal()
    # Try querying existing email
    user = db.query(User).filter(User.email == "test@example.com").first()
    print("Query success", user)
    db.close()
except Exception as e:
    import traceback
    traceback.print_exc()
