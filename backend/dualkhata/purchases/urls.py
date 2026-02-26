"""Purchases URLs."""
from rest_framework.routers import DefaultRouter
from .views import (
    PurchaseOrderViewSet, SupplierViewSet, 
    PurchaseReceiptViewSet, PurchaseInvoiceViewSet, SupplierPaymentViewSet
)

app_name = "purchases"
router = DefaultRouter()
router.register("suppliers", SupplierViewSet, basename="supplier")
router.register("orders", PurchaseOrderViewSet, basename="order")
router.register("receipts", PurchaseReceiptViewSet, basename="receipt")
router.register("invoices", PurchaseInvoiceViewSet, basename="purchase-invoice")
router.register("payments", SupplierPaymentViewSet, basename="supplier-payment")
urlpatterns = router.urls
