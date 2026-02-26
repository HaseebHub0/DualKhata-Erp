"""CRM admin."""
from django.contrib import admin

from .models import Customer, FollowUp, Lead


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ["name", "phone", "email", "city", "credit_limit", "outstanding_balance", "organization"]
    list_filter = ["organization", "city"]
    search_fields = ["name", "phone", "email", "ntn"]


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ["name", "phone", "status", "source", "assigned_to", "organization"]
    list_filter = ["status", "source", "organization"]
    search_fields = ["name", "phone", "email"]


@admin.register(FollowUp)
class FollowUpAdmin(admin.ModelAdmin):
    list_display = ["activity_type", "scheduled_at", "completed_at", "done_by"]
    list_filter = ["activity_type"]
