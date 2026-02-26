"""Core permission classes."""
from rest_framework.permissions import BasePermission

class IsOrgMember(BasePermission):
    """User must belong to an organization."""

    message = "You must be part of an organization to perform this action."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.organization is not None
        )
