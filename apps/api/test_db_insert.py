from app.db.database import SessionLocal
from app.models.user import User
from app.auth.security import hash_password

try:
    db = SessionLocal()
    db_user = User(
        username="test2",
        email="test2@example.com",
        hashed_password=hash_password("password123")
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    print("Insertion success!", db_user.id)
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
