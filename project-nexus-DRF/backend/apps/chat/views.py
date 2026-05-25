from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Channel, Message
from .serializers import ChannelSerializer, MessageSerializer


class ChannelViewSet(viewsets.ModelViewSet):
    serializer_class = ChannelSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Channel.objects.filter(
            members=self.request.user
        ).distinct()
    
    def perform_create(self, serializer):
        channel = serializer.save(created_by=self.request.user)
        channel.members.add(self.request.user)
    
    @action(detail=True, methods=['get'])
    def messages(self, request, pk=None):
        """Get messages for a channel"""
        channel = self.get_object()
        messages = Message.objects.filter(
            channel=channel,
            parent__isnull=True  # Only root messages
        ).order_by('-created_at')
        
        # Pagination
        page = self.paginate_queryset(messages)
        if page is not None:
            serializer = MessageSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = MessageSerializer(messages, many=True)
        return Response(serializer.data)


class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        channel_id = self.request.query_params.get('channel')
        if channel_id:
            return Message.objects.filter(channel_id=channel_id)
        return Message.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def add_reaction(self, request, pk=None):
        """Add emoji reaction to message"""
        message = self.get_object()
        emoji = request.data.get('emoji')
        
        if not emoji:
            return Response(
                {'error': 'Emoji is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Add user to reaction
        if emoji not in message.reactions:
            message.reactions[emoji] = []
        
        user_id = str(request.user.id)
        if user_id not in message.reactions[emoji]:
            message.reactions[emoji].append(user_id)
            message.save()
        
        return Response({'message': 'Reaction added'})