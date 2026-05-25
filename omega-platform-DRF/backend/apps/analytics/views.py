from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
from .models import ActivityLog
from .serializers import ActivityLogSerializer

class AnalyticsViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        project_id = request.query_params.get('project')
        
        if not project_id:
            return Response({'error': 'Project ID is required.'}, status=400)

        # Import here to avoid circular imports
        from apps.tasks.models import Task
        
        tasks = Task.objects.filter(board__project_id=project_id)
        
        total_tasks = tasks.count()
        completed_tasks = tasks.filter(completed_at__isnull=False).count()
        overdue_tasks = tasks.filter(
            due_date__lt=timezone.now(),
            completed_at__isnull=True
        ).count()
        
        return Response({
            'total_tasks': total_tasks,
            'completed_tasks': completed_tasks,
            'overdue_tasks': overdue_tasks,
            'completion_rate': round((completed_tasks / total_tasks * 100), 2) if total_tasks > 0 else 0,
        })


class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        project_id = self.request.query_params.get('project')
        queryset = ActivityLog.objects.filter(
            Q(user=self.request.user) | Q(project__members=self.request.user)
        )
        
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        
        return queryset.distinct()