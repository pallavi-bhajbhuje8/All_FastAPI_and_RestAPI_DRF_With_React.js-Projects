from rest_framework import viewsets, permissions
from .models import TeamMember, Testimonial, Stat
from .serializers import TeamMemberSerializer, TestimonialSerializer, StatSerializer

class TeamMemberViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TeamMember.objects.filter(active=True)
    serializer_class = TeamMemberSerializer
    permission_classes = (permissions.AllowAny,)

class TestimonialViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Testimonial.objects.all()
    serializer_class = TestimonialSerializer
    permission_classes = (permissions.AllowAny,)

class StatViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Stat.objects.all()
    serializer_class = StatSerializer
    permission_classes = (permissions.AllowAny,)