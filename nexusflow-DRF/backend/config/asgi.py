import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from middleware.jwt_middleware import JWTAuthMiddlewareStack
from apps.users.routing         import websocket_urlpatterns as user_ws
from apps.chat.routing          import websocket_urlpatterns as chat_ws
from apps.notifications.routing import websocket_urlpatterns as notif_ws

application = ProtocolTypeRouter({
    'http': get_asgi_application(),
    'websocket': JWTAuthMiddlewareStack(
        URLRouter(user_ws + chat_ws + notif_ws)
    ),
})