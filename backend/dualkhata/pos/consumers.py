"""Django Channels WebSocket consumer for real-time POS events."""
import json
from channels.generic.websocket import AsyncWebsocketConsumer


class POSLiveConsumer(AsyncWebsocketConsumer):
    """
    WebSocket endpoint: ws://host/ws/pos/live/
    Broadcasts new_sale events to all members of the org's POS group.
    """

    async def connect(self):
        user = self.scope.get("user")
        if not user or not user.is_authenticated or not user.organization:
            await self.close()
            return

        self.org_id = user.organization_id
        self.group_name = f"pos_{self.org_id}"

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        # Send current session status on connect
        await self.send(text_data=json.dumps({"type": "connected", "group": self.group_name}))

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive(self, text_data):
        """Client can send keep-alive pings."""
        try:
            data = json.loads(text_data)
            if data.get("type") == "ping":
                await self.send(text_data=json.dumps({"type": "pong"}))
        except (json.JSONDecodeError, KeyError):
            pass

    # ── Group event handlers ───────────────────────────────────────────────────

    async def new_sale(self, event):
        """Relay new_sale broadcast to connected clients."""
        await self.send(text_data=json.dumps({
            "type": "new_sale",
            "invoice_number": event["invoice_number"],
            "total": event["total"],
            "payment_method": event["payment_method"],
            "cashier": event["cashier"],
            "created_at": event["created_at"],
        }))
