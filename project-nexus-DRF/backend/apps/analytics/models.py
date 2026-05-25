from django.db import models
from django.contrib.auth import get_user_model
from apps.projects.models import Project
from apps.workspaces.models import Workspace
import uuid

User = get_user_model()


class TimeTracking(models.Model):
    """Time tracking for tasks"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey('tasks.Task', on_delete=models.CASCADE, related_name='time_entries')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    description = models.TextField(blank=True)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField(null=True, blank=True)
    duration = models.IntegerField(default=0)  # in seconds
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'time_tracking'
        ordering = ['-start_time']


class ProjectMetrics(models.Model):
    """Daily metrics snapshot for projects"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='metrics')
    date = models.DateField()
    
    total_tasks = models.IntegerField(default=0)
    completed_tasks = models.IntegerField(default=0)
    in_progress_tasks = models.IntegerField(default=0)
    blocked_tasks = models.IntegerField(default=0)
    
    velocity = models.FloatField(default=0)  # Story points completed
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'project_metrics'
        unique_together = ['project', 'date']
        ordering = ['-date']