from rest_framework import viewsets, permissions
from .models import Discussion, DiscussionReply
from .serializers import DiscussionSerializer, DiscussionReplySerializer


class DiscussionViewSet(viewsets.ModelViewSet):
    queryset = Discussion.objects.all()
    serializer_class = DiscussionSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DiscussionReplyViewSet(viewsets.ModelViewSet):
    queryset = DiscussionReply.objects.all()
    serializer_class = DiscussionReplySerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def perform_create(self, serializer):
        is_instructor = self.request.user.role == 'instructor'
        serializer.save(user=self.request.user, is_instructor_reply=is_instructor)