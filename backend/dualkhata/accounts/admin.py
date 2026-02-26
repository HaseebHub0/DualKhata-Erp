"""Admin registrations for accounts app."""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import Organization, Role, User, UserProfile


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "email", "phone", "is_active", "created_at"]
    search_fields = ["name", "slug", "email"]
    list_filter = ["is_active"]


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ["name", "organization", "created_at"]
    list_filter = ["name", "organization"]
    search_fields = ["name"]


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = [
        "username", "email", "first_name", "last_name", "organization",
        "role", "is_active", "is_staff",
    ]
    list_filter = ["is_active", "is_staff", "organization", "role"]
    search_fields = ["username", "email", "first_name", "last_name", "phone"]
    fieldsets = BaseUserAdmin.fieldsets + (
        ("DualKhata", {"fields": ("organization", "role", "phone", "avatar")}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("DualKhata", {"fields": ("organization", "role", "phone")}),
    )


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "cnic", "joining_date", "date_of_birth"]
    search_fields = ["user__username", "cnic"]
