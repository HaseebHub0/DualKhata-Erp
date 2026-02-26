from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Supplier, PurchaseOrder, PurchaseReceipt, PurchaseInvoice, SupplierPayment
from .serializers import (
    SupplierSerializer, PurchaseOrderSerializer, 
    PurchaseReceiptSerializer, PurchaseInvoiceSerializer, SupplierPaymentSerializer
)


from .services import receive_goods


class SupplierViewSet(viewsets.ModelViewSet):
    serializer_class = SupplierSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Supplier.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)


class PurchaseOrderViewSet(viewsets.ModelViewSet):
    serializer_class = PurchaseOrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return PurchaseOrder.objects.filter(organization=self.request.user.organization)\
            .select_related("supplier").prefetch_related("items")

    def perform_create(self, serializer):
        serializer.save(
            organization=self.request.user.organization,
            created_by=self.request.user,
        )

    @action(detail=True, methods=["POST"])
    def send(self, request, pk=None):
        po = self.get_object()
        po.status = PurchaseOrder.Status.SENT
        po.save()
        return Response({"status": "PO sent to supplier"})

    @action(detail=True, methods=["POST"])
    def receive(self, request, pk=None):
        po = self.get_object()
        warehouse_id = request.data.get("warehouse_id")
        items = request.data.get("items") # list of {product_id, quantity}
        
        if not warehouse_id or not items:
            return Response({"error": "warehouse_id and items are required"}, status=status.HTTP_400_BAD_REQUEST)
        
        receipt = receive_goods(po, items, warehouse_id)
        return Response(PurchaseReceiptSerializer(receipt).data)


class PurchaseReceiptViewSet(viewsets.ModelViewSet):
    serializer_class = PurchaseReceiptSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return PurchaseReceipt.objects.filter(organization=self.request.user.organization)\
            .select_related("purchase_order").prefetch_related("items")


class PurchaseInvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = PurchaseInvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return PurchaseInvoice.objects.filter(organization=self.request.user.organization)\
            .select_related("supplier", "purchase_order")


class SupplierPaymentViewSet(viewsets.ModelViewSet):
    serializer_class = SupplierPaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SupplierPayment.objects.filter(organization=self.request.user.organization)
