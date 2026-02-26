"""Inventory API views — 15 endpoints."""
from __future__ import annotations

import csv
import io

from django.db.models import DecimalField, F, OuterRef, Q, Subquery, Sum, Value
from django.db.models.functions import Coalesce
from django.http import HttpResponse
from rest_framework import filters, status
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from dualkhata.core.permissions import IsOrgMember

from .models import (
    Brand, Category, Product, StockAdjustment,
    Stock, StockMovement, StockTransfer, Unit, Warehouse,
)
from .serializers import (
    AdjustStockInputSerializer,
    BrandSerializer,
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    StockAdjustmentSerializer,
    StockSerializer,
    StockMovementSerializer,
    StockTransferSerializer,
    UnitSerializer,
    WarehouseSerializer,
)
from .services import StockService


def org(request):
    return request.user.organization


def annotate_stock(qs):
    """Annotate Product queryset with total_stock across all warehouses."""
    stock_sub = (
        Stock.objects.filter(product=OuterRef("pk"))
        .values("product")
        .annotate(s=Sum("quantity"))
        .values("s")
    )
    return qs.annotate(
        total_stock=Coalesce(
            Subquery(stock_sub, output_field=DecimalField()),
            Value(0, output_field=DecimalField()),
        )
    )


# ── Pagination ─────────────────────────────────────────────────────────────────

class StandardPagination(PageNumberPagination):
    page_size = 25
    page_size_query_param = "page_size"
    max_page_size = 200


# ── Category & Brand & Unit ViewSets ──────────────────────────────────────────

class CategoryViewSet(ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated, IsOrgMember]
    filter_backends = [filters.SearchFilter]
    search_fields = ["name"]

    def get_queryset(self):
        return Category.objects.filter(organization=org(self.request)).select_related("parent")

    def perform_create(self, serializer):
        serializer.save(organization=org(self.request))


class BrandViewSet(ModelViewSet):
    serializer_class = BrandSerializer
    permission_classes = [IsAuthenticated, IsOrgMember]
    filter_backends = [filters.SearchFilter]
    search_fields = ["name"]

    def get_queryset(self):
        return Brand.objects.filter(organization=org(self.request))

    def perform_create(self, serializer):
        serializer.save(organization=org(self.request))


class UnitViewSet(ModelViewSet):
    serializer_class = UnitSerializer
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get_queryset(self):
        return Unit.objects.filter(organization=org(self.request))

    def perform_create(self, serializer):
        serializer.save(organization=org(self.request))


# ── Product ViewSet ────────────────────────────────────────────────────────────

class ProductViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated, IsOrgMember]
    pagination_class = StandardPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name", "sku", "barcode"]
    ordering_fields = ["name", "selling_price", "created_at"]
    ordering = ["name"]

    def get_serializer_class(self):
        if self.action in ("list",):
            return ProductListSerializer
        return ProductDetailSerializer

    def get_queryset(self):
        qs = (
            Product.objects.filter(organization=org(self.request), is_deleted=False)
            .select_related("category", "brand", "unit")
        )
        qs = annotate_stock(qs)

        # Filters
        params = self.request.query_params
        if cat := params.get("category"):
            qs = qs.filter(category_id=cat)
        if brand := params.get("brand"):
            qs = qs.filter(brand_id=brand)
        if pt := params.get("product_type"):
            qs = qs.filter(product_type=pt)
        if is_active := params.get("is_active"):
            qs = qs.filter(is_active=is_active.lower() == "true")

        stock_filter = params.get("stock_status")
        if stock_filter == "out":
            qs = qs.filter(total_stock__lte=0)
        elif stock_filter == "low":
            qs = qs.filter(total_stock__gt=0, total_stock__lte=F("min_stock_level"))
        elif stock_filter == "ok":
            qs = qs.filter(total_stock__gt=F("min_stock_level"))

        return qs

    def perform_create(self, serializer):
        serializer.save(organization=org(self.request))

    def perform_destroy(self, instance):
        # Soft-delete
        instance.is_deleted = True
        instance.is_active = False
        instance.save(update_fields=["is_deleted", "is_active"])


# ── Product: special actions ───────────────────────────────────────────────────

class ProductLowStockView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        qs = annotate_stock(
            Product.objects.filter(organization=org(request), is_deleted=False, track_stock=True)
            .select_related("category", "brand", "unit")
        ).filter(total_stock__lte=F("min_stock_level"))
        return Response(ProductListSerializer(qs, many=True, context={"request": request}).data)


class ProductOutOfStockView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        qs = annotate_stock(
            Product.objects.filter(organization=org(request), is_deleted=False, track_stock=True)
            .select_related("category", "brand", "unit")
        ).filter(total_stock__lte=0)
        return Response(ProductListSerializer(qs, many=True, context={"request": request}).data)


class ProductImportView(APIView):
    """Bulk CSV import. Columns: name, sku, barcode, category, sale_price, purchase_price, tax_rate"""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request):
        file = request.FILES.get("file")
        if not file:
            raise ValidationError({"file": "No file uploaded."})
        if not file.name.endswith(".csv"):
            raise ValidationError({"file": "Only CSV files are accepted."})

        organization = org(request)
        text = file.read().decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(text))
        created, updated, errors = 0, 0, []

        for i, row in enumerate(reader, start=2):  # start=2 → after header
            try:
                sku = row.get("sku", "").strip()
                name = row.get("name", "").strip()
                if not name:
                    errors.append(f"Row {i}: name is required")
                    continue

                cat = None
                cat_name = row.get("category", "").strip()
                if cat_name:
                    cat, _ = Category.objects.get_or_create(
                        organization=organization, name__iexact=cat_name,
                        defaults={"name": cat_name}
                    )

                defaults = {
                    "name": name,
                    "barcode": row.get("barcode", "").strip(),
                    "category": cat,
                    "selling_price": row.get("selling_price") or row.get("sale_price") or 0,
                    "cost_price": row.get("cost_price") or row.get("purchase_price") or 0,
                    "tax_rate": row.get("tax_rate") or 0,
                    "is_active": True,
                }

                if sku:
                    _, is_created = Product.objects.update_or_create(
                        organization=organization, sku=sku, defaults=defaults
                    )
                    created += is_created
                    updated += not is_created
                else:
                    Product.objects.create(organization=organization, **defaults)
                    created += 1

            except Exception as e:
                errors.append(f"Row {i}: {str(e)}")

        return Response({
            "created": created, "updated": updated,
            "errors": errors, "total_errors": len(errors),
        }, status=status.HTTP_200_OK)


class ProductExportView(APIView):
    """Export products to Excel (.xlsx)."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        try:
            import openpyxl
        except ImportError:
            return Response({"detail": "openpyxl not installed."}, status=500)

        qs = annotate_stock(
            Product.objects.filter(organization=org(request), is_deleted=False)
            .select_related("category", "brand", "unit")
        )

        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Products"
        headers = ["SKU", "Name", "Barcode", "Category", "Brand", "Unit", "Selling Price", "Cost Price", "Tax %", "Total Stock", "Status"]
        ws.append(headers)

        for p in qs:
            ws.append([
                p.sku, p.name, p.barcode,
                p.category.name if p.category else "",
                p.brand.name if p.brand else "",
                p.unit.abbreviation if p.unit else "",
                float(p.selling_price), float(p.cost_price), float(p.tax_rate),
                float(p.total_stock),
                "Active" if p.is_active else "Inactive",
            ])

        response = HttpResponse(
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        response["Content-Disposition"] = 'attachment; filename="products.xlsx"'
        wb.save(response)
        return response


# ── Warehouse ──────────────────────────────────────────────────────────────────

class WarehouseViewSet(ModelViewSet):
    serializer_class = WarehouseSerializer
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get_queryset(self):
        return Warehouse.objects.filter(organization=org(self.request)).select_related("manager")

    def perform_create(self, serializer):
        serializer.save(organization=org(self.request))


# ── Stock views ────────────────────────────────────────────────────────────────

class StockOverviewView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        qs = Stock.objects.filter(product__organization=org(request)).select_related(
            "product", "product__category", "warehouse"
        )
        if wh := request.query_params.get("warehouse"):
            qs = qs.filter(warehouse_id=wh)
        return Response(StockSerializer(qs, many=True).data)


class StockAdjustView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def post(self, request):
        ser = AdjustStockInputSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        organization = org(request)

        try:
            product = Product.objects.get(pk=d["product_id"], organization=organization)
            warehouse = Warehouse.objects.get(pk=d["warehouse_id"], organization=organization)
        except (Product.DoesNotExist, Warehouse.DoesNotExist) as e:
            raise ValidationError(str(e))

        try:
            adj = StockService.adjust(
                product=product,
                warehouse=warehouse,
                new_quantity=d["new_quantity"],
                reason=d["reason"],
                notes=d.get("notes", ""),
                user=request.user,
            )
        except Exception as e:
            raise ValidationError(str(e))

        return Response(StockAdjustmentSerializer(adj).data, status=status.HTTP_201_CREATED)


class AdjustmentHistoryView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        qs = StockAdjustment.objects.filter(
            organization=org(request)
        ).select_related("product", "warehouse", "created_by").order_by("-created_at")
        if product_id := request.query_params.get("product"):
            qs = qs.filter(product_id=product_id)
        return Response(StockAdjustmentSerializer(qs[:100], many=True).data)


class StockTransferViewSet(ModelViewSet):
    serializer_class = StockTransferSerializer
    permission_classes = [IsAuthenticated, IsOrgMember]
    pagination_class = StandardPagination

    def get_queryset(self):
        return StockTransfer.objects.filter(
            organization=org(self.request)
        ).select_related("from_warehouse", "to_warehouse").prefetch_related("items__product")

    def perform_create(self, serializer):
        serializer.save(organization=org(self.request), created_by=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        transfer = self.get_object()
        action = request.data.get("action")

        if action == "dispatch":
            try:
                transfer = StockService.dispatch_transfer(transfer, user=request.user)
            except ValueError as e:
                raise ValidationError(str(e))
        elif action == "receive":
            try:
                transfer = StockService.transfer(transfer, user=request.user)
            except ValueError as e:
                raise ValidationError(str(e))
        else:
            return super().partial_update(request, *args, **kwargs)

        return Response(self.get_serializer(transfer).data)


class StockMovementHistoryView(APIView):
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request, product_id):
        try:
            product = Product.objects.get(pk=product_id, organization=org(request))
        except Product.DoesNotExist:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        qs = StockMovement.objects.filter(product=product).select_related("warehouse", "created_by")
        if mv_type := request.query_params.get("type"):
            qs = qs.filter(movement_type=mv_type)
        return Response(StockMovementSerializer(qs[:200], many=True).data)


class StockValuationView(APIView):
    """Total stock value = Σ(quantity × cost_price) per warehouse."""
    permission_classes = [IsAuthenticated, IsOrgMember]

    def get(self, request):
        organization = org(request)
        warehouses = Warehouse.objects.filter(organization=organization)
        result = []
        for wh in warehouses:
            levels = Stock.objects.filter(
                warehouse=wh, product__organization=organization, product__is_deleted=False
            ).select_related("product")

            total_value = sum(
                sl.quantity * sl.product.cost_price for sl in levels
            )
            total_units = sum(sl.quantity for sl in levels)
            result.append({
                "warehouse_id": wh.id,
                "warehouse": wh.name,
                "total_units": str(total_units),
                "total_value": str(total_value.quantize(__import__("decimal").Decimal("0.01"))),
                "product_count": levels.values("product").distinct().count(),
            })

        # Org-wide totals
        grand_total = sum(float(r["total_value"]) for r in result)
        return Response({
            "warehouses": result,
            "grand_total": f"{grand_total:.2f}",
        })
