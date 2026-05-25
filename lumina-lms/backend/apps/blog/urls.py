from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BlogPostViewSet, contact_message, team_members, company_stats

router = DefaultRouter()
router.register(r'posts', BlogPostViewSet, basename='blog')

urlpatterns = [
    path('', include(router.urls)),
    path('contact/', contact_message, name='contact'),
    path('team/', team_members, name='team'),
    path('stats/', company_stats, name='stats'),
]