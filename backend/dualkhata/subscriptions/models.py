"""Subscriptions app models — Plans, PlanModules, Subscriptions, CompanyModules, Invoices."""
from __future__ import annotations

from django.db import models
from django.utils import timezone

from dualkhata.accounts.models import Organization
from dualkhata.core.models import TimestampedModel
from .constants import MODULE_CODE_CHOICES


class Plan(TimestampedModel):
    """A DualKhata subscription plan (Starter, Business, Enterprise, Custom)."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    price_monthly = models.DecimalField(max_digits=10, decimal_places=2)
    price_annual = models.DecimalField(max_digits=10, decimal_places=2)
    max_users = models.PositiveIntegerField(default=5)
    max_branches = models.PositiveIntegerField(default=1)
    max_products = models.PositiveIntegerField(default=500)
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False, help_text="Highlight this plan on pricing page.")
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        db_table = "subscriptions_plan"
        ordering = ["sort_order", "price_monthly"]

    def __str__(self) -> str:
        return self.name


class PlanModule(TimestampedModel):
    """Defines which modules are included in each plan."""

    plan = models.ForeignKey(Plan, on_delete=models.CASCADE, related_name="plan_modules")
    module_code = models.CharField(max_length=50, choices=MODULE_CODE_CHOICES)
    is_included = models.BooleanField(default=True)

    class Meta:
        db_table = "subscriptions_plan_module"
        unique_together = [("plan", "module_code")]

    def __str__(self) -> str:
        status = "✓" if self.is_included else "✗"
        return f"{self.plan.name} — {self.module_code} {status}"


class Subscription(TimestampedModel):
    """An organization's active subscription."""

    class Status(models.TextChoices):
        TRIAL = "trial", "Trial"
        ACTIVE = "active", "Active"
        EXPIRED = "expired", "Expired"
        CANCELLED = "cancelled", "Cancelled"
        SUSPENDED = "suspended", "Suspended"

    class BillingCycle(models.TextChoices):
        MONTHLY = "monthly", "Monthly"
        ANNUAL = "annual", "Annual"

    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="subscriptions"
    )
    plan = models.ForeignKey(Plan, on_delete=models.PROTECT, related_name="subscriptions")
    billing_cycle = models.CharField(
        max_length=10, choices=BillingCycle.choices, default=BillingCycle.MONTHLY
    )
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.TRIAL)
    trial_ends_at = models.DateTimeField(null=True, blank=True)
    current_period_start = models.DateTimeField(null=True, blank=True)
    current_period_end = models.DateTimeField(null=True, blank=True)
    auto_renew = models.BooleanField(default=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "subscriptions_subscription"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.organization} — {self.plan} ({self.get_status_display()})"

    @property
    def is_active(self) -> bool:
        return self.status in (self.Status.TRIAL, self.Status.ACTIVE)

    @property
    def trial_days_remaining(self) -> int:
        if self.status != self.Status.TRIAL or not self.trial_ends_at:
            return 0
        delta = self.trial_ends_at - timezone.now()
        return max(0, delta.days)


class CompanyModule(TimestampedModel):
    """Tracks which modules are active for a given organization.

    Modules can be included via the plan or activated as add-ons.
    """

    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="company_modules"
    )
    module_code = models.CharField(max_length=50, choices=MODULE_CODE_CHOICES)
    is_active = models.BooleanField(default=True)
    activated_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField(
        null=True, blank=True, help_text="Null means active until subscription ends."
    )
    is_addon = models.BooleanField(default=False, help_text="True if purchased separately.")

    class Meta:
        db_table = "subscriptions_company_module"
        unique_together = [("organization", "module_code")]

    def __str__(self) -> str:
        status = "active" if self.is_active else "inactive"
        return f"{self.organization} — {self.module_code} ({status})"

    @property
    def is_expired(self) -> bool:
        if self.expires_at is None:
            return False
        return timezone.now() > self.expires_at


class Invoice(TimestampedModel):
    """Payment invoice / transaction record."""

    class PaymentMethod(models.TextChoices):
        JAZZCASH = "jazzcash", "JazzCash"
        EASYPAISA = "easypaisa", "Easypaisa"
        BANK_TRANSFER = "bank_transfer", "Bank Transfer"
        MANUAL = "manual", "Manual"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    class InvoiceType(models.TextChoices):
        SUBSCRIPTION = "subscription", "Subscription"
        ADDON = "addon", "Add-on Module"
        UPGRADE = "upgrade", "Plan Upgrade"

    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="invoices"
    )
    subscription = models.ForeignKey(
        Subscription,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="invoices",
    )
    invoice_type = models.CharField(
        max_length=20, choices=InvoiceType.choices, default=InvoiceType.SUBSCRIPTION
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="PKR")
    payment_method = models.CharField(
        max_length=20, choices=PaymentMethod.choices, default=PaymentMethod.JAZZCASH
    )
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    transaction_id = models.CharField(max_length=200, blank=True)
    invoice_number = models.CharField(max_length=50, unique=True, blank=True)
    description = models.CharField(max_length=255, blank=True)
    gateway_response = models.JSONField(default=dict)
    paid_at = models.DateTimeField(null=True, blank=True)
    metadata = models.JSONField(default=dict, help_text="Extra data: module_code for add-ons, etc.")

    class Meta:
        db_table = "subscriptions_invoice"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"INV-{self.invoice_number} | {self.organization} | PKR {self.amount} | {self.get_status_display()}"

    def save(self, *args, **kwargs):
        if not self.invoice_number:
            import uuid
            self.invoice_number = f"SK-{timezone.now().strftime('%Y%m')}-{str(uuid.uuid4()).split('-')[0].upper()}"
        super().save(*args, **kwargs)
