"""POS app models — Sessions, Sales, Items, Splits, Terminals."""
from __future__ import annotations

import uuid
from decimal import Decimal

from django.db import models
from django.utils import timezone

from dualkhata.accounts.models import Organization
from dualkhata.core.models import TimestampedModel


class Terminal(TimestampedModel):
    """A physical/virtual POS terminal (cash register)."""

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="terminals")
    warehouse = models.ForeignKey(
        "inventory.Warehouse", on_delete=models.SET_NULL, null=True, blank=True, related_name="terminals"
    )
    name = models.CharField(max_length=100)
    terminal_id = models.CharField(max_length=50, unique=True)
    is_active = models.BooleanField(default=True)
    last_sync_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "pos_terminal"

    def __str__(self) -> str:
        return f"{self.name} ({self.terminal_id})"


class POSSession(TimestampedModel):
    """A cashier session (open/close register)."""

    class Status(models.TextChoices):
        OPEN = "open", "Open"
        CLOSED = "closed", "Closed"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="pos_sessions")
    terminal = models.ForeignKey(Terminal, on_delete=models.SET_NULL, null=True, blank=True, related_name="sessions")
    cashier = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="pos_sessions"
    )
    closed_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="pos_sessions_closed"
    )
    warehouse = models.ForeignKey(
        "inventory.Warehouse", on_delete=models.SET_NULL, null=True, blank=True, related_name="pos_sessions"
    )
    opening_cash = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    closing_cash = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    expected_cash = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    cash_variance = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.OPEN)
    opened_at = models.DateTimeField(default=timezone.now)
    closed_at = models.DateTimeField(null=True, blank=True)
    # Summary totals (denormalized for fast read)
    total_sales_count = models.PositiveIntegerField(default=0)
    total_sales_amount = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total_cash_received = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total_card_received = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "pos_session"
        ordering = ["-opened_at"]

    def __str__(self) -> str:
        return f"Session #{self.pk} | {self.cashier} | {self.get_status_display()}"


class POSSale(TimestampedModel):
    """A single completed POS sale transaction."""

    class PaymentMethod(models.TextChoices):
        CASH = "cash", "Cash"
        CARD = "card", "Card"
        JAZZCASH = "jazzcash", "JazzCash"
        EASYPAISA = "easypaisa", "Easypaisa"
        SPLIT = "split", "Split"
        CREDIT = "credit", "Credit"

    class Status(models.TextChoices):
        COMPLETED = "completed", "Completed"
        REFUNDED = "refunded", "Refunded"
        PARTIAL_REFUND = "partial_refund", "Partial Refund"
        VOID = "void", "Void"

    session = models.ForeignKey(POSSession, on_delete=models.CASCADE, related_name="sales")
    customer = models.ForeignKey(
        "crm.Customer", on_delete=models.SET_NULL, null=True, blank=True, related_name="pos_sales"
    )
    created_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="pos_sales_created"
    )
    refunded_from = models.ForeignKey(
        "self", on_delete=models.SET_NULL, null=True, blank=True, related_name="refunds"
    )
    invoice_number = models.CharField(max_length=50, unique=True, blank=True)
    subtotal = models.DecimalField(max_digits=14, decimal_places=2)
    tax_amount = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=14, decimal_places=2)
    amount_received = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    change_amount = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    payment_method = models.CharField(max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.CASH)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.COMPLETED)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "pos_sale"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"INV-{self.invoice_number} | PKR {self.total_amount}"

    def save(self, *args, **kwargs):
        if not self.invoice_number:
            ts = timezone.now().strftime("%Y%m%d")
            self.invoice_number = f"POS-{ts}-{str(uuid.uuid4()).split('-')[0].upper()}"
        super().save(*args, **kwargs)


class POSSaleItem(models.Model):
    """A single line item in a POS sale."""

    sale = models.ForeignKey(POSSale, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey("inventory.Product", on_delete=models.PROTECT, related_name="pos_items")
    quantity = models.DecimalField(max_digits=12, decimal_places=4)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2)
    discount_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    tax_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    line_total = models.DecimalField(max_digits=14, decimal_places=2)

    class Meta:
        db_table = "pos_sale_item"

    def __str__(self) -> str:
        return f"{self.product} × {self.quantity}"

    @property
    def discount_amount(self) -> Decimal:
        return self.unit_price * self.quantity * (self.discount_percent / 100)

    @property
    def tax_amount(self) -> Decimal:
        taxable = self.unit_price * self.quantity - self.discount_amount
        return taxable * (self.tax_percent / 100)


class POSPaymentSplit(models.Model):
    """Individual payment leg for split-payment sales."""

    sale = models.ForeignKey(POSSale, on_delete=models.CASCADE, related_name="payment_splits")
    method = models.CharField(max_length=20, choices=POSSale.PaymentMethod.choices)
    amount = models.DecimalField(max_digits=14, decimal_places=2)

    class Meta:
        db_table = "pos_payment_split"

    def __str__(self) -> str:
        return f"{self.method}: PKR {self.amount}"
