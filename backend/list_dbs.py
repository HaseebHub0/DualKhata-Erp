import psycopg2

try:
    conn = psycopg2.connect(
        host='127.0.0.1',
        user='postgres',
        password='0100',
        dbname='postgres'
    )
    cur = conn.cursor()
    cur.execute("SELECT datname FROM pg_database WHERE datistemplate = false;")
    dbs = cur.fetchall()
    print("Databases found:")
    for db in dbs:
        print(f" - {db[0]}")
    cur.close()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
