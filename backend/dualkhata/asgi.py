import os

from channels.auth import AuthMiddlewareStack
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.security.websocket import AllowedHostsOriginValidator
from django.core.asgi import get_asgi_application

from dualkhata.inventory.routing import websocket_urlpatterns as inventory_ws
from dualkhata.pos.routing import websocket_urlpatterns as pos_ws

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "dualkhata.settings.dev")

django_asgi_app = get_asgi_application()

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
        "websocket": AllowedHostsOriginValidator(
            AuthMiddlewareStack(
                URLRouter(
                    pos_ws + inventory_ws
                )
            )
        ),
    }
)
