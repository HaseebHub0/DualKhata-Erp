"""Inventory business logic services."""
from __future__ import annotations

from decimal import Decimal

from django.db import transaction
from django.db.models import F
from django.utils import timezone

from . import alerts
from .models import (
    Product,
    Stock,
    StockAdjustment,
    StockMovement,
    StockTransfer,
    StockTransferItem,
    Warehouse,
)


class StockService:
    """Handles atomic stock operations."""

    @staticmethod
    @transaction.atomic
    def adjust(
        product: Product,
        warehouse: Warehouse,
        new_quantity: Decimal,
        reason: str,
        notes: str = "",
        user=None,
    ) -> StockAdjustment:
        """
        Adjust product stock to new_quantity in the given warehouse.
        Records a StockMovement and a StockAdjustment for audit trail.
        """
        stock, _ = Stock.objects.select_for_update().get_or_create(
            product=product,
            warehouse=warehouse,
            defaults={"quantity": 0},
        )
        from_qty = stock.quantity
        delta = Decimal(str(new_quantity)) - from_qty

        # Update stock level
        stock.quantity = Decimal(str(new_quantity))
        stock.save(update_fields=["quantity"])

        # Write movement
        StockMovement.objects.create(
            product=product,
            warehouse=warehouse,
            movement_type=StockMovement.MovementType.ADJUSTMENT,
            quantity=delta,
            cost_price=product.cost_price,
            reference=f"ADJ-{product.sku}",
            notes=notes or reason,
            created_by=user,
        )

        # Write adjustment record
        adjustment = StockAdjustment.objects.create(
            organization=product.organization,
            product=product,
            warehouse=warehouse,
            from_quantity=from_qty,
            to_quantity=Decimal(str(new_quantity)),
            reason=reason,
            notes=notes,
            status=StockAdjustment.Status.APPROVED,
            created_by=user,
            approved_by=user,
        )

        # Realtime notifications
        alerts.notify_stock_change(product=product, warehouse=warehouse)

        return adjustment

    @staticmethod
    @transaction.atomic
    def transfer(transfer: StockTransfer, user=None) -> StockTransfer:
        """
        Execute a StockTransfer:
        - Deducts from source warehouse
        - Adds to destination warehouse
        - Writes paired StockMovements
        - Updates transfer status to RECEIVED
        """
        if transfer.status not in (StockTransfer.Status.DRAFT, StockTransfer.Status.IN_TRANSIT):
            raise ValueError("Transfer is already completed or cancelled.")

        items = list(transfer.items.select_related("product"))
        from_wh = transfer.from_warehouse
        to_wh = transfer.to_warehouse

        for item in items:
            qty = item.quantity

            # Deduct from source
            source, _ = Stock.objects.select_for_update().get_or_create(
                product=item.product, warehouse=from_wh, defaults={"quantity": 0}
            )
            if source.quantity < qty:
                raise ValueError(
                    f"Insufficient stock for {item.product}: {source.quantity} available, {qty} requested."
                )
            source.quantity = F("quantity") - qty
            source.save(update_fields=["quantity"])

            # Add to destination
            dest, _ = Stock.objects.select_for_update().get_or_create(
                product=item.product, warehouse=to_wh, defaults={"quantity": 0}
            )
            dest.quantity = F("quantity") + qty
            dest.save(update_fields=["quantity"])

            # Record movements
            StockMovement.objects.bulk_create(
                [
                    StockMovement(
                        product=item.product,
                        warehouse=from_wh,
                        movement_type=StockMovement.MovementType.TRANSFER,
                        quantity=-qty,
                        reference=f"TRF-{transfer.pk}",
                        notes=f"Transfer #{transfer.pk} out",
                        created_by=user,
                    ),
                    StockMovement(
                        product=item.product,
                        warehouse=to_wh,
                        movement_type=StockMovement.MovementType.TRANSFER,
                        quantity=qty,
                        reference=f"TRF-{transfer.pk}",
                        notes=f"Transfer #{transfer.pk} in",
                        created_by=user,
                    ),
                ]
            )

            # Record received qty
            item.received_qty = qty
            item.save(update_fields=["received_qty"])

            # Realtime notifications for both warehouses
            alerts.notify_stock_change(product=item.product, warehouse=from_wh)
            alerts.notify_stock_change(product=item.product, warehouse=to_wh)

        transfer.status = StockTransfer.Status.RECEIVED
        transfer.received_at = timezone.now()
        transfer.save(update_fields=["status", "received_at"])
        return transfer

    @staticmethod
    @transaction.atomic
    def dispatch_transfer(transfer: StockTransfer, user=None) -> StockTransfer:
        """Mark a DRAFT transfer as IN_TRANSIT."""
        if transfer.status != StockTransfer.Status.DRAFT:
            raise ValueError("Only draft transfers can be dispatched.")
        transfer.status = StockTransfer.Status.IN_TRANSIT
        transfer.dispatched_at = timezone.now()
        transfer.save(update_fields=["status", "dispatched_at"])
        return transfer

