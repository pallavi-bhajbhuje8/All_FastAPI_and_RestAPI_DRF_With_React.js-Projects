from rest_framework import serializers
from .models import Project, ProjectMember, Label, Sprint
from apps.authentication.serializers import UserSerializer


class LabelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Label
        fields = ['id', 'name', 'color', 'created_at']


class ProjectMemberSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = ProjectMember
        fields = ['id', 'user', 'role', 'joined_at']


class ProjectSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    labels = LabelSerializer(many=True, read_only=True)
    members_detail = ProjectMemberSerializer(source='projectmember_set', many=True, read_only=True)
    task_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Project
        fields = [
            'id', 'workspace', 'name', 'key', 'description', 'status',
            'priority', 'owner', 'start_date', 'end_date', 'is_archived',
            'created_at', 'updated_at', 'labels', 'members_detail', 'task_count'
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']
    
    def get_task_count(self, obj):
        return obj.tasks.count()


class SprintSerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Sprint
        fields = [
            'id', 'project', 'name', 'goal', 'status',
            'start_date', 'end_date', 'created_at', 'task_count'
        ]
    
    def get_task_count(self, obj):
        return obj.tasks.count()