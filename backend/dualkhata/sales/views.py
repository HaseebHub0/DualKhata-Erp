from django.db import transaction
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import SalesInvoice, SalesOrder, Payment, CreditNote
from .serializers import (
    SalesInvoiceSerializer, SalesOrderSerializer, 
    PaymentSerializer, CreditNoteSerializer
)
from .services import convert_order_to_invoice


class SalesOrderViewSet(viewsets.ModelViewSet):
    serializer_class = SalesOrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SalesOrder.objects.filter(organization=self.request.user.organization)\
            .select_related("customer").prefetch_related("items")

    def perform_create(self, serializer):
        serializer.save(
            organization=self.request.user.organization,
            created_by=self.request.user,
        )

    @action(detail=True, methods=["POST"])
    def confirm(self, request, pk=None):
        order = self.get_object()
        if order.status != SalesOrder.Status.DRAFT:
            return Response({"error": "Only draft orders can be confirmed"}, status=status.HTTP_400_BAD_REQUEST)
        
        order.status = SalesOrder.Status.CONFIRMED
        order.save()
        return Response(self.get_serializer(order).data)

    @action(detail=True, methods=["POST"])
    def convert_to_invoice(self, request, pk=None):
        order = self.get_object()
        if hasattr(order, "invoice"):
            return Response({"error": "Invoice already exists for this order"}, status=status.HTTP_400_BAD_REQUEST)
        
        invoice = convert_order_to_invoice(order)
        return Response(SalesInvoiceSerializer(invoice).data)


class SalesInvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = SalesInvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SalesInvoice.objects.filter(organization=self.request.user.organization)\
            .select_related("customer").prefetch_related("items", "payments")

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)

    @action(detail=True, methods=["GET"])
    def pdf(self, request, pk=None):
        from django.template.loader import render_to_string
        from django.http import HttpResponse
        from weasyprint import HTML
        import tempfile

        invoice = self.get_object()
        organization = request.user.organization
        items = invoice.items.all().select_related("product")

        context = {
            "invoice": invoice,
            "organization": organization,
            "items": items,
        }

        html_string = render_to_string("sales/invoice_pdf.html", context)
        html = HTML(string=html_string, base_url=request.build_absolute_uri("/"))
        
        # Generator for PDF
        pdf_file = html.write_pdf()

        response = HttpResponse(content_type="application/pdf")
        response["Content-Disposition"] = f'attachment; filename="Invoice_{invoice.invoice_number}.pdf"'
        response.write(pdf_file)
        return response


class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Payment.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        with transaction.atomic():
            payment = serializer.save(organization=self.request.user.organization)
            invoice = payment.invoice
            invoice.paid_amount += payment.amount
            invoice.balance_due = invoice.total - invoice.paid_amount
            if invoice.balance_due <= 0:
                invoice.status = SalesInvoice.Status.PAID
            else:
                invoice.status = SalesInvoice.Status.PARTIAL
            invoice.save()


class CreditNoteViewSet(viewsets.ModelViewSet):
    serializer_class = CreditNoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CreditNote.objects.filter(organization=self.request.user.organization)

    def perform_create(self, serializer):
        serializer.save(organization=self.request.user.organization)
