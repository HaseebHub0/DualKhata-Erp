from datetime import date
from rest_framework import viewsets, permissions, response, decorators
from django.http import HttpResponse
from .models import ReportDefinition, ExportLog, ScheduledReport
from .serializers import (
    ReportDefinitionSerializer, ExportLogSerializer, ScheduledReportSerializer
)
from .services import DashboardService, ReportService, ExportService

class DashboardViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        data = DashboardService.get_summary(request.user.organization)
        return response.Response(data)

class ReportDefinitionViewSet(viewsets.ModelViewSet):
    serializer_class = ReportDefinitionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ReportDefinition.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(
            organization=self.request.user.organization,
            created_by=self.request.user,
        )

class AnalyticsReportsViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def _export_response(self, request, title, data):
        export_format = request.query_params.get('format')
        if not data or not data.get('data'):
            return response.Response(data)

        rows = data['data']
        headers = list(rows[0].keys())

        if export_format == 'excel':
            buffer = ExportService.generate_excel(title, headers, rows)
            res = HttpResponse(
                buffer,
                content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            )
            res['Content-Disposition'] = f'attachment; filename="{title}.xlsx"'
            return res
        
        if export_format == 'pdf':
            buffer = ExportService.generate_pdf(request.user.organization, title, headers, rows)
            res = HttpResponse(buffer, content_type='application/pdf')
            res['Content-Disposition'] = f'attachment; filename="{title}.pdf"'
            return res

        return response.Response(data)

    @decorators.action(detail=False, methods=['get'])
    def sales_summary(self, request):
        date_from = request.query_params.get('date_from') or request.query_params.get('from') or date.today().replace(day=1)
        date_to = request.query_params.get('date_to') or request.query_params.get('to') or date.today()
        data = ReportService.get_sales_report(request.user.organization, date_from, date_to)
        return self._export_response(request, "Sales Summary Report", data)

    @decorators.action(detail=False, methods=['get'])
    def inventory_valuation(self, request):
        data = ReportService.get_inventory_valuation(request.user.organization)
        # Transform for export consistency
        export_data = {'data': data['items']}
        return self._export_response(request, "Inventory Valuation Report", export_data)

    @decorators.action(detail=False, methods=['get'])
    def purchase_summary(self, request):
        date_from = request.query_params.get('from') or date.today().replace(day=1)
        date_to = request.query_params.get('to') or date.today()
        data = ReportService.get_purchase_report(request.user.organization, date_from, date_to)
        return self._export_response(request, "Purchase Summary Report", data)

    @decorators.action(detail=False, methods=['get'])
    def inventory_aging(self, request):
        data = ReportService.get_inventory_aging(request.user.organization)
        return self._export_response(request, "Inventory Aging Report", data)

    @decorators.action(detail=False, methods=['get'])
    def finance_pnl(self, request):
        date_from = request.query_params.get('from') or date.today().replace(day=1)
        date_to = request.query_params.get('to') or date.today()
        data = ReportService.get_finance_pnl(request.user.organization, date_from, date_to)
        # Transform for export consistency if needed, P&L is usually its own format
        # but for now we'll allow table export of the top-level categories
        export_data = {'data': data.get('categories', [])}
        return self._export_response(request, "Finance P&L Statement", export_data)

class ScheduledReportViewSet(viewsets.ModelViewSet):
    serializer_class = ScheduledReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ScheduledReport.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)

class ExportLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ExportLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ExportLog.objects.filter(organization=self.request.user.organization)
