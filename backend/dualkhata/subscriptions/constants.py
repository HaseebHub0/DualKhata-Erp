"""Module registry and constants for DualKhata ERP subscriptions."""

# ── Available Modules ──────────────────────────────────────────────────────────
# Each entry: code, name, description, icon_name, price_addon (PKR/month)
MODULES = [
    {
        "code": "inventory",
        "name": "Inventory Management",
        "description": "Products, categories, warehouses, stock levels & movements.",
        "icon": "package",
        "price_addon": 0,
        "is_core": True,
    },
    {
        "code": "pos",
        "name": "Point of Sale",
        "description": "Fast checkout, receipt printing, cash drawer management.",
        "icon": "shopping-cart",
        "price_addon": 1500,
        "is_core": False,
    },
    {
        "code": "sales",
        "name": "Sales & Invoicing",
        "description": "Sales orders, invoices, delivery tracking, customer payments.",
        "icon": "trending-up",
        "price_addon": 0,
        "is_core": True,
    },
    {
        "code": "purchases",
        "name": "Purchase Management",
        "description": "Supplier management, purchase orders, receiving, bills.",
        "icon": "shopping-bag",
        "price_addon": 500,
        "is_core": False,
    },
    {
        "code": "crm",
        "name": "CRM",
        "description": "Customer relationships, leads pipeline, follow-up tasks.",
        "icon": "users",
        "price_addon": 1000,
        "is_core": False,
    },
    {
        "code": "hrm",
        "name": "HR Management",
        "description": "Employee records, departments, payroll & leave management.",
        "icon": "building-2",
        "price_addon": 2000,
        "is_core": False,
    },
    {
        "code": "finance",
        "name": "Finance & Accounting",
        "description": "Double-entry ledger, chart of accounts, journal entries.",
        "icon": "bar-chart-3",
        "price_addon": 2000,
        "is_core": False,
    },
    {
        "code": "manufacturing",
        "name": "Manufacturing",
        "description": "Bills of material, work orders, production tracking.",
        "icon": "cpu",
        "price_addon": 3000,
        "is_core": False,
    },
    {
        "code": "reports",
        "name": "Reports & Analytics",
        "description": "Custom reports, export to PDF/Excel, business dashboards.",
        "icon": "file-text",
        "price_addon": 1000,
        "is_core": False,
    },
]

MODULE_CODES = [m["code"] for m in MODULES]
MODULE_CODE_CHOICES = [(m["code"], m["name"]) for m in MODULES]
MODULE_MAP = {m["code"]: m for m in MODULES}

# ── Plan tiers ─────────────────────────────────────────────────────────────────
PLAN_STARTER = "starter"
PLAN_BUSINESS = "business"
PLAN_ENTERPRISE = "enterprise"
PLAN_CUSTOM = "custom"

# ── Trial duration ─────────────────────────────────────────────────────────────
TRIAL_DAYS = 14

# ── Annual discount ────────────────────────────────────────────────────────────
ANNUAL_DISCOUNT_PCT = 20  # 20% off when paying annually
