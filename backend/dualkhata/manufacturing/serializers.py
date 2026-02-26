"""Manufacturing serializers."""
from rest_framework import serializers
from .models import BillOfMaterial, BOMLine, WorkOrder


class BOMLineSerializer(serializers.ModelSerializer):
    class Meta:
        model = BOMLine
        fields = ["id", "component", "quantity", "unit"]


class BillOfMaterialSerializer(serializers.ModelSerializer):
    lines = BOMLineSerializer(many=True, read_only=True)

    class Meta:
        model = BillOfMaterial
        fields = ["id", "name", "product", "quantity", "is_active", "notes", "organization", "lines"]
        read_only_fields = ["id"]


class WorkOrderSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkOrder
        fields = ["id", "bom", "quantity", "start_date", "end_date", "status", "notes", "organization", "created_at"]
        read_only_fields = ["id", "created_at"]
