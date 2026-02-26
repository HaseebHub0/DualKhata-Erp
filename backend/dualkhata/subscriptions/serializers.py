"""Serializers for the subscriptions app."""
from rest_framework import serializers
from .constants import MODULES
from .models import CompanyModule, Invoice, Plan, PlanModule, Subscription


class PlanModuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlanModule
        fields = ["module_code", "is_included"]


class PlanSerializer(serializers.ModelSerializer):
    plan_modules = PlanModuleSerializer(many=True, read_only=True)

    class Meta:
        model = Plan
        fields = [
            "id", "name", "slug", "description",
            "price_monthly", "price_annual",
            "max_users", "max_branches", "max_products",
            "is_active", "is_featured", "sort_order",
            "plan_modules",
        ]


class SubscriptionSerializer(serializers.ModelSerializer):
    plan = PlanSerializer(read_only=True)
    trial_days_remaining = serializers.IntegerField(read_only=True)
    is_active = serializers.BooleanField(read_only=True)

    class Meta:
        model = Subscription
        fields = [
            "id", "plan", "billing_cycle", "status",
            "trial_ends_at", "current_period_start", "current_period_end",
            "auto_renew", "amount", "cancelled_at",
            "trial_days_remaining", "is_active",
        ]
        read_only_fields = fields


class SubscriptionUpgradeSerializer(serializers.Serializer):
    plan_id = serializers.IntegerField()
    billing_cycle = serializers.ChoiceField(choices=["monthly", "annual"])
    payment_method = serializers.ChoiceField(
        choices=["jazzcash", "easypaisa", "bank_transfer"],
        default="jazzcash",
    )
    return_url = serializers.URLField(required=False, default="http://localhost:5173/settings/billing")


class CompanyModuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyModule
        fields = ["id", "module_code", "is_active", "is_addon", "activated_at", "expires_at"]
        read_only_fields = fields


class ModuleActivateSerializer(serializers.Serializer):
    module_code = serializers.CharField(max_length=50)
    payment_method = serializers.ChoiceField(
        choices=["jazzcash", "easypaisa", "bank_transfer"],
        default="jazzcash",
    )
    return_url = serializers.URLField(required=False, default="http://localhost:5173/marketplace")


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = [
            "id", "invoice_number", "invoice_type",
            "amount", "currency", "payment_method", "status",
            "description", "transaction_id", "paid_at", "created_at",
        ]
        read_only_fields = fields


class ModuleRegistrySerializer(serializers.Serializer):
    """Serializes the static module registry with live org-specific data."""
    code = serializers.CharField()
    name = serializers.CharField()
    description = serializers.CharField()
    icon = serializers.CharField()
    price_addon = serializers.IntegerField()
    is_core = serializers.BooleanField()
    is_active = serializers.BooleanField()
    is_included_in_plan = serializers.BooleanField()
