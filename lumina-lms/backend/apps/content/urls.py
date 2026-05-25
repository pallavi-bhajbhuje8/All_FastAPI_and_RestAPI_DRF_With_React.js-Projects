from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TeamMemberViewSet, TestimonialViewSet, StatViewSet

router = DefaultRouter()
router.register(r'team', TeamMemberViewSet)
router.register(r'testimonials', TestimonialViewSet)
router.register(r'stats', StatViewSet)

urlpatterns = [
    path('', include(router.urls)),
]