from django.db import transaction
from django.utils import timezone
from dualkhata.inventory.models import Stock
from .models import PurchaseOrder, PurchaseReceipt, PurchaseReceiptItem

def receive_goods(purchase_order, receipt_data, warehouse_id):
    """
    Processes a GRN and updates stock levels in the specified warehouse.
    receipt_data: list of {'product_id': id, 'quantity': qty}
    """
    with transaction.atomic():
        # 1. Create Receipt (GRN)
        receipt = PurchaseReceipt.objects.create(
            organization=purchase_order.organization,
            purchase_order=purchase_order,
            receipt_number=f"GRN-{purchase_order.po_number}-{timezone.now().strftime('%m%d%H%M')}",
            received_date=timezone.now().date()
        )

        for item in receipt_data:
            product_id = item['product_id']
            qty = item['quantity']
            
            # Find the corresponding PO item
            po_item = purchase_order.items.filter(product_id=product_id).first()
            ordered_qty = po_item.quantity if po_item else 0

            # 2. Log Receipt Item
            PurchaseReceiptItem.objects.create(
                receipt=receipt,
                product_id=product_id,
                ordered_qty=ordered_qty,
                received_qty=qty
            )

            # 3. Update Inventory Stock
            stock, _ = Stock.objects.get_or_create(
                product_id=product_id,
                warehouse_id=warehouse_id
            )
            stock.quantity += qty
            stock.save()

            # 4. Update PO Received Qty
            if po_item:
                po_item.received_qty += qty
                po_item.save()

        # 5. Update PO Status
        all_items = purchase_order.items.all()
        if all(i.received_qty >= i.quantity for i in all_items):
            purchase_order.status = PurchaseOrder.Status.RECEIVED
        elif any(i.received_qty > 0 for i in all_items):
            purchase_order.status = PurchaseOrder.Status.PARTIAL
        
        purchase_order.save()
        return receipt
