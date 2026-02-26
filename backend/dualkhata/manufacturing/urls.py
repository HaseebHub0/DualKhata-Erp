"""Manufacturing URLs."""
from rest_framework.routers import DefaultRouter
from .views import BillOfMaterialViewSet, WorkOrderViewSet

app_name = "manufacturing"
router = DefaultRouter()
router.register("boms", BillOfMaterialViewSet, basename="bom")
router.register("work-orders", WorkOrderViewSet, basename="work-order")
urlpatterns = router.urls
