from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Project, ProjectMembership
from .serializers import ProjectSerializer, ProjectMembershipSerializer

class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        org_id = self.request.query_params.get('organization')
        queryset = Project.objects.filter(members=self.request.user)
        
        if org_id:
            queryset = queryset.filter(organization_id=org_id)
        
        return queryset.distinct()

    def perform_create(self, serializer):
        project = serializer.save(owner=self.request.user)
        ProjectMembership.objects.create(
            project=project,
            user=self.request.user,
            role='owner'
        )

    @action(detail=True, methods=['post'])
    def add_member(self, request, pk=None):
        project = self.get_object()
        user_id = request.data.get('user_id')
        role = request.data.get('role', 'member')

        membership, created = ProjectMembership.objects.get_or_create(
            project=project,
            user_id=user_id,
            defaults={'role': role}
        )

        if not created:
            return Response(
                {'error': 'User is already a member of this project.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = ProjectMembershipSerializer(membership)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def toggle_favorite(self, request, pk=None):
        project = self.get_object()
        project.is_favorite = not project.is_favorite
        project.save()
        return Response({'is_favorite': project.is_favorite})