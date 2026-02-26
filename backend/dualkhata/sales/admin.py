"""Sales admin."""
from django.contrib import admin
from .models import SalesInvoice, SalesOrder, SalesOrderItem, Payment, CreditNote


class SalesOrderItemInline(admin.TabularInline):
    model = SalesOrderItem
    extra = 1
    fields = ["product", "quantity", "unit_price", "discount", "total"]


@admin.register(SalesOrder)
class SalesOrderAdmin(admin.ModelAdmin):
    list_display = ["order_number", "customer", "status", "total", "order_date"]
    list_filter = ["status", "organization"]
    search_fields = ["order_number", "customer__name"]
    inlines = [SalesOrderItemInline]


@admin.register(SalesInvoice)
class SalesInvoiceAdmin(admin.ModelAdmin):
    list_display = ["invoice_number", "customer", "total", "paid_amount", "status", "date", "due_date"]
    list_filter = ["status", "organization"]
    search_fields = ["invoice_number", "customer__name"]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["invoice", "amount", "method", "date"]
    list_filter = ["method", "date"]


@admin.register(CreditNote)
class CreditNoteAdmin(admin.ModelAdmin):
    list_display = ["invoice", "amount", "status", "created_at"]
