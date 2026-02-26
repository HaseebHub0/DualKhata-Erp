import os
import django
from django.conf import settings

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'dualkhata.settings.dev')
# Use IPv4 instead of IPv6 (avoiding localhost which might resolve to ::1)
os.environ.setdefault('POSTGRES_HOST', '127.0.0.1')

django.setup()

from django.db import connections
from django.db.utils import OperationalError
from django.contrib.auth import get_user_model

# Provided password
THE_PASSWORD = '0100'

users_to_try = ['dualkhata', 'postgres']
hosts_to_try = ['127.0.0.1', 'localhost']

print(f"Attempting connection with password: {THE_PASSWORD}")

connected = False
for host in hosts_to_try:
    for user in users_to_try:
        try:
            settings.DATABASES['default']['HOST'] = host
            settings.DATABASES['default']['USER'] = user
            settings.DATABASES['default']['PASSWORD'] = THE_PASSWORD
            
            connections['default'].close()
            connections['default'].connect()
            
            print(f"SUCCESS: Connected with Host: {host}, User: {user}")
            connected = True
            break
        except Exception as e:
            # print(f"Failed (Host: {host}, User: {user}): {e}")
            pass
    if connected:
        break

if not connected:
    print("\nERROR: Could not connect to database with provided password '0100'.")
    print("Please verify the password and your PostgreSQL local settings.")
    exit(1)

User = get_user_model()
username = 'demo_admin'
email = 'demo@dualkhata.com'
password = 'Password123!'

try:
    if not User.objects.filter(username=username).exists():
        User.objects.create_superuser(username, email, password)
        print(f"\nUser '{username}' created successfully.")
    else:
        u = User.objects.get(username=username)
        u.set_password(password)
        u.save()
        print(f"\nUser '{username}' already exists. Password updated.")
    
    print("-" * 30)
    print(f"Username: {username}")
    print(f"Password: {password}")
    print("-" * 30)
except Exception as e:
    print(f"\nError during user creation: {e}")
