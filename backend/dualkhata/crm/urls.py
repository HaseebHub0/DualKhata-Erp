"""CRM URLs."""
from rest_framework.routers import DefaultRouter
from .views import CustomerViewSet, LeadViewSet, FollowUpViewSet

app_name = "crm"
router = DefaultRouter()
router.register("customers", CustomerViewSet, basename="customer")
router.register("leads", LeadViewSet, basename="lead")
router.register("follow-ups", FollowUpViewSet, basename="follow-up")
urlpatterns = router.urls
