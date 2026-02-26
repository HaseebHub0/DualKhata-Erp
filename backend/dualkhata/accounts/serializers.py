"""
Serializers for accounts app — JWT auth, registration, user CRUD.
"""
from __future__ import annotations

from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Organization, Role, User, UserProfile


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ["id", "name", "slug", "phone", "email", "address", "logo", "is_active", "tax_id"]
        read_only_fields = ["id", "slug"]


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ["id", "organization", "name", "description", "permissions"]
        read_only_fields = ["id"]


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ["bio", "cnic", "emergency_contact", "address", "date_of_birth", "joining_date"]


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    organization = OrganizationSerializer(read_only=True)
    role = RoleSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "phone", "avatar", "organization", "role", "profile",
            "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, label="Confirm Password")
    company_name = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ["username", "email", "first_name", "last_name", "phone", "password", "password2", "company_name"]

    def validate(self, attrs):
        if attrs["password"] != attrs.pop("password2"):
            raise serializers.ValidationError({"password2": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        company_name = validated_data.pop("company_name")
        
        # 1. Create Organization
        import django.utils.text
        slug = django.utils.text.slugify(company_name)
        # Ensure slug uniqueness (simple version for now)
        base_slug = slug
        counter = 1
        while Organization.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1
            
        organization = Organization.objects.create(
            name=company_name,
            slug=slug,
            email=validated_data.get("email", "")
        )
        
        # 2. Create Default Roles for this organization
        default_roles = [
            (Role.RoleChoice.ORG_ADMIN, "Full administrative access.", {"all": ["read", "write", "delete"]}),
            (Role.RoleChoice.MANAGER, "Manage daily operations.", {"inventory": ["read", "write"], "sales": ["read", "write"]}),
            (Role.RoleChoice.CASHIER, "POS and basic sales.", {"pos": ["read", "write"], "sales": ["read"]}),
        ]
        
        main_role = None
        for r_name, r_desc, r_perms in default_roles:
            role = Role.objects.create(
                organization=organization,
                name=r_name,
                description=r_desc,
                permissions=r_perms
            )
            if r_name == Role.RoleChoice.ORG_ADMIN:
                main_role = role
        
        # 3. Create User
        user = User.objects.create_user(
            organization=organization,
            role=main_role,
            **validated_data
        )
        return user


class UserManagementSerializer(serializers.ModelSerializer):
    """Serializer for administrative user management."""
    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "phone", "role", "is_active", "created_at"
        ]
        read_only_fields = ["id", "created_at"]

    def create(self, validated_data):
        organization = self.context['request'].user.organization
        # Start with a random password for invited users, they should reset it
        import secrets
        password = secrets.token_urlsafe(12)
        user = User.objects.create_user(
            organization=organization,
            **validated_data
        )
        user.set_password(password)
        user.save()
        return user


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    new_password2 = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["new_password2"]:
            raise serializers.ValidationError({"new_password2": "Passwords do not match."})
        return attrs


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Inject user details into the JWT token response."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["username"] = user.username
        token["email"] = user.email
        token["role"] = user.role.name if user.role else None
        token["org_id"] = user.organization_id
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
