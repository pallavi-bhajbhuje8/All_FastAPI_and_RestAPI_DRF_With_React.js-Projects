from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AnalyticsViewSet, ActivityLogViewSet

router = DefaultRouter()
router.register(r'', AnalyticsViewSet, basename='analytics')
router.register(r'activity-logs', ActivityLogViewSet, basename='activity-log')

urlpatterns = [
    path('', include(router.urls)),
]