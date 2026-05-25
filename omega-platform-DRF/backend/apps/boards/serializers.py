from rest_framework import serializers
from .models import Board, Column
from apps.users.serializers import UserSerializer

class ColumnSerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()

    class Meta:
        model = Column
        fields = ['id', 'board', 'name', 'position', 'wip_limit', 'color', 'task_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_task_count(self, obj):
        return obj.tasks.count()


class BoardSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    columns = ColumnSerializer(many=True, read_only=True)
    task_count = serializers.SerializerMethodField()

    class Meta:
        model = Board
        fields = [
            'id', 'project', 'name', 'description', 'background_color',
            'background_image', 'is_template', 'template_category',
            'created_by', 'columns', 'task_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']

    def get_task_count(self, obj):
        return sum(column.tasks.count() for column in obj.columns.all())