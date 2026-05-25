from rest_framework import serializers
from .models import Channel, Message
from apps.authentication.serializers import UserSerializer


class MessageSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    reply_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Message
        fields = [
            'id', 'channel', 'user', 'content', 'parent',
            'attachments', 'reactions', 'is_edited',
            'reply_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'is_edited']
    
    def get_reply_count(self, obj):
        return obj.thread_replies.count()


class ChannelSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    members = UserSerializer(many=True, read_only=True)
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Channel
        fields = [
            'id', 'channel_type', 'name', 'description',
            'workspace', 'project', 'members', 'is_private',
            'created_by', 'created_at', 'updated_at',
            'last_message', 'unread_count'
        ]
    
    def get_last_message(self, obj):
        last_message = obj.messages.last()
        if last_message:
            return MessageSerializer(last_message).data
        return None
    
    def get_unread_count(self, obj):
        # Implement unread message logic
        return 0