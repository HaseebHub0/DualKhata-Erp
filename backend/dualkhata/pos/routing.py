"""POS WebSocket URL routing."""
from django.urls import path
from .consumers import POSLiveConsumer

websocket_urlpatterns = [
    path("ws/pos/live/", POSLiveConsumer.as_asgi()),
]
