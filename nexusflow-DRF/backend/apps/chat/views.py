from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer
from django.contrib.auth import get_user_model

User = get_user_model()


class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(
            participants=self.request.user
        ).prefetch_related('participants', 'messages')

    @action(detail=False, methods=['post'])
    def start_dm(self, request):
        user_id = request.data.get('user_id')
        try:
            other_user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        existing = Conversation.objects.filter(
            participants=request.user,
            is_group=False
        ).filter(participants=other_user)

        if existing.exists():
            conv = existing.first()
        else:
            conv = Conversation.objects.create(created_by=request.user)
            conv.participants.add(request.user, other_user)

        return Response(ConversationSerializer(conv, context={'request': request}).data)

    @action(detail=True, methods=['get'])
    def messages(self, request, pk=None):
        conversation = self.get_object()
        msgs = conversation.messages.select_related('sender').order_by('created_at')
        msgs.exclude(sender=request.user).update(read_by=None)
        for msg in msgs.exclude(sender=request.user):
            msg.read_by.add(request.user)
        serializer = MessageSerializer(msgs, many=True, context={'request': request})
        return Response(serializer.data)


class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Message.objects.filter(
            conversation__participants=self.request.user
        ).select_related('sender')

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

    @action(detail=True, methods=['delete'])
    def delete_message(self, request, pk=None):
        message = self.get_object()
        if message.sender != request.user:
            return Response({'error': 'Not authorized'}, status=status.HTTP_403_FORBIDDEN)
        message.is_deleted = True
        message.content = 'This message was deleted'
        message.save()
        return Response({'status': 'deleted'})