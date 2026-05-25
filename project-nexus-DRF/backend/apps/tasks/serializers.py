from rest_framework import serializers
from .models import Task, TaskBoard, Comment, Attachment, TaskActivity
from apps.authentication.serializers import UserSerializer
from apps.projects.serializers import LabelSerializer


class TaskBoardSerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()
    
    class Meta:
        model = TaskBoard
        fields = ['id', 'project', 'name', 'position', 'color', 'created_at', 'task_count']
    
    def get_task_count(self, obj):
        return obj.tasks.count()


class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    replies = serializers.SerializerMethodField()
    
    class Meta:
        model = Comment
        fields = ['id', 'task', 'user', 'content', 'parent', 'replies', 'created_at', 'updated_at']
        read_only_fields = ['user']
    
    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True).data
        return []


class AttachmentSerializer(serializers.ModelSerializer):
    uploaded_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Attachment
        fields = ['id', 'task', 'uploaded_by', 'file', 'filename', 'file_size', 'created_at']


class TaskActivitySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = TaskActivity
        fields = ['id', 'task', 'user', 'action', 'changes', 'created_at']


class TaskSerializer(serializers.ModelSerializer):
    assignee = UserSerializer(read_only=True)
    reporter = UserSerializer(read_only=True)
    labels = LabelSerializer(many=True, read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    attachments = AttachmentSerializer(many=True, read_only=True)
    subtasks = serializers.SerializerMethodField()
    task_key = serializers.SerializerMethodField()
    
    assignee_id = serializers.UUIDField(write_only=True, required=False, allow_null=True)
    label_ids = serializers.ListField(child=serializers.UUIDField(), write_only=True, required=False)
    
    class Meta:
        model = Task
        fields = [
            'id', 'project', 'board', 'sprint', 'task_number', 'task_key',
            'title', 'description', 'task_type', 'priority',
            'assignee', 'assignee_id', 'reporter', 'labels', 'label_ids',
            'story_points', 'due_date', 'position', 'parent_task',
            'comments', 'attachments', 'subtasks',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['task_number', 'reporter']
    
    def get_task_key(self, obj):
        return f"{obj.project.key}-{obj.task_number}"
    
    def get_subtasks(self, obj):
        if obj.subtasks.exists():
            return TaskSerializer(obj.subtasks.all(), many=True, context=self.context).data
        return []
    
    def create(self, validated_data):
        request = self.context.get('request')
        assignee_id = validated_data.pop('assignee_id', None)
        label_ids = validated_data.pop('label_ids', [])
        
        task = Task.objects.create(
            reporter=request.user,
            **validated_data
        )
        
        if assignee_id:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            task.assignee = User.objects.get(id=assignee_id)
            task.save()
        
        if label_ids:
            from apps.projects.models import Label
            labels = Label.objects.filter(id__in=label_ids)
            task.labels.set(labels)
        
        return task


class TaskListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for task lists"""
    assignee = UserSerializer(read_only=True)
    labels = LabelSerializer(many=True, read_only=True)
    task_key = serializers.SerializerMethodField()
    comment_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Task
        fields = [
            'id', 'task_key', 'title', 'task_type', 'priority',
            'assignee', 'labels', 'due_date', 'position',
            'board', 'comment_count', 'created_at'
        ]
    
    def get_task_key(self, obj):
        return f"{obj.project.key}-{obj.task_number}"
    
    def get_comment_count(self, obj):
        return obj.comments.count()