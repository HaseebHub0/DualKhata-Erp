"""Sales serializers."""
from rest_framework import serializers
from .models import SalesInvoice, SalesOrder, SalesOrderItem, SalesInvoiceItem, Payment, CreditNote


class SalesOrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = SalesOrderItem
        fields = ["id", "product", "product_name", "quantity", "unit_price", "discount", "total"]


class SalesOrderSerializer(serializers.ModelSerializer):
    items = SalesOrderItemSerializer(many=True, required=False)
    customer_name = serializers.CharField(source="customer.name", read_only=True)

    class Meta:
        model = SalesOrder
        fields = [
            "id", "order_number", "customer", "customer_name", "organization", "date", "delivery_date",
            "status", "subtotal", "tax", "discount", "total", "notes", "items", "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])
        order = SalesOrder.objects.create(**validated_data)
        for item in items_data:
            SalesOrderItem.objects.create(order=order, **item)
        return order


class SalesInvoiceItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = SalesInvoiceItem
        fields = ["id", "product", "product_name", "quantity", "unit_price", "discount", "tax", "total"]


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ["id", "invoice", "date", "amount", "method", "reference", "notes", "created_at"]
        read_only_fields = ["id", "created_at"]


class SalesInvoiceSerializer(serializers.ModelSerializer):
    items = SalesInvoiceItemSerializer(many=True, read_only=True)
    customer_name = serializers.CharField(source="customer.name", read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)

    class Meta:
        model = SalesInvoice
        fields = [
            "id", "invoice_number", "sales_order", "customer", "customer_name", "organization",
            "date", "due_date", "total", "paid_amount", "balance_due", "status", "items", "payments"
        ]
        read_only_fields = ["id", "balance_due"]


class CreditNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = CreditNote
        fields = ["id", "invoice", "reason", "amount", "status", "created_at"]
        read_only_fields = ["id", "created_at"]
