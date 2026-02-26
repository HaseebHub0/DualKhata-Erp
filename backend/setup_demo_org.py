import os
import django
from datetime import timedelta
from django.utils import timezone

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'dualkhata.settings.dev')
# Ensure local postgres is used
os.environ.setdefault('POSTGRES_HOST', '127.0.0.1')
os.environ.setdefault('POSTGRES_PASSWORD', '0100')

django.setup()

from dualkhata.accounts.models import Organization, Role
from dualkhata.subscriptions.models import Plan, PlanModule, Subscription, CompanyModule
from dualkhata.subscriptions.constants import MODULE_CODES
from django.contrib.auth import get_user_model

def setup():
    User = get_user_model()
    
    # 1. Create Organization
    org, created = Organization.objects.get_or_create(
        slug="demo-org",
        defaults={
            "name": "Demo Organization",
            "email": "demo@dualkhata.com",
            "phone": "03001234567",
        }
    )
    if created:
        print(f"Organization '{org.name}' created.")
    else:
        print(f"Organization '{org.name}' already exists.")

    # 2. Assign User to Organization
    try:
        user = User.objects.get(username="demo_admin")
        user.organization = org
        user.save()
        print(f"User 'demo_admin' linked to '{org.name}'.")
    except User.DoesNotExist:
        print("User 'demo_admin' not found. Please run create_demo_user.py first.")
        return

    # 3. Create a Business Plan if it doesnt exist
    plan, created = Plan.objects.get_or_create(
        slug="business",
        defaults={
            "name": "Business Plan",
            "description": "Standard business plan with all modules.",
            "price_monthly": 5000,
            "price_annual": 50000,
            "max_users": 20,
            "max_branches": 5,
        }
    )
    if created:
        print(f"Plan '{plan.name}' created.")
        # Add all modules to this plan
        for code in MODULE_CODES:
            PlanModule.objects.get_or_create(plan=plan, module_code=code, is_included=True)
        print("All modules added to Business Plan.")

    # 4. Create Active Subscription
    sub, created = Subscription.objects.get_or_create(
        organization=org,
        defaults={
            "plan": plan,
            "status": Subscription.Status.ACTIVE,
            "current_period_start": timezone.now(),
            "current_period_end": timezone.now() + timedelta(days=365),
            "amount": plan.price_annual,
            "billing_cycle": Subscription.BillingCycle.ANNUAL,
        }
    )
    if created:
        print(f"Subscription for '{org.name}' activated.")
    else:
        # Ensure it's active
        sub.status = Subscription.Status.ACTIVE
        sub.plan = plan
        sub.save()
        print(f"Subscription for '{org.name}' updated to Active.")

    # 5. Ensure CompanyModules are active
    for code in MODULE_CODES:
        CompanyModule.objects.get_or_create(
            organization=org,
            module_code=code,
            defaults={"is_active": True}
        )
    print("All CompanyModules activated for organization.")

    print("\nDEMO SETUP COMPLETE!")
    print("You can now refresh the dashboard.")

if __name__ == "__main__":
    setup()
