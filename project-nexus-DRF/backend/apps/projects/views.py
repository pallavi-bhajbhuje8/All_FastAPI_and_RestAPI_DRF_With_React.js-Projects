from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Project, Label, Sprint
from .serializers import ProjectSerializer, LabelSerializer, SprintSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        workspace_id = self.request.query_params.get('workspace')
        queryset = Project.objects.filter(members=self.request.user)
        
        if workspace_id:
            queryset = queryset.filter(workspace_id=workspace_id)
        
        return queryset.distinct()
    
    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
    
    @action(detail=True, methods=['get'])
    def labels(self, request, pk=None):
        project = self.get_object()
        labels = project.labels.all()
        serializer = LabelSerializer(labels, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def add_label(self, request, pk=None):
        project = self.get_object()
        serializer = LabelSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(project=project)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SprintViewSet(viewsets.ModelViewSet):
    serializer_class = SprintSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        project_id = self.request.query_params.get('project')
        queryset = Sprint.objects.all()
        
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        
        return queryset