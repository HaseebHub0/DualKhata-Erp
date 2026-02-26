"""POS admin configuration."""
from django.contrib import admin

from .models import POSPaymentSplit, POSSale, POSSaleItem, POSSession, Terminal


@admin.register(Terminal)
class TerminalAdmin(admin.ModelAdmin):
    list_display = ["name", "terminal_id", "organization", "warehouse", "is_active", "last_sync_at"]
    list_filter = ["is_active", "organization"]
    search_fields = ["name", "terminal_id"]


class POSSaleItemInline(admin.TabularInline):
    model = POSSaleItem
    extra = 0
    readonly_fields = ["line_total", "tax_percent", "discount_percent"]


class POSPaymentSplitInline(admin.TabularInline):
    model = POSPaymentSplit
    extra = 0


@admin.register(POSSession)
class POSSessionAdmin(admin.ModelAdmin):
    list_display = [
        "id", "cashier", "organization", "status",
        "total_sales_count", "total_sales_amount",
        "opening_cash", "closing_cash", "cash_variance", "opened_at",
    ]
    list_filter = ["status", "organization"]
    search_fields = ["cashier__username", "cashier__email"]
    readonly_fields = [
        "total_sales_count", "total_sales_amount",
        "total_cash_received", "total_card_received",
        "expected_cash", "cash_variance", "opened_at",
    ]


@admin.register(POSSale)
class POSSaleAdmin(admin.ModelAdmin):
    list_display = [
        "invoice_number", "status", "total_amount",
        "payment_method", "customer", "created_by", "created_at",
    ]
    list_filter = ["status", "payment_method", "session__organization"]
    search_fields = ["invoice_number", "customer__name"]
    readonly_fields = ["invoice_number", "subtotal", "tax_amount", "discount_amount", "total_amount"]
    inlines = [POSSaleItemInline, POSPaymentSplitInline]
