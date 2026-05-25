from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse


def health(request):
    return JsonResponse({
        'status':  'ok',
        'service': 'NexusFlow API',
        'version': '1.0.0',
    })


urlpatterns = [
    # Health check
    path('health/', health),

    # Admin
    path('admin/', admin.site.urls),
    # API routes
    path('api/auth/',          include('apps.users.urls')),
    path('api/posts/',         include('apps.posts.urls')),
    path('api/chat/',          include('apps.chat.urls')),
    path('api/notifications/', include('apps.notifications.urls')),
    path('api/stories/',       include('apps.stories.urls')),
]    

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)