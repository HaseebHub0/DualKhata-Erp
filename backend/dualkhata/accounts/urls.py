from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ChangePasswordView, CustomTokenObtainPairView, 
    MeView, RegisterView, UserViewSet, RoleViewSet
)

app_name = "accounts"

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'roles', RoleViewSet, basename='role')

urlpatterns = [
    path("login/", CustomTokenObtainPairView.as_view(), name="login"),
    path("register/", RegisterView.as_view(), name="register"),
    path("me/", MeView.as_view(), name="me"),
    path("change-password/", ChangePasswordView.as_view(), name="change_password"),
    path("", include(router.urls)),
]
