"""Subscriptions URL configuration."""
from django.urls import path
from .views import (
    ActiveModulesView,
    InvoiceListView,
    ModuleActivateView,
    ModuleListView,
    PaymentCallbackView,
    PlanListView,
    SubscriptionCancelView,
    SubscriptionDetailView,
    SubscriptionUpgradeView,
)

app_name = "subscriptions"

urlpatterns = [
    # Plans
    path("plans/", PlanListView.as_view(), name="plan-list"),
    # Subscription
    path("subscription/", SubscriptionDetailView.as_view(), name="subscription-detail"),
    path("subscription/upgrade/", SubscriptionUpgradeView.as_view(), name="subscription-upgrade"),
    path("subscription/cancel/", SubscriptionCancelView.as_view(), name="subscription-cancel"),
    # Modules
    path("modules/", ModuleListView.as_view(), name="module-list"),
    path("modules/active/", ActiveModulesView.as_view(), name="module-active"),
    path("modules/activate/", ModuleActivateView.as_view(), name="module-activate"),
    # Payment callback (public)
    path("payment/callback/", PaymentCallbackView.as_view(), name="payment-callback"),
    # Invoices
    path("invoices/", InvoiceListView.as_view(), name="invoice-list"),
]
