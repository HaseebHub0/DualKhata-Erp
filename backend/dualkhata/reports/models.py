"""Reports app models — saved report definitions and scheduled exports."""
from __future__ import annotations

from django.db import models

from dualkhata.accounts.models import Organization
from dualkhata.core.models import TimestampedModel


class ReportDefinition(TimestampedModel):
    """A saved report configuration."""

    class ReportType(models.TextChoices):
        SALES = "sales", "Sales Report"
        PURCHASE = "purchase", "Purchase Report"
        INVENTORY = "inventory", "Inventory Report"
        FINANCE = "finance", "Finance Report"
        HRM = "hrm", "HRM Report"
        CUSTOM = "custom", "Custom Report"

    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="report_definitions"
    )
    name = models.CharField(max_length=255)
    report_type = models.CharField(max_length=20, choices=ReportType.choices)
    filters = models.JSONField(default=dict, help_text="Serialized filter parameters.")
    columns = models.JSONField(default=list, help_text="Ordered list of columns to include.")
    is_public = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="+"
    )

    class Meta:
        db_table = "reports_definition"

    def __str__(self) -> str:
        return f"{self.name} ({self.get_report_type_display()})"


class ExportLog(TimestampedModel):
    """Tracks every report export for auditing."""

    class Format(models.TextChoices):
        CSV = "csv", "CSV"
        EXCEL = "excel", "Excel"
        PDF = "pdf", "PDF"

    report = models.ForeignKey(
        ReportDefinition, on_delete=models.SET_NULL, null=True, blank=True, related_name="exports"
    )
    format = models.CharField(max_length=10, choices=Format.choices, default=Format.CSV)
    file_url = models.URLField(blank=True)
    generated_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="exports"
    )
    completed_at = models.DateTimeField(null=True, blank=True)
    error = models.TextField(blank=True)

    class Meta:
        db_table = "reports_export_log"

    def __str__(self) -> str:
        return f"Export #{self.pk} | {self.get_format_display()}"


class ScheduledReport(TimestampedModel):
    """Configuration for automated report delivery."""

    class Frequency(models.TextChoices):
        DAILY = "daily", "Daily"
        WEEKLY = "weekly", "Weekly"
        MONTHLY = "monthly", "Monthly"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)
    definition = models.ForeignKey(ReportDefinition, on_delete=models.CASCADE)
    frequency = models.CharField(max_length=15, choices=Frequency.choices)
    recipients = models.JSONField(help_text="List of email addresses.")
    last_sent = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "reports_schedule"

    def __str__(self) -> str:
        return f"{self.definition.name} - {self.get_frequency_display()}"
