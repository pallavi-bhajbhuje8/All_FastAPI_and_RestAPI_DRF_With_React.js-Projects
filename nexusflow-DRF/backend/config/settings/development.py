from .base import *

DEBUG = True
ALLOWED_HOSTS = ['*']

# Try Redis, fall back to in-memory (works without Redis installed)
def get_channel_layer_config():
    try:
        import redis
        client = redis.Redis(host='localhost', port=6379, socket_connect_timeout=1)
        client.ping()
        print('✅ Redis available - using RedisChannelLayer')
        return {
            'default': {
                'BACKEND': 'channels_redis.core.RedisChannelLayer',
                'CONFIG': {'hosts': [('127.0.0.1', 6379)]},
            }
        }
    except Exception as e:
        print(f'⚠️  Redis not available ({e}) - using InMemoryChannelLayer')
        return {
            'default': {
                'BACKEND': 'channels.layers.InMemoryChannelLayer',
            }
        }

CHANNEL_LAYERS = get_channel_layer_config()