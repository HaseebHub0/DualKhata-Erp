"""Manufacturing views."""
from rest_framework import viewsets, permissions
from .models import BillOfMaterial, WorkOrder
from .serializers import BillOfMaterialSerializer, WorkOrderSerializer


class BillOfMaterialViewSet(viewsets.ModelViewSet):
    serializer_class = BillOfMaterialSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return BillOfMaterial.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class WorkOrderViewSet(viewsets.ModelViewSet):
    serializer_class = WorkOrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return WorkOrder.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(
            organization=self.request.user.organization,
            created_by=self.request.user,
        )
