"""Reports URLs."""
from rest_framework.routers import DefaultRouter
from .views import (
    ReportDefinitionViewSet, ExportLogViewSet, 
    DashboardViewSet, AnalyticsReportsViewSet, ScheduledReportViewSet
)

app_name = "reports"
router = DefaultRouter()
router.register("dashboard", DashboardViewSet, basename="dashboard")
router.register("definitions", ReportDefinitionViewSet, basename="definition")
router.register("exports", ExportLogViewSet, basename="export")
router.register("analytics", AnalyticsReportsViewSet, basename="analytics")
router.register("schedule", ScheduledReportViewSet, basename="schedule")
urlpatterns = router.urls
