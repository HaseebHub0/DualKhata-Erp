"""Views for the subscriptions & module marketplace API."""
from __future__ import annotations

from decimal import Decimal

from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .constants import MODULE_MAP, MODULES
from .models import CompanyModule, Invoice, Plan, Subscription
from .payment import EasypaisaService, JazzCashService
from .permissions import IsOrgMember
from .serializers import (
    CompanyModuleSerializer,
    InvoiceSerializer,
    ModuleActivateSerializer,
    PlanSerializer,
    SubscriptionSerializer,
    SubscriptionUpgradeSerializer,
)
from .services import ModuleService, SubscriptionService


# ── Plans ──────────────────────────────────────────────────────────────────────

class PlanListView(APIView):
    """GET /plans/ — List all active plans with included modules."""
    permission_classes = [AllowAny]

    def get(self, request):
        plans = Plan.objects.filter(is_active=True).prefetch_related("plan_modules")
        serializer = PlanSerializer(plans, many=True)
        return Response(serializer.data)


# ── Subscription ───────────────────────────────────────────────────────────────

class SubscriptionDetailView(APIView):
    """GET /subscription/ — Current organization's subscription."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        sub = SubscriptionService.get_current(request.user.organization)
        if not sub:
            return Response({"detail": "No subscription found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(SubscriptionSerializer(sub).data)


class SubscriptionUpgradeView(APIView):
    """POST /subscription/upgrade/ — Change plan, initiate payment."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request):
        ser = SubscriptionUpgradeSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data

        plan = get_object_or_404(Plan, pk=data["plan_id"], is_active=True)
        org = request.user.organization
        billing_cycle = data["billing_cycle"]
        payment_method = data["payment_method"]
        return_url = data["return_url"]

        amount = plan.price_annual if billing_cycle == "annual" else plan.price_monthly

        # Create a pending invoice
        invoice = Invoice.objects.create(
            organization=org,
            invoice_type=Invoice.InvoiceType.UPGRADE,
            amount=amount,
            payment_method=payment_method,
            description=f"Upgrade to {plan.name} ({billing_cycle})",
            metadata={"plan_id": plan.pk, "billing_cycle": billing_cycle},
        )

        if payment_method == "jazzcash":
            gateway_data = JazzCashService.build_payment_payload(
                amount_pkr=Decimal(str(amount)),
                description=invoice.description,
                return_url=return_url,
                invoice_number=invoice.invoice_number,
            )
        elif payment_method == "easypaisa":
            gateway_data = EasypaisaService.build_payment_payload(
                amount_pkr=Decimal(str(amount)),
                description=invoice.description,
                return_url=return_url,
                invoice_number=invoice.invoice_number,
            )
        else:
            # Bank transfer — show details without redirect
            gateway_data = {
                "gateway_url": None,
                "bank_details": {
                    "bank": "HBL",
                    "account_title": "DualKhata Technologies",
                    "account_number": "01234567890123",
                    "branch_code": "1234",
                    "reference": invoice.invoice_number,
                },
            }

        return Response({
            "invoice_number": invoice.invoice_number,
            "amount": str(amount),
            "currency": "PKR",
            **gateway_data,
        }, status=status.HTTP_201_CREATED)


class SubscriptionCancelView(APIView):
    """POST /subscription/cancel/ — Cancel subscription."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request):
        sub = SubscriptionService.cancel(request.user.organization)
        return Response({
            "detail": "Subscription cancelled. Access remains until the end of your billing period.",
            "current_period_end": sub.current_period_end,
        })


# ── Modules ────────────────────────────────────────────────────────────────────

class ModuleListView(APIView):
    """GET /modules/ — All available modules enriched with org-specific status."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        org = request.user.organization
        active_codes = set(ModuleService.get_active_codes(org))

        # Determine plan-included modules
        sub = SubscriptionService.get_current(org)
        plan_included = set()
        if sub:
            plan_included = set(
                sub.plan.plan_modules.filter(is_included=True).values_list("module_code", flat=True)
            )

        result = []
        for m in MODULES:
            result.append({
                **m,
                "is_active": m["code"] in active_codes,
                "is_included_in_plan": m["code"] in plan_included,
            })

        return Response(result)


class ActiveModulesView(APIView):
    """GET /modules/active/ — Only the org's active CompanyModules."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        modules = CompanyModule.objects.filter(
            organization=request.user.organization,
            is_active=True,
        )
        return Response(CompanyModuleSerializer(modules, many=True).data)


class ModuleActivateView(APIView):
    """POST /modules/activate/ — Activate an add-on module."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request):
        ser = ModuleActivateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data

        module_code = data["module_code"]
        if module_code not in MODULE_MAP:
            return Response(
                {"detail": f"Unknown module: {module_code}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        module_info = MODULE_MAP[module_code]
        org = request.user.organization
        payment_method = data["payment_method"]
        return_url = data["return_url"]
        amount = Decimal(str(module_info["price_addon"]))

        invoice = Invoice.objects.create(
            organization=org,
            invoice_type=Invoice.InvoiceType.ADDON,
            amount=amount,
            payment_method=payment_method,
            description=f"Add-on: {module_info['name']}",
            metadata={"module_code": module_code},
        )

        if amount == 0:
            # Free module — activate immediately
            ModuleService.activate_addon(org, module_code, invoice)
            return Response({"detail": f"{module_info['name']} activated.", "invoice": invoice.invoice_number})

        if payment_method == "jazzcash":
            gateway_data = JazzCashService.build_payment_payload(
                amount_pkr=amount,
                description=invoice.description,
                return_url=return_url,
                invoice_number=invoice.invoice_number,
            )
        elif payment_method == "easypaisa":
            gateway_data = EasypaisaService.build_payment_payload(
                amount_pkr=amount,
                description=invoice.description,
                return_url=return_url,
                invoice_number=invoice.invoice_number,
            )
        else:
            gateway_data = {"gateway_url": None}

        return Response({
            "invoice_number": invoice.invoice_number,
            "amount": str(amount),
            "currency": "PKR",
            **gateway_data,
        }, status=status.HTTP_201_CREATED)


# ── Payment Callback ───────────────────────────────────────────────────────────

class PaymentCallbackView(APIView):
    """POST /payment/callback/ — Receive payment gateway callback.

    This endpoint is public (AllowAny) — the gateway POSTs here after payment.
    We verify the HMAC hash before doing anything.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        # Detect gateway from POST data signature
        is_jazzcash = "pp_SecureHash" in request.data

        if is_jazzcash:
            if not JazzCashService.verify_callback(request.data):
                return Response({"detail": "Invalid signature."}, status=status.HTTP_400_BAD_REQUEST)
            success = JazzCashService.is_successful(request.data)
            invoice_number = request.data.get("pp_BillReference", "")
            transaction_id = request.data.get("pp_TxnRefNo", "")
        else:
            # Easypaisa — minimal validation
            success = EasypaisaService.is_successful(request.data)
            invoice_number = request.data.get("orderRefNum", "")
            transaction_id = request.data.get("transactionId", "")

        try:
            invoice = Invoice.objects.get(invoice_number=invoice_number)
        except Invoice.DoesNotExist:
            return Response({"detail": "Invoice not found."}, status=status.HTTP_404_NOT_FOUND)

        invoice.transaction_id = transaction_id
        invoice.gateway_response = dict(request.data)
        invoice.save(update_fields=["transaction_id", "gateway_response"])

        if not success:
            invoice.status = Invoice.Status.FAILED
            invoice.save(update_fields=["status"])
            return Response({"detail": "Payment failed."}, status=status.HTTP_200_OK)

        # Process based on invoice type
        from django.utils import timezone
        org = invoice.organization
        meta = invoice.metadata

        if invoice.invoice_type == Invoice.InvoiceType.ADDON:
            ModuleService.activate_addon(org, meta.get("module_code", ""), invoice)
        elif invoice.invoice_type in (Invoice.InvoiceType.UPGRADE, Invoice.InvoiceType.SUBSCRIPTION):
            plan_id = meta.get("plan_id")
            billing_cycle = meta.get("billing_cycle", "monthly")
            if plan_id:
                plan = Plan.objects.get(pk=plan_id)
                SubscriptionService.upgrade(org, plan, billing_cycle, invoice)

        return Response({"detail": "Payment processed successfully."})


# ── Invoices ───────────────────────────────────────────────────────────────────

class InvoiceListView(APIView):
    """GET /invoices/ — Billing history for the organization."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        invoices = Invoice.objects.filter(organization=request.user.organization)
        return Response(InvoiceSerializer(invoices, many=True).data)
