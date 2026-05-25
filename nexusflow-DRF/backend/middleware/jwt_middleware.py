from urllib.parse import parse_qs
from channels.middleware import BaseMiddleware
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser


@database_sync_to_async
def get_user_from_token(token_str):
    if not token_str:
        return AnonymousUser()
    try:
        from rest_framework_simplejwt.tokens import UntypedToken
        from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
        import jwt
        from django.conf import settings
        from django.contrib.auth import get_user_model

        UntypedToken(token_str)  # validates
        payload = jwt.decode(token_str, settings.SECRET_KEY, algorithms=['HS256'])
        user_id = payload.get('user_id')
        if not user_id:
            return AnonymousUser()
        return get_user_model().objects.get(id=user_id)
    except Exception:
        return AnonymousUser()


class JWTAuthMiddleware(BaseMiddleware):
    async def __call__(self, scope, receive, send):
        if scope['type'] in ('websocket', 'http'):
            qs    = scope.get('query_string', b'')
            qs    = qs.decode() if isinstance(qs, bytes) else qs
            params = parse_qs(qs)
            token  = params.get('token', [None])[0]
            scope['user'] = await get_user_from_token(token)
        return await super().__call__(scope, receive, send)


def JWTAuthMiddlewareStack(inner):
    return JWTAuthMiddleware(inner)