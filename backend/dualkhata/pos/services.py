"""POS business logic services."""
from __future__ import annotations

from decimal import Decimal

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction
from django.utils import timezone

from dualkhata.inventory.models import Stock, StockMovement
from dualkhata.inventory import alerts as inventory_alerts
from .models import POSPaymentSplit, POSSale, POSSaleItem, POSSession


class POSSaleService:
    """Handles atomic sale creation, stock deduction, and refunds."""

    @staticmethod
    @transaction.atomic
    def create(
        session: POSSession,
        items_data: list[dict],
        payment_method: str,
        amount_received: Decimal,
        customer=None,
        splits: list[dict] | None = None,
        notes: str = "",
        created_by=None,
    ) -> POSSale:
        """
        Create a POS sale, deduct stock, update session totals, broadcast WebSocket.
        items_data: [{ product, quantity, unit_price, discount_percent, tax_percent }]
        """
        subtotal = Decimal("0")
        tax_total = Decimal("0")
        discount_total = Decimal("0")

        validated_items = []
        for item_data in items_data:
            product = item_data["product"]
            qty = Decimal(str(item_data["quantity"]))
            price = Decimal(str(item_data["unit_price"]))
            disc_pct = Decimal(str(item_data.get("discount_percent", "0")))
            tax_pct = Decimal(str(item_data.get("tax_percent", product.tax_rate)))

            disc_amt = price * qty * disc_pct / 100
            taxable = price * qty - disc_amt
            tax_amt = taxable * tax_pct / 100
            line_total = taxable + tax_amt

            subtotal += price * qty
            discount_total += disc_amt
            tax_total += tax_amt
            validated_items.append({
                "product": product,
                "quantity": qty,
                "unit_price": price,
                "discount_percent": disc_pct,
                "tax_percent": tax_pct,
                "line_total": line_total,
            })

        total_amount = subtotal - discount_total + tax_total
        change_amount = max(Decimal("0"), amount_received - total_amount)

        # Create sale record
        sale = POSSale.objects.create(
            session=session,
            customer=customer,
            created_by=created_by,
            subtotal=subtotal,
            tax_amount=tax_total,
            discount_amount=discount_total,
            total_amount=total_amount,
            amount_received=amount_received,
            change_amount=change_amount,
            payment_method=payment_method,
            status=POSSale.Status.COMPLETED,
            notes=notes,
        )

        # Create line items & deduct stock
        for item in validated_items:
            POSSaleItem.objects.create(
                sale=sale,
                product=item["product"],
                quantity=item["quantity"],
                unit_price=item["unit_price"],
                discount_percent=item["discount_percent"],
                tax_percent=item["tax_percent"],
                line_total=item["line_total"],
            )
            # Deduct from stock (warehouse = session warehouse)
            if session.warehouse:
                stock, _ = Stock.objects.get_or_create(
                    product=item["product"],
                    warehouse=session.warehouse,
                    defaults={"quantity": 0},
                )
                stock.quantity -= item["quantity"]
                stock.save(update_fields=["quantity"])
                StockMovement.objects.create(
                    product=item["product"],
                    warehouse=session.warehouse,
                    movement_type=StockMovement.MovementType.OUT,
                    quantity=item["quantity"],
                    reference=sale.invoice_number,
                    notes=f"POS Sale {sale.invoice_number}",
                    created_by=created_by,
                )

                # Broadcast stock + low-stock alerts
                inventory_alerts.notify_stock_change(
                    product=item["product"],
                    warehouse=session.warehouse,
                )

        # Create split payment records
        if splits:
            for sp in splits:
                POSPaymentSplit.objects.create(
                    sale=sale,
                    method=sp["method"],
                    amount=Decimal(str(sp["amount"])),
                )

        # Update session totals
        is_cash = payment_method in ("cash", "split")
        is_card = payment_method in ("card",)
        POSSession.objects.filter(pk=session.pk).update(
            total_sales_count=models_F("total_sales_count") + 1,
            total_sales_amount=models_F("total_sales_amount") + total_amount,
            total_cash_received=models_F("total_cash_received") + (amount_received if is_cash else 0),
            total_card_received=models_F("total_card_received") + (amount_received if is_card else 0),
        )

        # Broadcast via WebSocket
        POSSaleService._broadcast(sale)
        return sale

    @staticmethod
    def _broadcast(sale: POSSale) -> None:
        """Send new_sale event to all terminals in the org."""
        try:
            channel_layer = get_channel_layer()
            org_id = sale.session.organization_id
            async_to_sync(channel_layer.group_send)(
                f"pos_{org_id}",
                {
                    "type": "new_sale",
                    "invoice_number": sale.invoice_number,
                    "total": str(sale.total_amount),
                    "payment_method": sale.payment_method,
                    "cashier": sale.created_by.get_full_name() if sale.created_by else "—",
                    "created_at": sale.created_at.isoformat(),
                },
            )
        except Exception:
            pass  # WebSocket failure must never break the sale

    @staticmethod
    @transaction.atomic
    def refund(sale: POSSale, reason: str = "", created_by=None) -> POSSale:
        """Full refund — creates a negative sale and restores stock."""
        refund_sale = POSSale.objects.create(
            session=sale.session,
            customer=sale.customer,
            created_by=created_by,
            refunded_from=sale,
            subtotal=-sale.subtotal,
            tax_amount=-sale.tax_amount,
            discount_amount=-sale.discount_amount,
            total_amount=-sale.total_amount,
            amount_received=0,
            change_amount=0,
            payment_method=sale.payment_method,
            status=POSSale.Status.REFUNDED,
            notes=reason,
        )
        # Restore stock
        for item in sale.items.select_related("product"):
            POSSaleItem.objects.create(
                sale=refund_sale,
                product=item.product,
                quantity=-item.quantity,
                unit_price=item.unit_price,
                discount_percent=item.discount_percent,
                tax_percent=item.tax_percent,
                line_total=-item.line_total,
            )
            if sale.session.warehouse:
                Stock.objects.filter(
                    product=item.product, warehouse=sale.session.warehouse
                ).update(quantity=models_F("quantity") + item.quantity)
                StockMovement.objects.create(
                    product=item.product,
                    warehouse=sale.session.warehouse,
                    movement_type=StockMovement.MovementType.IN,
                    quantity=item.quantity,
                    reference=refund_sale.invoice_number,
                    notes=f"POS Refund for {sale.invoice_number}",
                    created_by=created_by,
                )

                # Broadcast stock + low-stock alerts after refund
                inventory_alerts.notify_stock_change(
                    product=item.product,
                    warehouse=sale.session.warehouse,
                )
        # Mark original as refunded
        sale.status = POSSale.Status.REFUNDED
        sale.save(update_fields=["status"])
        return refund_sale


def models_F(field):
    from django.db.models import F
    return F(field)
