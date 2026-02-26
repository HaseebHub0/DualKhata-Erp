"""Inventory models — Products, Categories, Brands, Warehouses, Stock."""
from __future__ import annotations

import uuid
from decimal import Decimal

from django.db import models
from django.utils.text import slugify

from dualkhata.accounts.models import Organization
from dualkhata.core.models import SoftDeleteModel, TimestampedModel


# ── Category ──────────────────────────────────────────────────────────────────

class Category(TimestampedModel):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="categories")
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=120, blank=True)
    parent = models.ForeignKey("self", on_delete=models.SET_NULL, null=True, blank=True, related_name="children")
    image = models.ImageField(upload_to="inventory/categories/", null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_category"
        verbose_name_plural = "Categories"
        unique_together = [("organization", "slug")]

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.name)
            self.slug = base or str(uuid.uuid4())[:8]
        super().save(*args, **kwargs)


# ── Brand ─────────────────────────────────────────────────────────────────────

class Brand(TimestampedModel):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="brands")
    name = models.CharField(max_length=100)
    logo = models.ImageField(upload_to="inventory/brands/", null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_brand"
        unique_together = [("organization", "name")]

    def __str__(self) -> str:
        return self.name


# ── Unit ──────────────────────────────────────────────────────────────────────

class Unit(models.Model):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="units")
    name = models.CharField(max_length=50)
    abbreviation = models.CharField(max_length=10)
    is_base = models.BooleanField(default=False, help_text="Is this the base unit (e.g. pcs)?")

    class Meta:
        db_table = "inventory_unit"

    def __str__(self) -> str:
        return self.abbreviation


# ── Product ───────────────────────────────────────────────────────────────────

class Product(TimestampedModel, SoftDeleteModel):
    """A stockable product / raw material / service."""

    class ProductType(models.TextChoices):
        PRODUCT = "product", "Product"
        SERVICE = "service", "Service"
        RAW_MATERIAL = "raw_material", "Raw Material"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="products")
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True, related_name="products")
    brand = models.ForeignKey(Brand, on_delete=models.SET_NULL, null=True, blank=True, related_name="products")
    unit = models.ForeignKey(Unit, on_delete=models.SET_NULL, null=True, blank=True)

    # Identity
    name = models.CharField(max_length=255)
    sku = models.CharField("SKU", max_length=100, blank=True)
    barcode = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    product_type = models.CharField(max_length=20, choices=ProductType.choices, default=ProductType.PRODUCT)

    # Pricing
    selling_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    cost_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0, help_text="GST % (e.g. 17)")
    tax_inclusive = models.BooleanField(default=False)

    # Stock settings
    min_stock_level = models.DecimalField(max_digits=12, decimal_places=4, default=0)
    max_stock_level = models.DecimalField(max_digits=12, decimal_places=4, default=0)
    reorder_quantity = models.DecimalField(max_digits=12, decimal_places=4, default=0)
    track_stock = models.BooleanField(default=True)
    is_service = models.BooleanField(default=False)

    # Meta
    image = models.ImageField(upload_to="inventory/products/", null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "inventory_product"
        unique_together = [("organization", "sku")]

    def __str__(self) -> str:
        return f"{self.name} [{self.sku}]"

    def save(self, *args, **kwargs):
        if not self.sku:
            self.sku = self._generate_sku()
        super().save(*args, **kwargs)

    def _generate_sku(self) -> str:
        prefix = (self.organization.name[:3] if self.organization_id else "SKU").upper()
        cat_code = (self.category.name[:2] if self.category_id else "GN").upper()
        count = Product.objects.filter(organization=self.organization).count() + 1
        return f"{prefix}-{cat_code}-{count:04d}"


# ── ProductVariant ────────────────────────────────────────────────────────────

class ProductVariant(TimestampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    name = models.CharField(max_length=100, help_text="e.g. Red / L, Blue / M")
    sku = models.CharField(max_length=100, unique=True)
    barcode = models.CharField(max_length=100, blank=True)
    selling_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    cost_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    class Meta:
        db_table = "inventory_product_variant"

    def __str__(self) -> str:
        return f"{self.product.name} — {self.name}"


# ── Warehouse ─────────────────────────────────────────────────────────────────

class Warehouse(TimestampedModel):
    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="warehouses")
    manager = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="managed_warehouses"
    )
    name = models.CharField(max_length=100)
    address = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    is_default = models.BooleanField(default=False)

    class Meta:
        db_table = "inventory_warehouse"

    def __str__(self) -> str:
        return self.name

    def save(self, *args, **kwargs):
        # Only one default warehouse per org
        if self.is_default:
            Warehouse.objects.filter(organization=self.organization, is_default=True).exclude(pk=self.pk).update(
                is_default=False
            )
        super().save(*args, **kwargs)


# ── Stock ───────────────────────────────────────────────────────────────────

class Stock(models.Model):
    """Current stock quantity of a product in a warehouse."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="stocks")
    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name="stocks")
    quantity = models.DecimalField(max_digits=14, decimal_places=4, default=0)
    reserved_qty = models.DecimalField(max_digits=14, decimal_places=4, default=0, help_text="Reserved for pending orders")

    class Meta:
        db_table = "inventory_stock"
        unique_together = [("product", "warehouse")]

    def __str__(self) -> str:
        return f"{self.product} @ {self.warehouse}: {self.quantity}"

    @property
    def available_qty(self) -> Decimal:
        return max(Decimal("0"), self.quantity - self.reserved_qty)


# ── StockMovement ─────────────────────────────────────────────────────────────

class StockMovement(TimestampedModel):
    """Every stock in/out/adjust/transfer event."""

    class MovementType(models.TextChoices):
        IN = "in", "Stock In"
        OUT = "out", "Stock Out"
        TRANSFER = "transfer", "Transfer"
        ADJUSTMENT = "adjustment", "Adjustment"

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="movements")
    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name="movements")
    movement_type = models.CharField(max_length=20, choices=MovementType.choices)
    quantity = models.DecimalField(max_digits=14, decimal_places=4)
    cost_price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    reference = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="+"
    )

    class Meta:
        db_table = "inventory_stock_movement"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.get_movement_type_display()} | {self.product} | {self.quantity}"


# ── StockAdjustment ───────────────────────────────────────────────────────────

class StockAdjustment(TimestampedModel):
    """A manual stock level correction."""

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        APPROVED = "approved", "Approved"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="stock_adjustments")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="adjustments")
    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name="adjustments")
    from_quantity = models.DecimalField(max_digits=14, decimal_places=4)
    to_quantity = models.DecimalField(max_digits=14, decimal_places=4)
    reason = models.CharField(max_length=200)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.APPROVED)
    created_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="adjustments_created"
    )
    approved_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, blank=True, related_name="adjustments_approved"
    )

    class Meta:
        db_table = "inventory_stock_adjustment"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Adjustment | {self.product} | {self.from_quantity} → {self.to_quantity}"


# ── StockTransfer ─────────────────────────────────────────────────────────────

class StockTransfer(TimestampedModel):
    """Inter-warehouse stock transfer."""

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        IN_TRANSIT = "in_transit", "In Transit"
        RECEIVED = "received", "Received"
        CANCELLED = "cancelled", "Cancelled"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="stock_transfers")
    from_warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name="transfers_out")
    to_warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name="transfers_in")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        "accounts.User", on_delete=models.SET_NULL, null=True, related_name="transfers_created"
    )
    dispatched_at = models.DateTimeField(null=True, blank=True)
    received_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "inventory_stock_transfer"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Transfer #{self.pk}: {self.from_warehouse} → {self.to_warehouse} ({self.status})"


class StockTransferItem(models.Model):
    transfer = models.ForeignKey(StockTransfer, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="+")
    quantity = models.DecimalField(max_digits=14, decimal_places=4)
    received_qty = models.DecimalField(max_digits=14, decimal_places=4, default=0)

    class Meta:
        db_table = "inventory_stock_transfer_item"

    def __str__(self) -> str:
        return f"{self.product} × {self.quantity}"
