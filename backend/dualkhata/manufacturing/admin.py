"""Manufacturing admin."""
from django.contrib import admin

from .models import BillOfMaterial, BOMLine, WorkOrder


class BOMLineInline(admin.TabularInline):
    model = BOMLine
    extra = 2
    fields = ["component", "quantity", "unit"]


@admin.register(BillOfMaterial)
class BillOfMaterialAdmin(admin.ModelAdmin):
    list_display = ["name", "product", "quantity", "is_active", "organization"]
    list_filter = ["is_active", "organization"]
    search_fields = ["name"]
    inlines = [BOMLineInline]


@admin.register(WorkOrder)
class WorkOrderAdmin(admin.ModelAdmin):
    list_display = ["pk", "bom", "quantity", "status", "start_date", "end_date"]
    list_filter = ["status", "organization"]
    search_fields = ["bom__name"]
