import psycopg2
conn = psycopg2.connect(dbname='neuronix', user='postgres', password='samay', host='localhost')
cur = conn.cursor()
cur.execute("SELECT tablename FROM pg_tables WHERE schemaname='public'")
tables = [r[0] for r in cur.fetchall()]
print('Tables:', tables)
for table in tables:
    cur.execute(f"SELECT column_name FROM information_schema.columns WHERE table_name='{table}'")
    cols = [r[0] for r in cur.fetchall()]
    print(f"  {table}: {cols}")
cur.close()
conn.close()
