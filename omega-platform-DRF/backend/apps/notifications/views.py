from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.utils import timezone
from .models import Notification
from .serializers import NotificationSerializer


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user)

    @action(detail=True, methods=['post'], url_path='mark-as-read')
    def mark_as_read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.read_at = timezone.now()
        notification.save()
        return Response({'message': 'Notification marked as read.'})

    @action(detail=False, methods=['post'], url_path='mark-all-as-read')
    def mark_all_as_read(self, request):
        Notification.objects.filter(
            recipient=request.user,
            is_read=False
        ).update(is_read=True, read_at=timezone.now())
        return Response({'message': 'All notifications marked as read.'})

    # Support BOTH URL formats
    @action(detail=False, methods=['get'], url_path='unread-count', permission_classes=[AllowAny])
    def unread_count_hyphen(self, request):
        if not request.user.is_authenticated:
            return Response({'count': 0})
        count = Notification.objects.filter(recipient=request.user, is_read=False).count()
        return Response({'count': count})

    @action(detail=False, methods=['get'], url_path='unread_count', permission_classes=[AllowAny])
    def unread_count_underscore(self, request):
        if not request.user.is_authenticated:
            return Response({'count': 0})
        count = Notification.objects.filter(recipient=request.user, is_read=False).count()
        return Response({'count': count})