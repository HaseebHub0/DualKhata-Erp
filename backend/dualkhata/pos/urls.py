"""POS URL configuration."""
from django.urls import path

from .views import (
    POSBarcodeScanView,
    POSProductListView,
    POSProductSearchView,
    POSSaleCreateView,
    POSSaleReceiptView,
    POSSaleRefundView,
    SessionCloseView,
    SessionCurrentView,
    SessionOpenView,
    TodaySummaryView,
)

app_name = "pos"

urlpatterns = [
    # Session
    path("session/open/",    SessionOpenView.as_view(),    name="session-open"),
    path("session/close/",   SessionCloseView.as_view(),   name="session-close"),
    path("session/current/", SessionCurrentView.as_view(), name="session-current"),

    # Products
    path("products/",                POSProductListView.as_view(),    name="product-list"),
    path("products/search/",         POSProductSearchView.as_view(),  name="product-search"),
    path("products/<str:barcode>/",  POSBarcodeScanView.as_view(),    name="barcode-scan"),

    # Sales
    path("sale/",                    POSSaleCreateView.as_view(),     name="sale-create"),
    path("sale/<int:pk>/receipt/",   POSSaleReceiptView.as_view(),    name="sale-receipt"),
    path("sale/<int:pk>/refund/",    POSSaleRefundView.as_view(),     name="sale-refund"),

    # Summary
    path("sales/today/",             TodaySummaryView.as_view(),      name="today-summary"),
]
