"""Expanded User model with roles, organization, and profile."""
from __future__ import annotations

from django.contrib.auth.models import AbstractUser
from django.db import models

from dualkhata.core.models import SoftDeleteModel, TimestampedModel


class Organization(TimestampedModel):
    """A tenant/company using DualKhata ERP."""

    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True, max_length=255)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    logo = models.ImageField(upload_to="org/logos/", null=True, blank=True)
    is_active = models.BooleanField(default=True)
    tax_id = models.CharField("Tax / NTN Number", max_length=50, blank=True)

    class Meta:
        db_table = "accounts_organization"
        verbose_name = "Organization"
        verbose_name_plural = "Organizations"

    def __str__(self) -> str:
        return self.name


class Role(TimestampedModel):
    """Fine-grained role assigned to users within an organization."""

    class RoleChoice(models.TextChoices):
        SUPER_ADMIN = "super_admin", "Super Admin"
        ORG_ADMIN = "org_admin", "Organization Admin"
        MANAGER = "manager", "Manager"
        CASHIER = "cashier", "Cashier"
        INVENTORY_CLERK = "inventory_clerk", "Inventory Clerk"
        ACCOUNTANT = "accountant", "Accountant"
        HR_MANAGER = "hr_manager", "HR Manager"
        SALESMAN = "salesman", "Salesman"
        VIEWER = "viewer", "Viewer"

    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="roles",
        null=True,
        blank=True,
        help_text="Null means system-wide role.",
    )
    name = models.CharField(max_length=100, choices=RoleChoice.choices)
    description = models.TextField(blank=True)
    permissions = models.JSONField(
        default=dict,
        help_text="Module-level permission map: {module: [read, write, delete]}",
    )

    class Meta:
        db_table = "accounts_role"
        unique_together = [("organization", "name")]

    def __str__(self) -> str:
        org = self.organization.name if self.organization else "System"
        return f"{self.get_name_display()} @ {org}"


class User(AbstractUser, TimestampedModel, SoftDeleteModel):
    """Custom user model for DualKhata ERP."""

    organization = models.ForeignKey(
        Organization,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
    )
    role = models.ForeignKey(
        Role,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
    )
    phone = models.CharField(max_length=20, blank=True)
    avatar = models.ImageField(upload_to="users/avatars/", null=True, blank=True)

    class Meta:
        db_table = "accounts_user"
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self) -> str:
        return self.get_full_name() or self.username


class UserProfile(TimestampedModel):
    """Extended profile data for a user."""

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    bio = models.TextField(blank=True)
    cnic = models.CharField("CNIC", max_length=15, blank=True)
    emergency_contact = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    joining_date = models.DateField(null=True, blank=True)

    class Meta:
        db_table = "accounts_user_profile"

    def __str__(self) -> str:
        return f"Profile — {self.user}"
