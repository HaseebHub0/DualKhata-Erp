import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

import time

def debug_full_journey_1():
    ts = int(time.time())
    username = f"debug_admin_{ts}"
    
    # 1. Register
    reg_data = {
        "username": username, "email": f"debug_{ts}@test.com",
        "first_name": "D", "last_name": "Admin",
        "password": "Password123!", "password2": "Password123!",
        "company_name": f"Debug Co {ts}"
    }
    print(f"REGISTERING: {username}")
    resp = requests.post(f"{BASE_URL}/auth/register/", json=reg_data)
    if resp.status_code != 201:
        print(f"REG FAILED: {resp.status_code}")
        return

    # 2. Login
    login_data = {"username": username, "password": "Password123!"}
    resp = requests.post(f"{BASE_URL}/auth/login/", json=login_data)
    token = resp.json()['access']
    headers = {"Authorization": f"Bearer {token}"}
    print("LOGGED IN")

    # 3. Get Roles
    resp = requests.get(f"{BASE_URL}/auth/roles/", headers=headers)
    print(f"ROLES STATUS: {resp.status_code}")
    if resp.status_code != 200:
        print_error(resp)
        return
    
    roles = resp.json()['results']
    manager_role = next((r['id'] for r in roles if r['name'] == 'manager'), None)
    print(f"FOUND MANAGER ROLE: {manager_role}")

    # 4. Create User
    user_data = {
        "username": f"debug_manager_{ts}", "email": f"dm_{ts}@test.com",
        "first_name": "D", "last_name": "Manager",
        "role": manager_role, "is_active": True
    }
    print("CREATING USER...")
    resp = requests.post(f"{BASE_URL}/auth/users/", json=user_data, headers=headers)
    print(f"CREATE USER STATUS: {resp.status_code}")
    if resp.status_code >= 400:
        print_error(resp)

def print_error(resp):
    text = resp.text
    # Exception Type
    start = text.find("<th>Exception Type:</th>")
    if start != -1:
        val_start = text.find("<td>", start)
        val_end = text.find("</td>", val_start)
        print(f"EXCEPTION TYPE: {text[val_start+4:val_end]}")
    
    # Exception Value
    start = text.find("<th>Exception Value:</th>")
    if start != -1:
        val_start = text.find("<td>", start)
        val_end = text.find("</td>", val_start)
        print(f"EXCEPTION VALUE: {text[val_start+4:val_end]}")

    # File and Line
    start = text.find("<th>Python Executable:</th>")
    # ... hard to parse the traceback from HTML without regex or BeautifulSoup
    # but let's try to find the "AttributeError: ..." string at the end
    
    if resp.status_code == 400:
        print(f"VALIDATION ERRORS: {resp.text}")

if __name__ == "__main__":
    debug_full_journey_1()
