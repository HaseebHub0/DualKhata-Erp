"""CRM app models — Customers, Leads, Follow-ups."""
from __future__ import annotations

from django.db import models

from dualkhata.accounts.models import Organization
from dualkhata.core.models import SoftDeleteModel, TimestampedModel


class Customer(TimestampedModel, SoftDeleteModel):
    """A customer in the CRM."""

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="customers")
    name = models.CharField(max_length=255)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    ntn = models.CharField("NTN", max_length=20, blank=True)
    credit_limit = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    outstanding_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    opening_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    assigned_to = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="customers"
    )

    class Meta:
        db_table = "crm_customer"

    def __str__(self) -> str:
        return self.name


class Lead(TimestampedModel):
    """A potential customer / sales lead."""

    class Status(models.TextChoices):
        NEW = "new", "New"
        CONTACTED = "contacted", "Contacted"
        QUALIFIED = "qualified", "Qualified"
        LOST = "lost", "Lost"
        CONVERTED = "converted", "Converted"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="leads")
    name = models.CharField(max_length=255)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    source = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
    assigned_to = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="leads"
    )
    converted_customer = models.ForeignKey(
        Customer, on_delete=models.SET_NULL, null=True, blank=True
    )
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "crm_lead"

    def __str__(self) -> str:
        return f"{self.name} ({self.get_status_display()})"


class FollowUp(TimestampedModel):
    """A follow-up activity on a Lead or Customer."""

    class ActivityType(models.TextChoices):
        CALL = "call", "Call"
        EMAIL = "email", "Email"
        MEETING = "meeting", "Meeting"
        VISIT = "visit", "Visit"

    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, null=True, blank=True, related_name="follow_ups")
    customer = models.ForeignKey(
        Customer, on_delete=models.CASCADE, null=True, blank=True, related_name="follow_ups"
    )
    activity_type = models.CharField(max_length=20, choices=ActivityType.choices)
    scheduled_at = models.DateTimeField()
    completed_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True)
    done_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="follow_ups"
    )

    class Meta:
        db_table = "crm_follow_up"

    def __str__(self) -> str:
        return f"{self.get_activity_type_display()} @ {self.scheduled_at:%Y-%m-%d %H:%M}"
