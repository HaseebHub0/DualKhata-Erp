from django.db import transaction
from django.utils import timezone
from .models import SalesOrder, SalesInvoice, SalesInvoiceItem

def convert_order_to_invoice(order, date=None, due_date=None):
    """
    Converts a Sales Order into a Sales Invoice.
    Returns the created SalesInvoice instance.
    """
    if not date:
        date = timezone.now().date()
    if not due_date:
        due_date = date

    with transaction.atomic():
        # Generate Invoice Number (Simple sequential logic)
        last_invoice = SalesInvoice.objects.filter(organization=order.organization).order_by('-id').first()
        if last_invoice and last_invoice.invoice_number.startswith('INV-'):
            try:
                num = int(last_invoice.invoice_number.split('-')[-1]) + 1
                inv_number = f"INV-{timezone.now().year}-{num:04d}"
            except (ValueError, IndexError):
                inv_number = f"INV-{timezone.now().strftime('%Y%m%d%H%M')}"
        else:
            inv_number = f"INV-{timezone.now().year}-0001"

        # 1. Create Invoice header
        invoice = SalesInvoice.objects.create(
            organization=order.organization,
            sales_order=order,
            customer=order.customer,
            invoice_number=inv_number,
            date=date,
            due_date=due_date,
            status=SalesInvoice.Status.DRAFT,
            subtotal=order.subtotal,
            tax=order.tax,
            discount=order.discount,
            total=order.total,
            balance_due=order.total
        )

        # 2. Copy items
        for item in order.items.all():
            SalesInvoiceItem.objects.create(
                invoice=invoice,
                product=item.product,
                quantity=item.quantity,
                unit_price=item.unit_price,
                discount=item.discount,
                tax=item.tax,
                total=item.total
            )

        # 3. Update order status
        order.status = SalesOrder.Status.SHIPPED # Or DELIVERED depending on flow
        order.save()

        return invoice
