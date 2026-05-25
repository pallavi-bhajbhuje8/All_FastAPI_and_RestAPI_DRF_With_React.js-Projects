from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import json

from .models import Task, TaskComment
from .serializers import (
    TaskSerializer, TaskListSerializer,
    TaskCommentSerializer, BulkUpdateSerializer
)
from .filters import TaskFilter


class TaskViewSet(viewsets.ModelViewSet):
    """
    Full CRUD for tasks with filtering, searching, and WebSocket notifications.
    """
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = TaskFilter
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'due_date', 'priority', 'position', 'status']
    ordering = ['position', '-created_at']
    
    def get_queryset(self):
        return Task.objects.filter(user=self.request.user).select_related(
            'category', 'user'
        ).prefetch_related('comments')
    
    def get_serializer_class(self):
        if self.action == 'list':
            return TaskListSerializer
        return TaskSerializer
    
    def perform_create(self, serializer):
        task = serializer.save(user=self.request.user)
        self._broadcast_task_update('task_created', task)
        return task
    
    def perform_update(self, serializer):
        task = serializer.save()
        self._broadcast_task_update('task_updated', task)
        return task
    
    def perform_destroy(self, instance):
        task_id = instance.id
        instance.delete()
        self._broadcast_event('task_deleted', {'id': task_id})
    
    def _broadcast_task_update(self, event_type, task):
        """Send WebSocket notification to user's channel"""
        channel_layer = get_channel_layer()
        group_name = f'user_{self.request.user.id}_tasks'
        
        async_to_sync(channel_layer.group_send)(
            group_name,
            {
                'type': 'task_update',
                'event': event_type,
                'task': {
                    'id': task.id,
                    'title': task.title,
                    'status': task.status,
                    'priority': task.priority,
                }
            }
        )
    
    def _broadcast_event(self, event_type, data):
        channel_layer = get_channel_layer()
        group_name = f'user_{self.request.user.id}_tasks'
        async_to_sync(channel_layer.group_send)(
            group_name,
            {'type': 'task_update', 'event': event_type, **data}
        )
    
    @action(detail=False, methods=['post'], url_path='bulk-update-positions')
    def bulk_update_positions(self, request):
        """Update task positions for drag-and-drop"""
        serializer = BulkUpdateSerializer(data=request.data)
        if serializer.is_valid():
            tasks_data = serializer.validated_data['tasks']
            for item in tasks_data:
                Task.objects.filter(
                    id=item['id'],
                    user=request.user
                ).update(position=item['position'], status=item.get('status', None) or Task.objects.get(id=item['id']).status)
            return Response({'message': 'Positions updated successfully.'})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'], url_path='by-status')
    def by_status(self, request):
        """Get tasks grouped by status"""
        queryset = self.get_queryset()
        
        # Apply search if provided
        search = request.query_params.get('search', '')
        if search:
            queryset = queryset.filter(title__icontains=search)
        
        result = {
            'pending': TaskListSerializer(
                queryset.filter(status='pending'), many=True, context={'request': request}
            ).data,
            'in_progress': TaskListSerializer(
                queryset.filter(status='in_progress'), many=True, context={'request': request}
            ).data,
            'completed': TaskListSerializer(
                queryset.filter(status='completed'), many=True, context={'request': request}
            ).data,
        }
        return Response(result)
    
    @action(detail=True, methods=['post'], url_path='add-comment')
    def add_comment(self, request, pk=None):
        """Add comment to task"""
        task = self.get_object()
        serializer = TaskCommentSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save(task=task)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['patch'], url_path='update-status')
    def update_status(self, request, pk=None):
        """Quick status update endpoint"""
        task = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in dict(Task.STATUS_CHOICES):
            return Response({'error': 'Invalid status.'}, status=status.HTTP_400_BAD_REQUEST)
        
        task.status = new_status
        task.save()
        
        self._broadcast_task_update('status_updated', task)
        
        return Response(TaskSerializer(task, context={'request': request}).data)