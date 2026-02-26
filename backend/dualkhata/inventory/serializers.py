"""Inventory serializers — rich, with computed fields."""
from decimal import Decimal

from django.db.models import Sum
from rest_framework import serializers

from .models import (
    Brand, Category, Product, ProductVariant,
    StockAdjustment, Stock, StockMovement,
    StockTransfer, StockTransferItem, Unit, Warehouse,
)


# ── Category ───────────────────────────────────────────────────────────────────

class CategorySerializer(serializers.ModelSerializer):
    children_count = serializers.SerializerMethodField()
    parent_name = serializers.CharField(source="parent.name", read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "parent", "parent_name", "image", "is_active", "children_count", "organization"]
        read_only_fields = ["id", "slug", "organization"]

    def get_children_count(self, obj):
        return obj.children.count()


# ── Brand ──────────────────────────────────────────────────────────────────────

class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name", "logo", "is_active", "organization"]
        read_only_fields = ["id", "organization"]


# ── Unit ───────────────────────────────────────────────────────────────────────

class UnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Unit
        fields = ["id", "name", "abbreviation", "is_base", "organization"]
        read_only_fields = ["id", "organization"]


# ── ProductVariant ─────────────────────────────────────────────────────────────

class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ["id", "name", "sku", "barcode", "selling_price", "cost_price"]
        read_only_fields = ["id"]


# ── Product ────────────────────────────────────────────────────────────────────

class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for the products table."""
    category_name = serializers.CharField(source="category.name", read_only=True)
    brand_name = serializers.CharField(source="brand.name", read_only=True)
    unit_label = serializers.CharField(source="unit.abbreviation", read_only=True)
    image_url = serializers.SerializerMethodField()
    total_stock = serializers.DecimalField(max_digits=14, decimal_places=4, read_only=True, default=0)
    stock_status = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "sku", "barcode", "product_type",
            "category", "category_name", "brand", "brand_name",
            "unit", "unit_label",
            "selling_price", "cost_price", "tax_rate",
            "min_stock_level", "max_stock_level", "reorder_quantity",
            "image_url", "is_active", "track_stock",
            "total_stock", "stock_status",
        ]

    def get_image_url(self, obj):
        req = self.context.get("request")
        if obj.image and req:
            return req.build_absolute_uri(obj.image.url)
        return None

    def get_stock_status(self, obj):
        total = getattr(obj, "total_stock", None)
        if total is None:
            return "unknown"
        total = Decimal(str(total))
        if total <= 0:
            return "out"
        if total <= obj.min_stock_level:
            return "low"
        return "ok"


class ProductDetailSerializer(serializers.ModelSerializer):
    """Full serializer for create/update + detail view."""
    variants = ProductVariantSerializer(many=True, read_only=True)
    image_url = serializers.SerializerMethodField()
    stock_levels = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "sku", "barcode", "description", "product_type",
            "category", "brand", "unit",
            "selling_price", "cost_price", "tax_rate", "tax_inclusive",
            "min_stock_level", "max_stock_level", "reorder_quantity", "track_stock",
            "image", "image_url", "is_active",
            "variants", "stock_levels", "organization"
        ]
        read_only_fields = ["id", "sku", "organization"]

    def get_image_url(self, obj):
        req = self.context.get("request")
        if obj.image and req:
            return req.build_absolute_uri(obj.image.url)
        return None

    def get_stock_levels(self, obj):
        levels = Stock.objects.filter(product=obj).select_related("warehouse")
        return [
            {
                "warehouse_id": sl.warehouse_id,
                "warehouse": sl.warehouse.name,
                "quantity": str(sl.quantity),
                "reserved_qty": str(sl.reserved_qty),
                "available_qty": str(sl.available_qty),
            }
            for sl in levels
        ]


# ── Warehouse ──────────────────────────────────────────────────────────────────

class WarehouseSerializer(serializers.ModelSerializer):
    manager_name = serializers.SerializerMethodField()

    class Meta:
        model = Warehouse
        fields = ["id", "name", "address", "is_active", "is_default", "manager", "manager_name", "organization"]
        read_only_fields = ["id", "organization"]

    def get_manager_name(self, obj):
        if obj.manager:
            return obj.manager.get_full_name() or obj.manager.username
        return None


# ── Stock ─────────────────────────────────────────────────────────────────

class StockSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_sku = serializers.CharField(source="product.sku", read_only=True)
    warehouse_name = serializers.CharField(source="warehouse.name", read_only=True)
    available_qty = serializers.DecimalField(max_digits=14, decimal_places=4, read_only=True)
    stock_status = serializers.SerializerMethodField()

    class Meta:
        model = Stock
        fields = [
            "id", "product", "product_name", "product_sku",
            "warehouse", "warehouse_name",
            "quantity", "reserved_qty", "available_qty", "stock_status",
        ]
        read_only_fields = ["id"]

    def get_stock_status(self, obj):
        if obj.quantity <= 0:
            return "out"
        if obj.quantity <= obj.product.min_stock_level:
            return "low"
        return "ok"


# ── StockMovement ──────────────────────────────────────────────────────────────

class StockMovementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    warehouse_name = serializers.CharField(source="warehouse.name", read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = StockMovement
        fields = [
            "id", "product", "product_name", "warehouse", "warehouse_name",
            "movement_type", "quantity", "cost_price",
            "reference", "notes", "created_by_name", "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        return "System"


# ── StockAdjustment ────────────────────────────────────────────────────────────

class StockAdjustmentSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    warehouse_name = serializers.CharField(source="warehouse.name", read_only=True)
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = StockAdjustment
        fields = [
            "id", "product", "product_name", "warehouse", "warehouse_name",
            "from_quantity", "to_quantity", "reason", "notes",
            "status", "created_by_name", "created_at",
        ]
        read_only_fields = ["id", "from_quantity", "to_quantity", "status", "created_at"]

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        return "—"


# ── StockAdjustment input ──────────────────────────────────────────────────────

class AdjustStockInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    warehouse_id = serializers.IntegerField()
    new_quantity = serializers.DecimalField(max_digits=14, decimal_places=4, min_value=0)
    reason = serializers.CharField(max_length=200)
    notes = serializers.CharField(required=False, allow_blank=True, default="")


# ── StockTransfer ──────────────────────────────────────────────────────────────

class StockTransferItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = StockTransferItem
        fields = ["id", "product", "product_name", "quantity", "received_qty"]


class StockTransferSerializer(serializers.ModelSerializer):
    items = StockTransferItemSerializer(many=True)
    from_warehouse_name = serializers.CharField(source="from_warehouse.name", read_only=True)
    to_warehouse_name = serializers.CharField(source="to_warehouse.name", read_only=True)

    class Meta:
        model = StockTransfer
        fields = [
            "id", "from_warehouse", "from_warehouse_name",
            "to_warehouse", "to_warehouse_name",
            "status", "notes", "items",
            "dispatched_at", "received_at", "created_at",
        ]
        read_only_fields = ["id", "status", "dispatched_at", "received_at", "created_at"]

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        transfer = StockTransfer.objects.create(**validated_data)
        for item in items_data:
            StockTransferItem.objects.create(transfer=transfer, **item)
        return transfer
