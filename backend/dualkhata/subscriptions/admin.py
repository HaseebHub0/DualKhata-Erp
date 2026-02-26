"""Admin configuration for the subscriptions app."""
from django.contrib import admin
from django.utils.html import format_html
from .models import CompanyModule, Invoice, Plan, PlanModule, Subscription


class PlanModuleInline(admin.TabularInline):
    model = PlanModule
    extra = 0
    fields = ["module_code", "is_included"]


@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "price_monthly", "price_annual", "max_users", "max_branches", "is_active", "is_featured"]
    list_filter = ["is_active", "is_featured"]
    prepopulated_fields = {"slug": ("name",)}
    inlines = [PlanModuleInline]
    ordering = ["sort_order"]


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = [
        "organization", "plan", "billing_cycle", "status",
        "trial_days_badge", "current_period_end", "auto_renew",
    ]
    list_filter = ["status", "billing_cycle", "plan"]
    search_fields = ["organization__name"]
    readonly_fields = ["trial_ends_at", "current_period_start", "current_period_end", "cancelled_at"]

    @admin.display(description="Trial Days Left")
    def trial_days_badge(self, obj):
        days = obj.trial_days_remaining
        if days > 0:
            color = "green" if days > 7 else "orange"
            return format_html('<span style="color:{}">{} days</span>', color, days)
        return "—"


@admin.register(CompanyModule)
class CompanyModuleAdmin(admin.ModelAdmin):
    list_display = ["organization", "module_code", "is_active", "is_addon", "activated_at", "expires_at"]
    list_filter = ["is_active", "is_addon", "module_code"]
    search_fields = ["organization__name"]


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = [
        "invoice_number", "organization", "invoice_type",
        "amount", "currency", "payment_method", "status", "paid_at",
    ]
    list_filter = ["status", "payment_method", "invoice_type"]
    search_fields = ["invoice_number", "transaction_id", "organization__name"]
    readonly_fields = ["invoice_number", "gateway_response", "paid_at"]
