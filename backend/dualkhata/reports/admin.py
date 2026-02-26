"""Reports admin."""
from django.contrib import admin

from .models import ExportLog, ReportDefinition


@admin.register(ReportDefinition)
class ReportDefinitionAdmin(admin.ModelAdmin):
    list_display = ["name", "report_type", "organization", "is_public", "created_by"]
    list_filter = ["report_type", "is_public", "organization"]
    search_fields = ["name"]


@admin.register(ExportLog)
class ExportLogAdmin(admin.ModelAdmin):
    list_display = ["pk", "report", "format", "generated_by", "completed_at"]
    list_filter = ["format"]
    readonly_fields = ["created_at", "updated_at"]
