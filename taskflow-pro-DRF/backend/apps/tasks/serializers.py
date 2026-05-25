from rest_framework import serializers
from django.utils import timezone
from .models import Task, TaskComment, TaskAttachment
from apps.categories.serializers import CategorySerializer
from apps.authentication.serializers import UserSerializer


class TaskCommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = TaskComment
        fields = ['id', 'user', 'content', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class TaskSerializer(serializers.ModelSerializer):
    """Full task serializer with nested data"""
    
    category_detail = CategorySerializer(source='category', read_only=True)
    comments = TaskCommentSerializer(many=True, read_only=True)
    comments_count = serializers.SerializerMethodField()
    is_overdue = serializers.ReadOnlyField()
    
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'status', 'priority',
            'category', 'category_detail', 'due_date', 'due_time',
            'color', 'position', 'is_overdue', 'completed_at',
            'comments', 'comments_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'completed_at', 'created_at', 'updated_at']
    
    def get_comments_count(self, obj):
        return obj.comments.count()
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class TaskListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views"""
    
    category_detail = CategorySerializer(source='category', read_only=True)
    is_overdue = serializers.ReadOnlyField()
    comments_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'status', 'priority', 'category',
            'category_detail', 'due_date', 'color', 'position',
            'is_overdue', 'comments_count', 'created_at'
        ]
    
    def get_comments_count(self, obj):
        return obj.comments.count()


class BulkUpdateSerializer(serializers.Serializer):
    """For drag-and-drop position updates"""
    tasks = serializers.ListField(
        child=serializers.DictField()
    )