"""Manufacturing app models — BOM, Work Orders, Production."""
from __future__ import annotations

from django.db import models

from dualkhata.accounts.models import Organization
from dualkhata.core.models import SoftDeleteModel, TimestampedModel


class Product(models.Model):
    """Reference to inventory product (lightweight FK placeholder)."""

    # Real inventory.Product FK will reference inventory app; using org+name for now.
    name = models.CharField(max_length=255)
    sku = models.CharField(max_length=100)
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE)

    class Meta:
        db_table = "manufacturing_product_ref"

    def __str__(self) -> str:
        return self.name


class BillOfMaterial(TimestampedModel, SoftDeleteModel):
    """Bill of Materials header for a finished product."""

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="boms")
    name = models.CharField(max_length=255)
    product = models.ForeignKey(
        "inventory.Product",
        on_delete=models.CASCADE,
        related_name="boms",
    )
    quantity = models.DecimalField(max_digits=12, decimal_places=4, default=1)
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "manufacturing_bom"
        verbose_name = "Bill of Material"

    def __str__(self) -> str:
        return f"BOM: {self.name} → {self.product}"


class BOMLine(models.Model):
    """A raw material / component line in a BOM."""

    bom = models.ForeignKey(BillOfMaterial, on_delete=models.CASCADE, related_name="lines")
    component = models.ForeignKey(
        "inventory.Product", on_delete=models.CASCADE, related_name="bom_lines"
    )
    quantity = models.DecimalField(max_digits=12, decimal_places=4)
    unit = models.CharField(max_length=20, default="pcs")

    class Meta:
        db_table = "manufacturing_bom_line"

    def __str__(self) -> str:
        return f"{self.component} × {self.quantity}"


class WorkOrder(TimestampedModel):
    """Production work order based on a BOM."""

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="work_orders")
    bom = models.ForeignKey(BillOfMaterial, on_delete=models.PROTECT, related_name="work_orders")
    quantity = models.DecimalField(max_digits=12, decimal_places=4)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="+"
    )

    class Meta:
        db_table = "manufacturing_work_order"

    def __str__(self) -> str:
        return f"WO-{self.pk} | {self.bom.name} × {self.quantity}"
