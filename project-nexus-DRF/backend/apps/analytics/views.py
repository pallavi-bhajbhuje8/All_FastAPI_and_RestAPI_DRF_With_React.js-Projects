from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Sum
from .models import TimeTracking, ProjectMetrics
from .serializers import TimeTrackingSerializer, ProjectMetricsSerializer
from apps.tasks.models import Task


class AnalyticsViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def project_overview(self, request):
        """Get project overview analytics"""
        project_id = request.query_params.get('project')
        
        if not project_id:
            return Response({'error': 'Project ID is required'}, status=400)
        
        # Task statistics
        tasks = Task.objects.filter(project_id=project_id)
        
        stats = {
            'total_tasks': tasks.count(),
            'by_status': list(tasks.values('board__name').annotate(count=Count('id'))),
            'by_priority': list(tasks.values('priority').annotate(count=Count('id'))),
            'by_type': list(tasks.values('task_type').annotate(count=Count('id'))),
            'total_story_points': tasks.aggregate(Sum('story_points'))['story_points__sum'] or 0,
        }
        
        return Response(stats)
    
    @action(detail=False, methods=['get'])
    def user_productivity(self, request):
        """Get user productivity metrics"""
        user_id = request.query_params.get('user', request.user.id)
        
        assigned_tasks = Task.objects.filter(assignee_id=user_id)
        
        stats = {
            'total_assigned': assigned_tasks.count(),
            'completed': assigned_tasks.filter(board__name='Done').count(),
            'in_progress': assigned_tasks.filter(board__name='In Progress').count(),
        }
        
        return Response(stats)


class TimeTrackingViewSet(viewsets.ModelViewSet):
    serializer_class = TimeTrackingSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return TimeTracking.objects.filter(user=self.request.user)