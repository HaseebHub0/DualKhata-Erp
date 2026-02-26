from django.db.models.signals import post_save
from django.dispatch import receiver
from django.db import transaction
from decimal import Decimal

from dualkhata.sales.models import Payment as SalesPayment
from dualkhata.purchases.models import SupplierPayment, PurchaseReceipt
from dualkhata.pos.models import POSSale, POSSaleItem
from .models import Account, JournalEntry, JournalEntryLine, Expense
from .services import post_journal_entry

def get_system_account(organization, code):
    return Account.objects.filter(organization=organization, code=code).first()

@receiver(post_save, sender=SalesPayment)
def handle_sales_payment(sender, instance, created, **kwargs):
    """
    Sales Invoice paid → Dr Bank/Cash (1010/1000), Cr Accounts Receivable (1100)
    """
    if created:
        org = instance.organization
        dr_acc = get_system_account(org, "1010") # Default to Bank
        cr_acc = get_system_account(org, "1100") # Accounts Receivable
        
        if not (dr_acc and cr_acc):
            return

        with transaction.atomic():
            je = JournalEntry.objects.create(
                organization=org,
                date=instance.date,
                reference=f"PAY-{instance.id}",
                description=f"Payment received for invoice {instance.invoice.invoice_number}",
                status=JournalEntry.Status.DRAFT,
                total_debit=instance.amount,
                total_credit=instance.amount,
                created_by=None # System generated
            )
            JournalEntryLine.objects.create(journal_entry=je, account=dr_acc, debit=instance.amount)
            JournalEntryLine.objects.create(journal_entry=je, account=cr_acc, credit=instance.amount)
            post_journal_entry(je)

@receiver(post_save, sender=SupplierPayment)
def handle_purchase_payment(sender, instance, created, **kwargs):
    """
    Purchase Invoice paid → Dr Accounts Payable (2000), Cr Bank/Cash (1010/1000)
    """
    if created:
        org = instance.organization
        dr_acc = get_system_account(org, "2000") # Accounts Payable
        cr_acc = get_system_account(org, "1010") # Bank
        
        if not (dr_acc and cr_acc):
            return

        with transaction.atomic():
            je = JournalEntry.objects.create(
                organization=org,
                date=instance.date,
                reference=f"SPAY-{instance.id}",
                description=f"Payment to supplier for invoice {instance.invoice.invoice_number}",
                status=JournalEntry.Status.DRAFT,
                total_debit=instance.amount,
                total_credit=instance.amount
            )
            JournalEntryLine.objects.create(journal_entry=je, account=dr_acc, debit=instance.amount)
            JournalEntryLine.objects.create(journal_entry=je, account=cr_acc, credit=instance.amount)
            post_journal_entry(je)

@receiver(post_save, sender=PurchaseReceipt)
def handle_stock_received(sender, instance, created, **kwargs):
    """
    Stock received → Dr Inventory (1200), Cr Accounts Payable (2000)
    """
    if created:
        org = instance.organization
        dr_acc = get_system_account(org, "1200") # Inventory
        cr_acc = get_system_account(org, "2000") # Accounts Payable
        
        if not (dr_acc and cr_acc):
            return

        # Calculate total value from PO items (simplified)
        total_value = Decimal('0')
        for item in instance.items.all():
            po_item = instance.purchase_order.items.filter(product=item.product).first()
            if po_item:
                total_value += item.received_qty * po_item.unit_cost

        if total_value == 0:
            return

        with transaction.atomic():
            je = JournalEntry.objects.create(
                organization=org,
                date=instance.received_date,
                reference=f"GRN-{instance.id}",
                description=f"Stock received for PO {instance.purchase_order.po_number}",
                status=JournalEntry.Status.DRAFT,
                total_debit=total_value,
                total_credit=total_value
            )
            JournalEntryLine.objects.create(journal_entry=je, account=dr_acc, debit=total_value)
            JournalEntryLine.objects.create(journal_entry=je, account=cr_acc, credit=total_value)
            post_journal_entry(je)

@receiver(post_save, sender=Expense)
def handle_expense_recorded(sender, instance, created, **kwargs):
    """
    Expense recorded → Dr Expense Account (from category), Cr Bank/Cash (1010/1000)
    """
    if created:
        org = instance.organization
        dr_acc = instance.category.account
        cr_acc = get_system_account(org, "1010") # Default to Bank
        
        if not (dr_acc and cr_acc):
            return

        with transaction.atomic():
            je = JournalEntry.objects.create(
                organization=org,
                date=instance.date,
                reference=f"EXP-{instance.id}",
                description=f"Expense: {instance.description or instance.category.name}",
                status=JournalEntry.Status.DRAFT,
                total_debit=instance.amount,
                total_credit=instance.amount
            )
            JournalEntryLine.objects.create(journal_entry=je, account=dr_acc, debit=instance.amount)
            JournalEntryLine.objects.create(journal_entry=je, account=cr_acc, credit=instance.amount)
            post_journal_entry(je)

@receiver(post_save, sender=POSSale)
def handle_pos_sale(sender, instance, created, **kwargs):
    """
    POS Sale completed → Dr Cash/Bank (1000/1010), Cr Sales Revenue (4000)
    """
    if created and instance.session:
        org = instance.session.organization
        
        # Determine Debit Account (Cash vs Bank/Card)
        dr_acc_code = "1000" if instance.payment_method == "cash" else "1010"
        dr_acc = get_system_account(org, dr_acc_code)
        
        # Revenue Account (4000)
        revenue_acc = get_system_account(org, "4000")
        
        if not (dr_acc and revenue_acc):
            return

        with transaction.atomic():
            je = JournalEntry.objects.create(
                organization=org,
                date=instance.created_at.date(),
                reference=f"POS-{instance.invoice_number}",
                description=f"POS Sale: {instance.invoice_number}",
                status=JournalEntry.Status.DRAFT,
                total_debit=instance.total_amount,
                total_credit=instance.total_amount,
                created_by=instance.created_by
            )
            JournalEntryLine.objects.create(journal_entry=je, account=dr_acc, debit=instance.total_amount)
            JournalEntryLine.objects.create(journal_entry=je, account=revenue_acc, credit=instance.total_amount)
            post_journal_entry(je)

@receiver(post_save, sender=POSSaleItem)
def handle_pos_item_cost(sender, instance, created, **kwargs):
    """
    POS Item added → Dr COGS (5000), Cr Inventory (1200)
    """
    if created and instance.sale.session:
        org = instance.sale.session.organization
        inventory_acc = get_system_account(org, "1200")
        cogs_acc = get_system_account(org, "5000")
        
        cost = instance.quantity * instance.product.cost_price
        
        if cost > 0 and inventory_acc and cogs_acc:
            with transaction.atomic():
                je_cost = JournalEntry.objects.create(
                    organization=org,
                    date=instance.sale.created_at.date(),
                    reference=f"COST-{instance.sale.invoice_number}-{instance.id}",
                    description=f"Cost for Item {instance.product.name} in {instance.sale.invoice_number}",
                    status=JournalEntry.Status.DRAFT,
                    total_debit=cost,
                    total_credit=cost,
                    created_by=None
                )
                JournalEntryLine.objects.create(journal_entry=je_cost, account=cogs_acc, debit=cost)
                JournalEntryLine.objects.create(journal_entry=je_cost, account=inventory_acc, credit=cost)
                post_journal_entry(je_cost)

