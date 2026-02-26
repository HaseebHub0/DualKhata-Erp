"""Purchases serializers."""
from rest_framework import serializers
from .models import (
    PurchaseOrder, PurchaseOrderItem, Supplier,
    PurchaseReceipt, PurchaseReceiptItem, PurchaseInvoice, SupplierPayment
)


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = [
            "id", "name", "phone", "email", "address", "ntn",
            "credit_limit", "outstanding_balance", "opening_balance",
            "payment_terms", "is_active", "organization",
        ]
        read_only_fields = ["id"]


class PurchaseOrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = PurchaseOrderItem
        fields = ["id", "product", "product_name", "quantity", "received_qty", "unit_cost", "tax", "total"]


class PurchaseOrderSerializer(serializers.ModelSerializer):
    items = PurchaseOrderItemSerializer(many=True, required=False)
    supplier_name = serializers.CharField(source="supplier.name", read_only=True)

    class Meta:
        model = PurchaseOrder
        fields = [
            "id", "po_number", "supplier", "supplier_name", "organization", "date",
            "expected_date", "status", "subtotal", "tax", "total", "notes", "items", "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])
        po = PurchaseOrder.objects.create(**validated_data)
        for item in items_data:
            PurchaseOrderItem.objects.create(order=po, **item)
        return po


class PurchaseReceiptItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = PurchaseReceiptItem
        fields = ["id", "product", "product_name", "ordered_qty", "received_qty"]


class PurchaseReceiptSerializer(serializers.ModelSerializer):
    items = PurchaseReceiptItemSerializer(many=True, required=False)

    class Meta:
        model = PurchaseReceipt
        fields = ["id", "purchase_order", "receipt_number", "received_date", "notes", "items"]

    def create(self, items_data=None, **validated_data):
        receipt = PurchaseReceipt.objects.create(**validated_data)
        if items_data:
            for item in items_data:
                PurchaseReceiptItem.objects.create(receipt=receipt, **item)
        return receipt


class PurchaseInvoiceSerializer(serializers.ModelSerializer):
    supplier_name = serializers.CharField(source="supplier.name", read_only=True)

    class Meta:
        model = PurchaseInvoice
        fields = [
            "id", "supplier", "supplier_name", "purchase_order", "bill_number",
            "date", "due_date", "total", "paid_amount", "status", "organization"
        ]
        read_only_fields = ["id"]


class SupplierPaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupplierPayment
        fields = ["id", "invoice", "date", "amount", "method", "reference", "created_at"]
        read_only_fields = ["id", "created_at"]
