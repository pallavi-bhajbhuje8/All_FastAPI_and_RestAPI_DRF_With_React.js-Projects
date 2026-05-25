from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AnalyticsViewSet, TimeTrackingViewSet

router = DefaultRouter()
router.register(r'overview', AnalyticsViewSet, basename='analytics')
router.register(r'time-tracking', TimeTrackingViewSet, basename='timetracking')

urlpatterns = [
    path('', include(router.urls)),
]