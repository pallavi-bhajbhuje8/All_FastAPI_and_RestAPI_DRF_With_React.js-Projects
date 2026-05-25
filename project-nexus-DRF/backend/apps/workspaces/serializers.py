from rest_framework import serializers
from .models import Workspace, WorkspaceMember, WorkspaceInvitation
from apps.authentication.serializers import UserSerializer


class WorkspaceMemberSerializer(serializers.ModelSerializer):
    """Serializer for workspace members"""
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = WorkspaceMember
        fields = ['id', 'user', 'role', 'joined_at']


class WorkspaceSerializer(serializers.ModelSerializer):
    """Serializer for Workspace"""
    owner = UserSerializer(read_only=True)
    member_count = serializers.SerializerMethodField()
    members = WorkspaceMemberSerializer(source='workspacemember_set', many=True, read_only=True)
    
    class Meta:
        model = Workspace
        fields = [
            'id', 'name', 'slug', 'description', 'logo', 'owner',
            'plan', 'is_active', 'created_at', 'updated_at',
            'member_count', 'members'
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']
    
    def get_member_count(self, obj):
        return obj.members.count()
    
    def create(self, validated_data):
        request = self.context.get('request')
        workspace = Workspace.objects.create(
            owner=request.user,
            **validated_data
        )
        # Add owner as admin member
        WorkspaceMember.objects.create(
            workspace=workspace,
            user=request.user,
            role='owner'
        )
        return workspace


class WorkspaceInvitationSerializer(serializers.ModelSerializer):
    """Serializer for workspace invitations"""
    invited_by = UserSerializer(read_only=True)
    workspace_name = serializers.CharField(source='workspace.name', read_only=True)
    
    class Meta:
        model = WorkspaceInvitation
        fields = [
            'id', 'workspace', 'workspace_name', 'email', 'role',
            'invited_by', 'status', 'expires_at', 'created_at'
        ]
        read_only_fields = ['id', 'invited_by', 'status', 'created_at']