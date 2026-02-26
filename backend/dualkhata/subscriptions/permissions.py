"""DRF permission classes for module-level access control."""
from rest_framework.permissions import BasePermission

from .services import ModuleService


class HasModuleAccess(BasePermission):
    """
    Check that the requesting user's organization has the required module active.

    Usage in a ViewSet:
        permission_classes = [IsAuthenticated, HasModuleAccess]
        required_module = "pos"
    """

    message = "Your current plan does not include access to this module. Please upgrade."

    def has_permission(self, request, view):
        module_code = getattr(view, "required_module", None)
        if not module_code:
            return True  # No module required
        if not request.user or not request.user.is_authenticated:
            return False
        if not request.user.organization:
            return False
        return ModuleService.has_access(request.user.organization, module_code)


class IsOrgMember(BasePermission):
    """User must belong to an organization."""

    message = "You must be part of an organization to perform this action."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.organization is not None
        )
