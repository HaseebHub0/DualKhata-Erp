"""Purchases admin."""
from django.contrib import admin
from .models import (
    PurchaseOrder, PurchaseOrderItem, Supplier, 
    PurchaseReceipt, PurchaseReceiptItem, PurchaseInvoice, SupplierPayment
)


class PurchaseOrderItemInline(admin.TabularInline):
    model = PurchaseOrderItem
    extra = 1
    fields = ["product", "quantity", "received_qty", "unit_cost", "tax", "total"]


class PurchaseReceiptItemInline(admin.TabularInline):
    model = PurchaseReceiptItem
    extra = 1


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ["name", "phone", "email", "credit_limit", "outstanding_balance", "is_active"]
    list_filter = ["organization", "is_active"]
    search_fields = ["name", "phone", "ntn"]


@admin.register(PurchaseOrder)
class PurchaseOrderAdmin(admin.ModelAdmin):
    list_display = ["po_number", "supplier", "status", "total", "date"]
    list_filter = ["status", "organization"]
    search_fields = ["po_number", "supplier__name"]
    inlines = [PurchaseOrderItemInline]


@admin.register(PurchaseReceipt)
class PurchaseReceiptAdmin(admin.ModelAdmin):
    list_display = ["receipt_number", "purchase_order", "received_date"]
    inlines = [PurchaseReceiptItemInline]


@admin.register(PurchaseInvoice)
class PurchaseInvoiceAdmin(admin.ModelAdmin):
    list_display = ["bill_number", "supplier", "status", "total", "date", "due_date"]


@admin.register(SupplierPayment)
class SupplierPaymentAdmin(admin.ModelAdmin):
    list_display = ["invoice", "amount", "method", "date"]
