from rest_framework import serializers
from .models import Project, ProjectMembership
from apps.users.serializers import UserSerializer

class ProjectMembershipSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = ProjectMembership
        fields = ['id', 'user', 'role', 'joined_at']
        read_only_fields = ['id', 'joined_at']


class ProjectSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    members = UserSerializer(many=True, read_only=True)
    member_count = serializers.SerializerMethodField()
    board_count = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id', 'organization', 'name', 'description', 'key', 'status',
            'color', 'icon', 'owner', 'members', 'member_count', 'board_count',
            'start_date', 'due_date', 'is_favorite', 'is_template',
            'settings_data', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def get_member_count(self, obj):
        return obj.members.count()

    def get_board_count(self, obj):
        return obj.boards.count()