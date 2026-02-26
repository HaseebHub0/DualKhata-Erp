"""Reports serializers."""
from rest_framework import serializers
from .models import ExportLog, ReportDefinition, ScheduledReport


class ReportDefinitionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReportDefinition
        fields = [
            "id", "name", "report_type", "filters", "columns",
            "is_public", "organization", "created_by", "created_at",
        ]
        read_only_fields = ["id", "created_at", "created_by"]


class ExportLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExportLog
        fields = ["id", "report", "format", "file_url", "generated_by", "completed_at", "error", "created_at"]
        read_only_fields = ["id", "created_at"]


class ScheduledReportSerializer(serializers.ModelSerializer):
    definition_name = serializers.ReadOnlyField(source="definition.name")

    class Meta:
        model = ScheduledReport
        fields = [
            "id", "definition", "definition_name", "frequency",
            "recipients", "last_sent", "is_active", "created_at"
        ]
        read_only_fields = ["id", "last_sent", "created_at"]
