from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Workspace, WorkspaceMember, WorkspaceInvitation
from .serializers import (
    WorkspaceSerializer,
    WorkspaceMemberSerializer,
    WorkspaceInvitationSerializer
)
from .permissions import IsWorkspaceOwnerOrAdmin


class WorkspaceViewSet(viewsets.ModelViewSet):
    """ViewSet for Workspace CRUD"""
    serializer_class = WorkspaceSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Workspace.objects.filter(
            members=self.request.user
        ).distinct()
    
    @action(detail=True, methods=['post'], permission_classes=[IsWorkspaceOwnerOrAdmin])
    def invite_member(self, request, pk=None):
        """Invite a user to workspace"""
        workspace = self.get_object()
        serializer = WorkspaceInvitationSerializer(
            data=request.data,
            context={'request': request}
        )
        
        if serializer.is_valid():
            # Create invitation logic here
            # Send email with invitation link
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def members(self, request, pk=None):
        """Get workspace members"""
        workspace = self.get_object()
        members = WorkspaceMember.objects.filter(workspace=workspace)
        serializer = WorkspaceMemberSerializer(members, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsWorkspaceOwnerOrAdmin])
    def remove_member(self, request, pk=None):
        """Remove a member from workspace"""
        workspace = self.get_object()
        user_id = request.data.get('user_id')
        
        member = get_object_or_404(
            WorkspaceMember,
            workspace=workspace,
            user_id=user_id
        )
        
        if member.role == 'owner':
            return Response(
                {'error': 'Cannot remove workspace owner'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        member.delete()
        return Response({'message': 'Member removed successfully'})