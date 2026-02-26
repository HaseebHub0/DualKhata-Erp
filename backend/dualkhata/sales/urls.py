"""Sales URLs."""
from rest_framework.routers import DefaultRouter
from .views import SalesInvoiceViewSet, SalesOrderViewSet, PaymentViewSet, CreditNoteViewSet

app_name = "sales"
router = DefaultRouter()
router.register("orders", SalesOrderViewSet, basename="order")
router.register("invoices", SalesInvoiceViewSet, basename="sales-invoice")
router.register("payments", PaymentViewSet, basename="payment")
router.register("credit-notes", CreditNoteViewSet, basename="credit-note")
urlpatterns = router.urls
