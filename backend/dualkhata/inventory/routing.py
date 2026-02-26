"""Inventory WebSocket URL routing."""
from django.urls import path

from .consumers import InventoryStockConsumer

websocket_urlpatterns = [
    path("ws/inventory/stock/", InventoryStockConsumer.as_asgi()),
]

