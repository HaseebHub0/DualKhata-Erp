"""Inventory alerts & real-time stock notifications."""
from __future__ import annotations

from decimal import Decimal
from typing import Optional

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.conf import settings
from django.core.mail import send_mail
from django.db.models import Sum

from .models import Product, Stock, Warehouse


def notify_stock_change(product: Product, warehouse: Optional[Warehouse] = None) -> None:
    """
    Broadcast stock-updated + low-stock events and send optional email alerts.

    Called after any stock-affecting operation (POS sale, adjustment, transfer, refund).
    """
    try:
        channel_layer = get_channel_layer()
        org = product.organization

        # Compute per-warehouse quantity (if provided) and org-wide total
        qs = Stock.objects.filter(product=product)
        total_qty = qs.aggregate(total=Sum("quantity"))["total"] or Decimal("0")

        warehouse_id = warehouse.id if warehouse else None
        warehouse_name = warehouse.name if warehouse else None
        wh_qty = None
        if warehouse:
            wh_record = qs.filter(warehouse=warehouse).first()
            if wh_record:
                wh_qty = wh_record.quantity

        # ── WebSocket: stock_updated ───────────────────────────────────────────
        if channel_layer:
            async_to_sync(channel_layer.group_send)(
                f"inventory_{org.id}",
                {
                    "type": "stock_updated",
                    "product_id": product.id,
                    "product_sku": product.sku,
                    "product_name": product.name,
                    "warehouse_id": warehouse_id,
                    "warehouse": warehouse_name,
                    "total_quantity": str(total_qty),
                    "warehouse_quantity": str(wh_qty) if wh_qty is not None else None,
                    "min_stock_level": str(product.min_stock_level),
                },
            )

        # ── Low-stock detection + alerts ───────────────────────────────────────
        if (
            product.track_stock
            and not product.is_service
            and total_qty <= product.min_stock_level
        ):
            # WebSocket low_stock event
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    f"inventory_{org.id}",
                    {
                        "type": "low_stock",
                        "product_id": product.id,
                        "product_sku": product.sku,
                        "product_name": product.name,
                        "total_quantity": str(total_qty),
                        "reorder_quantity": str(product.reorder_quantity),
                    },
                )

            # Email notification (best-effort, non-fatal)
            if getattr(settings, "EMAIL_HOST", None) and org.email:
                try:
                    subject = f"[DualKhata ERP] Low stock alert — {product.name} ({product.sku})"
                    body = (
                        f"Product: {product.name} ({product.sku})\n"
                        f"Organization: {org.name}\n"
                        f"Current total quantity: {total_qty}\n"
                        f"Minimum stock level: {product.min_stock_level}\n"
                        f"Reorder quantity: {product.reorder_quantity}\n"
                    )
                    send_mail(
                        subject=subject,
                        message=body,
                        from_email=getattr(
                            settings, "DEFAULT_FROM_EMAIL", "noreply@dualkhata.com"
                        ),
                        recipient_list=[org.email],
                        fail_silently=True,
                    )
                except Exception:
                    # Email issues must never break inventory flow
                    pass
    except Exception:
        # Stock notifications should not break the main transaction
        pass

