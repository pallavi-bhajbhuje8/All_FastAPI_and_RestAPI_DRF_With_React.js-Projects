from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DiscussionViewSet, DiscussionReplyViewSet

router = DefaultRouter()
router.register(r'', DiscussionViewSet, basename='discussion')
router.register(r'replies', DiscussionReplyViewSet, basename='discussion-reply')

urlpatterns = [
    path('', include(router.urls)),
]
