from rest_framework import serializers
from .models import Conversation, Message
from apps.users.serializers import UserSerializer

class MessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)

    class Meta:
        model  = Message
        fields = ['id','conversation','sender','content','is_edited','is_deleted','reactions','created_at']
        read_only_fields = ['id','sender','is_edited','created_at']

class ConversationSerializer(serializers.ModelSerializer):
    participants  = UserSerializer(many=True, read_only=True)
    last_message  = serializers.SerializerMethodField()
    unread_count  = serializers.SerializerMethodField()

    class Meta:
        model  = Conversation
        fields = ['id','participants','is_group','group_name','last_message','unread_count','updated_at']

    def get_last_message(self, obj):
        msg = obj.messages.last()
        return MessageSerializer(msg).data if msg else None

    def get_unread_count(self, obj):
        req = self.context.get('request')
        if req:
            return obj.messages.exclude(read_by=req.user).exclude(sender=req.user).count()
        return 0