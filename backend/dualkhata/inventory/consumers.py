"""Django Channels consumer for real-time inventory stock updates."""
from __future__ import annotations

import json

from channels.generic.websocket import AsyncWebsocketConsumer


class InventoryStockConsumer(AsyncWebsocketConsumer):
    """
    WebSocket endpoint: ws://host/ws/inventory/stock/

    - Joins organization-scoped group: inventory_<org_id>
    - Listens for `stock_updated` and `low_stock` events from channel layer
    """

    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated or not getattr(user, "organization_id", None):
            await self.close()
            return

        self.org_id = user.organization_id
        self.group_name = f"inventory_{self.org_id}"

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        await self.send(
            text_data=json.dumps(
                {
                    "type": "connected",
                    "group": self.group_name,
                }
            )
        )

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    # ── Group event handlers ─────────────────────────────────────────────────────

    async def stock_updated(self, event):
        """Relay stock_updated broadcast to connected clients."""
        payload = {
            "type": "stock_updated",
            "product_id": event["product_id"],
            "product_sku": event["product_sku"],
            "product_name": event["product_name"],
            "warehouse_id": event.get("warehouse_id"),
            "warehouse": event.get("warehouse"),
            "total_quantity": event["total_quantity"],
            "warehouse_quantity": event.get("warehouse_quantity"),
            "min_stock_level": event["min_stock_level"],
        }
        await self.send(text_data=json.dumps(payload))

    async def low_stock(self, event):
        """Relay low_stock alerts."""
        payload = {
            "type": "low_stock",
            "product_id": event["product_id"],
            "product_sku": event["product_sku"],
            "product_name": event["product_name"],
            "total_quantity": event["total_quantity"],
            "reorder_quantity": event["reorder_quantity"],
        }
        await self.send(text_data=json.dumps(payload))

