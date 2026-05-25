from rest_framework import serializers
from .models import Notification

class NotificationSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(
        source='sender.username', 
        read_only=True
    )
    sender_avatar = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            'id', 
            'sender', 
            'sender_username',
            'sender_avatar',
            'notification_type', 
            'message', 
            'is_read', 
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']

    def get_sender_avatar(self, obj):
        if obj.sender and hasattr(obj.sender, 'profile'):
            request = self.context.get('request')
            if obj.sender.profile.avatar:
                return request.build_absolute_uri(
                    obj.sender.profile.avatar.url
                )
        return None