from rest_framework import serializers
from .models import Discussion, DiscussionReply
from apps.accounts.serializers import UserSerializer


class DiscussionReplySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = DiscussionReply
        fields = [
            'id', 'discussion', 'user', 'content', 'upvotes',
            'is_instructor_reply', 'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'is_instructor_reply', 'upvotes']


class DiscussionSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    replies = DiscussionReplySerializer(many=True, read_only=True)
    replies_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Discussion
        fields = [
            'id', 'course', 'lesson', 'user', 'title', 'content',
            'pinned', 'resolved', 'upvotes', 'replies', 'replies_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'upvotes']
    
    def get_replies_count(self, obj):
        return obj.replies.count()