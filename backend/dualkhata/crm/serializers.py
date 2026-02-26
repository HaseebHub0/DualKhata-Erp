"""CRM serializers."""
from rest_framework import serializers
from .models import Customer, FollowUp, Lead


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = [
            "id", "name", "phone", "email", "address", "city", "ntn",
            "credit_limit", "outstanding_balance", "opening_balance",
            "is_active", "notes", "organization", "assigned_to",
        ]
        read_only_fields = ["id"]


class LeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = [
            "id", "name", "phone", "email", "source", "status",
            "assigned_to", "converted_customer", "notes", "organization", "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class FollowUpSerializer(serializers.ModelSerializer):
    class Meta:
        model = FollowUp
        fields = [
            "id", "lead", "customer", "activity_type", "scheduled_at",
            "completed_at", "notes", "done_by", "created_at",
        ]
        read_only_fields = ["id", "created_at"]
