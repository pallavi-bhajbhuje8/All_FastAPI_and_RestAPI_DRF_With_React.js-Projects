from rest_framework import serializers
from .models import Notification
from apps.users.serializers import UserSerializer

class NotificationSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = [
            'id', 'recipient', 'sender', 'notification_type', 'title', 'message',
            'related_object_type', 'related_object_id', 'action_url',
            'is_read', 'read_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']