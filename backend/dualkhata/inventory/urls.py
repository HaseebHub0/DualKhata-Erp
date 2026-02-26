"""Inventory URL configuration."""
from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    AdjustmentHistoryView,
    BrandViewSet,
    CategoryViewSet,
    ProductExportView,
    ProductImportView,
    ProductLowStockView,
    ProductOutOfStockView,
    ProductViewSet,
    StockAdjustView,
    StockMovementHistoryView,
    StockOverviewView,
    StockTransferViewSet,
    StockValuationView,
    UnitViewSet,
    WarehouseViewSet,
)

app_name = "inventory"

router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("brands", BrandViewSet, basename="brand")
router.register("units", UnitViewSet, basename="unit")
router.register("products", ProductViewSet, basename="product")
router.register("warehouses", WarehouseViewSet, basename="warehouse")
router.register("transfers", StockTransferViewSet, basename="transfer")

urlpatterns = [
    # Product actions (Register custom paths before the router's catch-all)
    path("products/low-stock/",   ProductLowStockView.as_view(),   name="product-low-stock"),
    path("products/out-of-stock/", ProductOutOfStockView.as_view(), name="product-out-of-stock"),
    path("products/import/",      ProductImportView.as_view(),     name="product-import"),
    path("products/export/",      ProductExportView.as_view(),     name="product-export"),

    *router.urls,

    # Stock actions
    path("stock/",                     StockOverviewView.as_view(),       name="stock-overview"),
    path("stock/adjust/",              StockAdjustView.as_view(),         name="stock-adjust"),
    path("stock/adjustments/",         AdjustmentHistoryView.as_view(),   name="adjustment-history"),
    path("stock/movements/<int:product_id>/", StockMovementHistoryView.as_view(), name="movement-history"),
    path("stock/valuation/",           StockValuationView.as_view(),      name="stock-valuation"),
]
