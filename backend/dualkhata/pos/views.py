"""POS API views — Session, Products, Sales."""
from __future__ import annotations

from django.db.models import Q, Sum
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from dualkhata.core.permissions import IsOrgMember
from dualkhata.inventory.models import Product, Stock, Category

from .models import POSSale, POSSession, Terminal
from .serializers import (
    POSCategorySerializer,
    POSProductSerializer,
    POSSaleCreateSerializer,
    POSSaleListSerializer,
    POSSaleReceiptSerializer,
    POSSessionSerializer,
    SessionCloseSerializer,
    SessionOpenSerializer,
)
from .services import POSSaleService


def get_org(request):
    return request.user.organization


# ── Session ────────────────────────────────────────────────────────────────────

class SessionOpenView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request):
        ser = SessionOpenSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        org = get_org(request)

        # Only one open session per cashier & org
        existing = POSSession.objects.filter(
            organization=org, cashier=request.user, status=POSSession.Status.OPEN
        ).first()
        if existing:
            return Response(
                {"detail": "You already have an open session.", "session": POSSessionSerializer(existing).data},
                status=status.HTTP_400_BAD_REQUEST,
            )

        warehouse = None
        if ser.validated_data.get("warehouse_id"):
            from dualkhata.inventory.models import Warehouse
            warehouse = Warehouse.objects.filter(
                pk=ser.validated_data["warehouse_id"], organization=org
            ).first()

        terminal = None
        if ser.validated_data.get("terminal_id"):
            terminal = Terminal.objects.filter(
                pk=ser.validated_data["terminal_id"], organization=org
            ).first()

        # Fallback 1: Use terminal's assigned warehouse if session warehouse is still None
        if not warehouse and terminal and terminal.warehouse:
            warehouse = terminal.warehouse

        # Fallback 2: Use organization's default warehouse
        if not warehouse:
            from dualkhata.inventory.models import Warehouse
            warehouse = Warehouse.objects.filter(organization=org, is_default=True).first()

        # Fallback 3: Use any available warehouse for the org
        if not warehouse:
            from dualkhata.inventory.models import Warehouse
            warehouse = Warehouse.objects.filter(organization=org).first()

        if not warehouse:
            return Response(
                {"detail": "No warehouse found for this organization. Please setup a warehouse in Inventory settings first."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        session = POSSession.objects.create(
            organization=org,
            cashier=request.user,
            warehouse=warehouse,
            terminal=terminal,
            opening_cash=ser.validated_data["opening_cash"],
        )
        return Response(POSSessionSerializer(session).data, status=status.HTTP_201_CREATED)


class SessionCloseView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request):
        ser = SessionCloseSerializer(data=request.data)
        ser.is_valid(raise_exception=True)

        session = POSSession.objects.filter(
            organization=get_org(request), cashier=request.user, status=POSSession.Status.OPEN
        ).first()
        if not session:
            return Response({"detail": "No open session found."}, status=status.HTTP_404_NOT_FOUND)

        # Calculate expected cash = opening_cash + total_cash_sales
        session.closing_cash = ser.validated_data["closing_cash"]
        session.expected_cash = session.opening_cash + session.total_cash_received
        session.cash_variance = session.closing_cash - session.expected_cash
        session.status = POSSession.Status.CLOSED
        session.closed_at = timezone.now()
        session.closed_by = request.user
        session.notes = ser.validated_data.get("notes", "")
        session.save()

        return Response(POSSessionSerializer(session).data)


class SessionCurrentView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        session = POSSession.objects.filter(
            organization=get_org(request), cashier=request.user, status=POSSession.Status.OPEN
        ).first()
        if not session:
            return Response({"session": None}, status=status.HTTP_200_OK)
        return Response({"session": POSSessionSerializer(session).data})


# ── Products ───────────────────────────────────────────────────────────────────

def _product_qs(org):
    """Optimised queryset for POS product listing — sub-100ms."""
    from django.db.models import OuterRef, Subquery, DecimalField, Value
    from django.db.models.functions import Coalesce

    stock_subq = Stock.objects.filter(
        product=OuterRef("pk")
    ).values("product").annotate(s=Sum("quantity")).values("s")

    return (
        Product.objects.filter(organization=org, is_active=True, is_deleted=False)
        .select_related("category", "unit")
        .annotate(
            total_stock=Coalesce(
                Subquery(stock_subq, output_field=DecimalField()),
                Value(0, output_field=DecimalField()),
            )
        )
        .order_by("name")
    )


class POSProductListView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        org = get_org(request)
        qs = _product_qs(org)
        cats = Category.objects.filter(organization=org).order_by("name")
        return Response({
            "products": POSProductSerializer(qs, many=True, context={"request": request}).data,
            "categories": POSCategorySerializer(cats, many=True).data,
        })


class POSProductSearchView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        q = request.query_params.get("q", "").strip()
        if not q:
            return Response([])
        qs = _product_qs(get_org(request)).filter(
            Q(name__icontains=q) | Q(sku__icontains=q) | Q(barcode__icontains=q)
        )[:30]
        return Response(POSProductSerializer(qs, many=True, context={"request": request}).data)


class POSBarcodeScanView(APIView):
    """Ultra-fast barcode lookup — exact match only."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request, barcode):
        try:
            product = _product_qs(get_org(request)).get(barcode=barcode)
            return Response(POSProductSerializer(product, context={"request": request}).data)
        except Product.DoesNotExist:
            return Response({"detail": "Product not found."}, status=status.HTTP_404_NOT_FOUND)


# ── Sales ──────────────────────────────────────────────────────────────────────

class POSSaleCreateView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request):
        ser = POSSaleCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        org = get_org(request)

        session = POSSession.objects.filter(
            organization=org, cashier=request.user, status=POSSession.Status.OPEN
        ).first()
        if not session:
            return Response(
                {"detail": "No open POS session. Open a session first."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Resolve product objects
        product_ids = [item["product_id"] for item in d["items"]]
        product_map = {p.id: p for p in Product.objects.filter(id__in=product_ids, organization=org)}
        items_data = []
        for item in d["items"]:
            product = product_map.get(item["product_id"])
            if not product:
                return Response(
                    {"detail": f"Product {item['product_id']} not found."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            items_data.append({**item, "product": product})

        # Resolve customer
        customer = None
        if d.get("customer_id"):
            try:
                from dualkhata.crm.models import Customer
                customer = Customer.objects.get(pk=d["customer_id"], organization=org)
            except Exception:
                pass

        try:
            sale = POSSaleService.create(
                session=session,
                items_data=items_data,
                payment_method=d["payment_method"],
                amount_received=d["amount_received"],
                customer=customer,
                splits=d.get("splits"),
                notes=d.get("notes", ""),
                created_by=request.user,
            )
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(
            POSSaleReceiptSerializer(sale, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class POSSaleReceiptView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request, pk):
        try:
            sale = POSSale.objects.select_related(
                "customer", "created_by", "session__organization"
            ).prefetch_related("items__product", "payment_splits").get(
                pk=pk, session__organization=get_org(request)
            )
        except POSSale.DoesNotExist:
            return Response({"detail": "Sale not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(POSSaleReceiptSerializer(sale, context={"request": request}).data)


class POSSaleRefundView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request, pk):
        try:
            sale = POSSale.objects.get(pk=pk, session__organization=get_org(request))
        except POSSale.DoesNotExist:
            return Response({"detail": "Sale not found."}, status=status.HTTP_404_NOT_FOUND)

        if sale.status in (POSSale.Status.REFUNDED, POSSale.Status.VOID):
            return Response({"detail": "Sale is already refunded."}, status=status.HTTP_400_BAD_REQUEST)

        refund = POSSaleService.refund(
            sale=sale,
            reason=request.data.get("reason", ""),
            created_by=request.user,
        )
        return Response(
            POSSaleReceiptSerializer(refund, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class TodaySummaryView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        today = timezone.localdate()
        sales = POSSale.objects.filter(
            session__organization=get_org(request),
            created_at__date=today,
            status=POSSale.Status.COMPLETED,
        )
        agg = sales.aggregate(
            total_revenue=Sum("total_amount"),
            total_tax=Sum("tax_amount"),
            total_discount=Sum("discount_amount"),
        )
        return Response({
            "date": str(today),
            "total_sales": sales.count(),
            "total_revenue": agg["total_revenue"] or 0,
            "total_tax": agg["total_tax"] or 0,
            "total_discount": agg["total_discount"] or 0,
            "recent_sales": POSSaleListSerializer(
                sales.select_related("customer").order_by("-created_at")[:10], many=True
            ).data,
        })
