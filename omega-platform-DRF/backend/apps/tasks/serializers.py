from rest_framework import serializers
from .models import Task, TaskChecklist, ChecklistItem, TaskAttachment, TaskDependency
from apps.users.serializers import UserSerializer

class ChecklistItemSerializer(serializers.ModelSerializer):
    assigned_to = UserSerializer(read_only=True)

    class Meta:
        model = ChecklistItem
        fields = ['id', 'text', 'is_completed', 'position', 'assigned_to', 'created_at', 'completed_at']
        read_only_fields = ['id', 'created_at']


class TaskChecklistSerializer(serializers.ModelSerializer):
    items = ChecklistItemSerializer(many=True, read_only=True)
    completion_percentage = serializers.SerializerMethodField()

    class Meta:
        model = TaskChecklist
        fields = ['id', 'title', 'position', 'items', 'completion_percentage', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_completion_percentage(self, obj):
        total = obj.items.count()
        if total == 0:
            return 0
        completed = obj.items.filter(is_completed=True).count()
        return round((completed / total) * 100, 2)


class TaskAttachmentSerializer(serializers.ModelSerializer):
    uploaded_by = UserSerializer(read_only=True)

    class Meta:
        model = TaskAttachment
        fields = ['id', 'file', 'filename', 'file_size', 'file_type', 'uploaded_by', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_by', 'uploaded_at']


class TaskDependencySerializer(serializers.ModelSerializer):
    depends_on_task = serializers.SerializerMethodField()

    class Meta:
        model = TaskDependency
        fields = ['id', 'depends_on', 'depends_on_task', 'dependency_type', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_depends_on_task(self, obj):
        return {
            'id': obj.depends_on.id,
            'key': obj.depends_on.key,
            'title': obj.depends_on.title
        }


class TaskSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    assignees = UserSerializer(many=True, read_only=True)
    checklists = TaskChecklistSerializer(many=True, read_only=True)
    attachments = TaskAttachmentSerializer(many=True, read_only=True)
    dependencies = TaskDependencySerializer(many=True, read_only=True)
    subtasks = serializers.SerializerMethodField()
    comment_count = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            'id', 'board', 'column', 'title', 'description', 'task_number', 'key',
            'priority', 'labels', 'assignees', 'created_by', 'start_date', 'due_date',
            'estimated_hours', 'actual_hours', 'position', 'parent_task', 'subtasks',
            'is_recurring', 'recurrence_pattern', 'custom_fields', 'checklists',
            'attachments', 'dependencies', 'comment_count', 'created_at', 'updated_at', 'completed_at'
        ]
        read_only_fields = ['id', 'task_number', 'key', 'created_by', 'created_at', 'updated_at']

    def get_subtasks(self, obj):
        subtasks = obj.subtasks.all()
        return TaskSerializer(subtasks, many=True, context=self.context).data

    def get_comment_count(self, obj):
        return obj.comments.count()