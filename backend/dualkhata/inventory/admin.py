"""Inventory admin configuration."""
from django.contrib import admin

from .models import (
    Brand, Category, Product, ProductVariant,
    StockAdjustment, Stock, StockMovement,
    StockTransfer, StockTransferItem, Unit, Warehouse,
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "parent", "is_active", "organization"]
    list_filter = ["is_active", "organization"]
    search_fields = ["name"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ["name", "is_active", "organization"]
    list_filter = ["is_active", "organization"]
    search_fields = ["name"]


@admin.register(Unit)
class UnitAdmin(admin.ModelAdmin):
    list_display = ["name", "abbreviation", "is_base", "organization"]


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 0


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "sku", "product_type", "selling_price", "cost_price", "is_active", "organization"]
    list_filter = ["product_type", "is_active", "organization", "category", "brand"]
    search_fields = ["name", "sku", "barcode"]
    readonly_fields = ["sku"]
    inlines = [ProductVariantInline]


@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = ["name", "organization", "is_default", "is_active"]
    list_filter = ["is_active", "is_default", "organization"]


@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = ["product", "warehouse", "quantity", "reserved_qty"]
    list_filter = ["warehouse"]
    search_fields = ["product__name", "product__sku"]


@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = ["product", "warehouse", "movement_type", "quantity", "reference", "created_at"]
    list_filter = ["movement_type", "warehouse"]
    search_fields = ["reference", "product__name"]
    readonly_fields = ["created_at"]


@admin.register(StockAdjustment)
class StockAdjustmentAdmin(admin.ModelAdmin):
    list_display = ["product", "warehouse", "from_quantity", "to_quantity", "reason", "status", "created_by", "created_at"]
    list_filter = ["status", "warehouse"]
    search_fields = ["product__name", "reason"]
    readonly_fields = ["from_quantity", "to_quantity", "created_at"]


class StockTransferItemInline(admin.TabularInline):
    model = StockTransferItem
    extra = 0
    readonly_fields = ["received_qty"]


@admin.register(StockTransfer)
class StockTransferAdmin(admin.ModelAdmin):
    list_display = ["id", "from_warehouse", "to_warehouse", "status", "created_at"]
    list_filter = ["status"]
    inlines = [StockTransferItemInline]
    readonly_fields = ["dispatched_at", "received_at"]
