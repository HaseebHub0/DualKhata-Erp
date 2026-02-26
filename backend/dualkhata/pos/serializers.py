"""POS serializers — flat & fast for the POS interface."""
from decimal import Decimal

from rest_framework import serializers

from dualkhata.inventory.models import Product, Category
from .models import POSPaymentSplit, POSSale, POSSaleItem, POSSession, Terminal


# ── Product (POS-optimized flat serializer) ────────────────────────────────────

class POSCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name"]


class POSProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    stock_quantity = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id", "name", "sku", "barcode",
            "selling_price", "tax_rate",
            "category", "category_name",
            "stock_quantity", "image_url",
            "is_active",
        ]

    def get_stock_quantity(self, obj):
        # Annotated in the view queryset
        return getattr(obj, "total_stock", 0)

    def get_image_url(self, obj):
        request = self.context.get("request")
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None


# ── Session ────────────────────────────────────────────────────────────────────

class SessionOpenSerializer(serializers.Serializer):
    opening_cash = serializers.DecimalField(max_digits=12, decimal_places=2, default=0)
    warehouse_id = serializers.IntegerField(required=False, allow_null=True)
    terminal_id = serializers.IntegerField(required=False, allow_null=True)


class SessionCloseSerializer(serializers.Serializer):
    closing_cash = serializers.DecimalField(max_digits=12, decimal_places=2)
    notes = serializers.CharField(required=False, allow_blank=True, default="")


class POSSessionSerializer(serializers.ModelSerializer):
    cashier_name = serializers.SerializerMethodField()
    warehouse_name = serializers.CharField(source="warehouse.name", read_only=True)

    class Meta:
        model = POSSession
        fields = [
            "id", "status", "opened_at", "closed_at",
            "opening_cash", "closing_cash", "expected_cash", "cash_variance",
            "total_sales_count", "total_sales_amount",
            "total_cash_received", "total_card_received",
            "cashier_name", "warehouse_name", "notes",
        ]

    def get_cashier_name(self, obj):
        if obj.cashier:
            return obj.cashier.get_full_name() or obj.cashier.username
        return "—"


# ── Sale creation ──────────────────────────────────────────────────────────────

class SaleItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.DecimalField(max_digits=12, decimal_places=4)
    unit_price = serializers.DecimalField(max_digits=12, decimal_places=2)
    discount_percent = serializers.DecimalField(max_digits=5, decimal_places=2, default=0)
    tax_percent = serializers.DecimalField(max_digits=5, decimal_places=2, required=False)


class PaymentSplitInputSerializer(serializers.Serializer):
    method = serializers.ChoiceField(choices=POSSale.PaymentMethod.choices)
    amount = serializers.DecimalField(max_digits=14, decimal_places=2)


class POSSaleCreateSerializer(serializers.Serializer):
    items = SaleItemInputSerializer(many=True)
    payment_method = serializers.ChoiceField(choices=POSSale.PaymentMethod.choices)
    amount_received = serializers.DecimalField(max_digits=14, decimal_places=2)
    customer_id = serializers.IntegerField(required=False, allow_null=True)
    splits = PaymentSplitInputSerializer(many=True, required=False)
    notes = serializers.CharField(required=False, allow_blank=True, default="")

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("At least one item is required.")
        return value


# ── Sale receipt / list ────────────────────────────────────────────────────────

class POSSaleItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_sku = serializers.CharField(source="product.sku", read_only=True)

    class Meta:
        model = POSSaleItem
        fields = [
            "id", "product", "product_name", "product_sku",
            "quantity", "unit_price", "discount_percent", "tax_percent", "line_total",
        ]


class POSPaymentSplitSerializer(serializers.ModelSerializer):
    class Meta:
        model = POSPaymentSplit
        fields = ["method", "amount"]


class POSSaleReceiptSerializer(serializers.ModelSerializer):
    items = POSSaleItemSerializer(many=True, read_only=True)
    payment_splits = POSPaymentSplitSerializer(many=True, read_only=True)
    customer_name = serializers.SerializerMethodField()
    cashier_name = serializers.SerializerMethodField()
    session_id = serializers.IntegerField(source="session.id", read_only=True)
    org_name = serializers.SerializerMethodField()

    class Meta:
        model = POSSale
        fields = [
            "id", "invoice_number", "status",
            "subtotal", "tax_amount", "discount_amount", "total_amount",
            "amount_received", "change_amount", "payment_method",
            "customer_name", "cashier_name", "org_name", "session_id",
            "notes", "created_at",
            "items", "payment_splits",
        ]

    def get_customer_name(self, obj):
        return str(obj.customer) if obj.customer else "Walk-in Customer"

    def get_cashier_name(self, obj):
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        return "—"

    def get_org_name(self, obj):
        return obj.session.organization.name if obj.session else "—"


class POSSaleListSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    items_count = serializers.IntegerField(source="items.count", read_only=True)

    class Meta:
        model = POSSale
        fields = [
            "id", "invoice_number", "status",
            "total_amount", "payment_method",
            "customer_name", "items_count", "created_at",
        ]

    def get_customer_name(self, obj):
        return str(obj.customer) if obj.customer else "Walk-in"
