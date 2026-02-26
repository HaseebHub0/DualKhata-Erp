import os
import django
import sys

# Setup Django
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(BASE_DIR, 'backend'))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'dualkhata.settings.dev')
django.setup()

from dualkhata.accounts.models import User, Organization, Role
from dualkhata.accounts.serializers import UserManagementSerializer
from rest_framework.test import APIRequestFactory

def test_serializer_create():
    factory = APIRequestFactory()
    
    # 1. Register a new user (which creates Org and Roles)
    from dualkhata.accounts.serializers import UserRegisterSerializer
    ts = int(time.time())
    reg_data = {
        "username": f"test_admin_{ts}",
        "email": f"admin_{ts}@test.com",
        "first_name": "Admin",
        "last_name": "Test",
        "password": "Password123!",
        "password2": "Password123!",
        "company_name": f"Test Co {ts}"
    }
    reg_ser = UserRegisterSerializer(data=reg_data)
    if reg_ser.is_valid():
        admin = reg_ser.save()
        print(f"ADMIN CREATED: {admin.username}, ORG: {admin.organization.name}")
    else:
        print(f"REG FAILED: {reg_ser.errors}")
        return

    # 2. Setup context
    request = factory.post('/api/v1/auth/users/')
    request.user = admin
    
    # 3. Prepare data for sub-user
    # Find the manager role created during registration
    manager_role = Role.objects.filter(organization=admin.organization, name='manager').first()
    print(f"FOUND MANAGER ROLE: {manager_role}")
    
    data = {
        "username": f"test_mgr_{ts}",
        "email": f"mgr_{ts}@test.com",
        "first_name": "Mgr",
        "last_name": "Test",
        "role": manager_role.id,
        "is_active": True
    }
    
    # 4. Serialize and Create
    serializer = UserManagementSerializer(data=data, context={'request': request})
    try:
        if serializer.is_valid():
            print("SERIALIZER VALID")
            user = serializer.save()
            print(f"USER CREATED: {user.username}")
        else:
            print(f"SERIALIZER INVALID: {serializer.errors}")
    except Exception as e:
        import traceback
        print("EXCEPTION CAUGHT:")
        traceback.print_exc()

if __name__ == "__main__":
    import time
    test_serializer_create()
