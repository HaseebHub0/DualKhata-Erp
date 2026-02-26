import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

try:
    conn = psycopg2.connect(
        host='127.0.0.1',
        user='postgres',
        password='0100',
        dbname='postgres'
    )
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cur = conn.cursor()
    
    # Create database if not exists
    cur.execute("SELECT 1 FROM pg_database WHERE datname = 'dualkhata';")
    exists = cur.fetchone()
    if not exists:
        cur.execute("CREATE DATABASE dualkhata;")
        print("Database 'dualkhata' created.")
    else:
        print("Database 'dualkhata' already exists.")
        
    # Create user if not exists
    cur.execute("SELECT 1 FROM pg_roles WHERE rolname = 'dualkhata';")
    user_exists = cur.fetchone()
    if not user_exists:
        cur.execute("CREATE USER dualkhata WITH PASSWORD '0100';")
        print("User 'dualkhata' created.")
    else:
        cur.execute("ALTER USER dualkhata WITH PASSWORD '0100';")
        print("User 'dualkhata' password updated.")
        
    cur.execute("ALTER DATABASE dualkhata OWNER TO dualkhata;")
    print("Database owner set to dualkhata.")
    
    # Also need permissions on schema public
    # First connect to dualkhata database to alter its public schema
    cur.close()
    conn.close()
    
    conn = psycopg2.connect(
        host='127.0.0.1',
        user='postgres',
        password='0100',
        dbname='dualkhata'
    )
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cur = conn.cursor()
    cur.execute("ALTER SCHEMA public OWNER TO dualkhata;")
    cur.execute("GRANT ALL ON SCHEMA public TO dualkhata;")
    print("Schema public owner set to dualkhata and privileges granted.")
    
    cur.close()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
