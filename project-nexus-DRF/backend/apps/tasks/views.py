from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Task, TaskBoard, Comment, Attachment
from .serializers import (
    TaskSerializer,
    TaskListSerializer,
    TaskBoardSerializer,
    CommentSerializer,
    AttachmentSerializer
)


class TaskBoardViewSet(viewsets.ModelViewSet):
    serializer_class = TaskBoardSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        project_id = self.request.query_params.get('project')
        if project_id:
            return TaskBoard.objects.filter(project_id=project_id)
        return TaskBoard.objects.none()


class TaskViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action == 'list':
            return TaskListSerializer
        return TaskSerializer
    
    def get_queryset(self):
        queryset = Task.objects.select_related(
            'project', 'board', 'assignee', 'reporter'
        ).prefetch_related('labels', 'comments')
        
        # Filter by project
        project_id = self.request.query_params.get('project')
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        
        # Filter by board
        board_id = self.request.query_params.get('board')
        if board_id:
            queryset = queryset.filter(board_id=board_id)
        
        # Filter by assignee
        assignee_id = self.request.query_params.get('assignee')
        if assignee_id:
            queryset = queryset.filter(assignee_id=assignee_id)
        
        # Filter by sprint
        sprint_id = self.request.query_params.get('sprint')
        if sprint_id:
            queryset = queryset.filter(sprint_id=sprint_id)
        
        # Search
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )
        
        # Only parent tasks (no subtasks in list)
        if self.action == 'list':
            queryset = queryset.filter(parent_task__isnull=True)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def add_comment(self, request, pk=None):
        task = self.get_object()
        serializer = CommentSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(task=task, user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'])
    def add_attachment(self, request, pk=None):
        task = self.get_object()
        file = request.FILES.get('file')
        
        if not file:
            return Response(
                {'error': 'No file provided'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        attachment = Attachment.objects.create(
            task=task,
            uploaded_by=request.user,
            file=file,
            filename=file.name,
            file_size=file.size
        )
        
        serializer = AttachmentSerializer(attachment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['post'])
    def reorder(self, request):
        """Reorder tasks in a board column"""
        task_id = request.data.get('task_id')
        new_position = request.data.get('position')
        board_id = request.data.get('board_id')
        
        try:
            task = Task.objects.get(id=task_id)
            task.position = new_position
            if board_id:
                task.board_id = board_id
            task.save()
            
            return Response({'message': 'Task reordered successfully'})
        except Task.DoesNotExist:
            return Response(
                {'error': 'Task not found'},
                status=status.HTTP_404_NOT_FOUND
            )


class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        task_id = self.request.query_params.get('task')
        if task_id:
            return Comment.objects.filter(task_id=task_id, parent__isnull=True)
        return Comment.objects.none()
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)