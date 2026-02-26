import psycopg2
import os

passwords = ['0100', 'dualkhata', 'postgres']
users = ['dualkhata', 'postgres']
dbnames = ['dualkhata', 'postgres']
hosts = ['127.0.0.1', 'localhost']

for host in hosts:
    for user in users:
        for dbname in dbnames:
            for pwd in passwords:
                try:
                    conn = psycopg2.connect(
                        host=host,
                        user=user,
                        password=pwd,
                        dbname=dbname,
                        connect_timeout=2
                    )
                    print(f"SUCCESS: host={host}, user={user}, dbname={dbname}, password={pwd}")
                    conn.close()
                except Exception as e:
                    # err = str(e).strip()
                    # print(f"FAIL: host={host}, user={user}, dbname={dbname}, password={pwd} - {err}")
                    pass
