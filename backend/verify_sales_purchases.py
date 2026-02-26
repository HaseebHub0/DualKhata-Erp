import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'dualkhata.settings')
django.setup()

from dualkhata.accounts.models import Organization
from dualkhata.crm.models import Customer
from dualkhata.inventory.models import Product, Warehouse, Stock
from dualkhata.sales.models import SalesOrder, SalesOrderItem, SalesInvoice
from dualkhata.purchases.models import Supplier, PurchaseOrder, PurchaseOrderItem, PurchaseReceipt
from dualkhata.sales.services import convert_order_to_invoice
from dualkhata.purchases.services import receive_goods
from django.contrib.auth import get_user_model

User = get_user_model()

def verify_flows():
    print("--- Starting Verification ---")
    
    # 1. Setup Base Data
    org, _ = Organization.objects.get_or_create(name="Test Org")
    user, _ = User.objects.get_or_create(email="test@example.com", defaults={'username': 'testuser', 'organization': org})
    customer, _ = Customer.objects.get_or_create(organization=org, name="Test Customer")
    supplier, _ = Supplier.objects.get_or_create(organization=org, name="Test Supplier")
    product, _ = Product.objects.get_or_create(organization=org, name="Test Widget", defaults={'sku': 'WIDGET-001', 'sale_price': 100, 'cost_price': 50})
    warehouse, _ = Warehouse.objects.get_or_create(organization=org, name="Main Warehouse")
    
    # Init Stock
    stock, _ = Stock.objects.get_or_create(organization=org, warehouse=warehouse, product=product)
    initial_qty = stock.quantity
    print(f"Initial Stock: {initial_qty}")

    # 2. Verify Sales Flow
    print("\nVerifying Sales Flow...")
    so = SalesOrder.objects.create(
        organization=org, 
        customer=customer, 
        order_number="SO-1001", 
        date="2024-01-01",
        subtotal=100, total=100
    )
    SalesOrderItem.objects.create(order=so, product=product, quantity=1, unit_price=100, total=100)
    
    invoice = convert_order_to_invoice(so)
    print(f"Invoice Created: {invoice.invoice_number}")
    assert SalesInvoice.objects.filter(sales_order=so).exists(), "Invoice should exist"
    assert invoice.total == so.total, "Totals should match"
    print("Sales Flow OK.")

    # 3. Verify Purchase Flow
    print("\nVerifying Purchase Flow...")
    po = PurchaseOrder.objects.create(
        organization=org, 
        supplier=supplier, 
        po_number="PO-2001", 
        date="2024-01-01",
        total=50,
        created_by=user
    )
    po_item = PurchaseOrderItem.objects.create(order=po, product=product, quantity=10, unit_cost=5, total=50)
    
    receipt_data = [{'product_id': product.id, 'quantity': 5}]
    receipt = receive_goods(po, receipt_data, warehouse.id)
    print(f"Receipt Created: {receipt.receipt_number}")
    
    # Refresh objects
    stock.refresh_from_db()
    po.refresh_from_db()
    
    print(f"New Stock: {stock.quantity}")
    print(f"PO Status: {po.status}")
    
    assert stock.quantity == initial_qty + 5, "Stock should increase by 5"
    assert po.status == "partial", "PO status should be partial"
    
    # Receive remaining
    receive_goods(po, [{'product_id': product.id, 'quantity': 5}], warehouse.id)
    po.refresh_from_db()
    print(f"PO Final Status: {po.status}")
    assert po.status == "received", "PO status should be received"
    
    print("Purchase Flow OK.")
    print("\n--- Verification Completed Successfully ---")

if __name__ == "__main__":
    verify_flows()
