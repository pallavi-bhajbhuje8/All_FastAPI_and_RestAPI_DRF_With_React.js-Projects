from rest_framework import serializers
from .models import Comment, CommentReaction
from apps.users.serializers import UserSerializer

class CommentReactionSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = CommentReaction
        fields = ['id', 'user', 'reaction_type', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    mentions = UserSerializer(many=True, read_only=True)
    reactions = CommentReactionSerializer(many=True, read_only=True)
    replies = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = [
            'id', 'task', 'user', 'content', 'parent', 'mentions',
            'reactions', 'replies', 'is_edited', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'is_edited', 'created_at', 'updated_at']

    def get_replies(self, obj):
        if obj.parent is None:  # Only get replies for top-level comments
            replies = obj.replies.all()
            return CommentSerializer(replies, many=True, context=self.context).data
        return []