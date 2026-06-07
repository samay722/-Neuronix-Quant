"""Fix database schema - add missing columns to users table and create all tables."""
import psycopg2
import os
from dotenv import load_dotenv

load_dotenv()

DB_URL = os.getenv("DATABASE_URL", "postgresql://postgres:samay@localhost:5432/neuronix")
# Parse connection params
import re
match = re.match(r"postgresql://(\w+):(.+)@([\w.]+):(\d+)/(\w+)", DB_URL)
user, password, host, port, dbname = match.groups()

conn = psycopg2.connect(dbname=dbname, user=user, password=password, host=host, port=int(port))
conn.autocommit = True
cur = conn.cursor()

alterations = [
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS risk_profile VARCHAR DEFAULT 'medium'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS investment_goals VARCHAR",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW()",
]

print("Fixing users table...")
for sql in alterations:
    cur.execute(sql)
    print(f"  OK: {sql[:70]}")

# Verify
cur.execute("SELECT column_name FROM information_schema.columns WHERE table_name='users'")
cols = [r[0] for r in cur.fetchall()]
print(f"\nFinal users columns: {cols}")

cur.close()
conn.close()
print("\nDone!")
