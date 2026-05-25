from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet, TaskBoardViewSet, CommentViewSet

router = DefaultRouter()
router.register(r'boards', TaskBoardViewSet, basename='taskboard')
router.register(r'comments', CommentViewSet, basename='comment')
router.register(r'', TaskViewSet, basename='task')

urlpatterns = [
    path('', include(router.urls)),
]