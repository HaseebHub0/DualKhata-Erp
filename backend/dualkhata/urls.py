from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView,
)

api_v1_patterns = [
    # ── Authentication ──────────────────────────────────────────
    path("auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/token/verify/", TokenVerifyView.as_view(), name="token_verify"),
    path("auth/", include("dualkhata.accounts.urls", namespace="accounts")),

    # ── Apps ────────────────────────────────────────────────────
    path("", include("dualkhata.subscriptions.urls", namespace="subscriptions")),
    path("pos/", include("dualkhata.pos.urls", namespace="pos")),
    path("inventory/", include("dualkhata.inventory.urls", namespace="inventory")),
    path("sales/", include("dualkhata.sales.urls", namespace="sales")),
    path("purchases/", include("dualkhata.purchases.urls", namespace="purchases")),
    path("finance/", include("dualkhata.finance.urls", namespace="finance")),
    path("hrm/", include("dualkhata.hrm.urls", namespace="hrm")),
    path("manufacturing/", include("dualkhata.manufacturing.urls", namespace="manufacturing")),
    path("crm/", include("dualkhata.crm.urls", namespace="crm")),
    path("reports/", include("dualkhata.reports.urls", namespace="reports")),

    # ── OpenAPI / Docs ──────────────────────────────────────────
    path("schema/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include(api_v1_patterns)),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

