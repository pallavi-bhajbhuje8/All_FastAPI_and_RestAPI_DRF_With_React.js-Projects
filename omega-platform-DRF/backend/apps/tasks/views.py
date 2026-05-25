from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from .models import Task, TaskChecklist, ChecklistItem, TaskAttachment
from .serializers import TaskSerializer, TaskChecklistSerializer, ChecklistItemSerializer, TaskAttachmentSerializer

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        board_id = self.request.query_params.get('board')
        column_id = self.request.query_params.get('column')
        
        queryset = Task.objects.filter(
            board__project__members=self.request.user,
            parent_task__isnull=True  # Only top-level tasks
        ).select_related('created_by', 'column', 'board').prefetch_related('assignees', 'checklists', 'attachments')
        
        if board_id:
            queryset = queryset.filter(board_id=board_id)
        if column_id:
            queryset = queryset.filter(column_id=column_id)
        
        return queryset.distinct()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'])
    def move(self, request, pk=None):
        task = self.get_object()
        column_id = request.data.get('column_id')
        position = request.data.get('position', 0)

        task.column_id = column_id
        task.position = position
        task.save()

        return Response(TaskSerializer(task).data)

    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        task = self.get_object()
        user_ids = request.data.get('user_ids', [])
        
        task.assignees.set(user_ids)
        
        return Response(TaskSerializer(task).data)

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        task = self.get_object()
        task.completed_at = timezone.now()
        task.save()
        
        return Response({'message': 'Task completed successfully.'})

    @action(detail=True, methods=['post'])
    def add_checklist(self, request, pk=None):
        task = self.get_object()
        serializer = TaskChecklistSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(task=task)
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def upload_attachment(self, request, pk=None):
        task = self.get_object()
        file = request.FILES.get('file')
        
        if not file:
            return Response({'error': 'No file provided.'}, status=status.HTTP_400_BAD_REQUEST)
        
        attachment = TaskAttachment.objects.create(
            task=task,
            file=file,
            filename=file.name,
            file_size=file.size,
            file_type=file.content_type,
            uploaded_by=request.user
        )
        
        serializer = TaskAttachmentSerializer(attachment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)