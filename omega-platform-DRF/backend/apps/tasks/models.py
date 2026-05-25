from django.db import models
from django.conf import settings
import uuid

class Task(models.Model):
    PRIORITY_CHOICES = [
        ('lowest', 'Lowest'),
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('highest', 'Highest'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    board = models.ForeignKey('boards.Board', on_delete=models.CASCADE, related_name='tasks')
    column = models.ForeignKey('boards.Column', on_delete=models.CASCADE, related_name='tasks')
    
    title = models.CharField(max_length=500)
    description = models.TextField(blank=True)
    
    task_number = models.IntegerField()
    key = models.CharField(max_length=20)
    
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    labels = models.JSONField(default=list, blank=True)
    
    assignees = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='assigned_tasks', blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_tasks')
    
    start_date = models.DateTimeField(null=True, blank=True)
    due_date = models.DateTimeField(null=True, blank=True)
    
    estimated_hours = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    actual_hours = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    
    position = models.IntegerField(default=0)
    
    parent_task = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='subtasks')
    
    is_recurring = models.BooleanField(default=False)
    recurrence_pattern = models.JSONField(default=dict, blank=True)
    
    custom_fields = models.JSONField(default=dict, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'tasks'
        ordering = ['position']
        unique_together = ['board', 'task_number']

    def __str__(self):
        return f"{self.key} - {self.title}"

    def save(self, *args, **kwargs):
        if not self.task_number:
            max_num = Task.objects.filter(
                board__project=self.board.project
            ).aggregate(models.Max('task_number'))['task_number__max'] or 0
            self.task_number = max_num + 1
            self.key = f"{self.board.project.key}-{self.task_number}"
        super().save(*args, **kwargs)


class TaskChecklist(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='checklists')
    title = models.CharField(max_length=200)
    position = models.IntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'task_checklists'
        ordering = ['position']

    def __str__(self):
        return self.title


class ChecklistItem(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    checklist = models.ForeignKey(TaskChecklist, on_delete=models.CASCADE, related_name='items')
    text = models.CharField(max_length=500)
    is_completed = models.BooleanField(default=False)
    position = models.IntegerField(default=0)
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'checklist_items'
        ordering = ['position']

    def __str__(self):
        return self.text


class TaskAttachment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='attachments')
    file = models.FileField(upload_to='task_attachments/')
    filename = models.CharField(max_length=255)
    file_size = models.BigIntegerField()
    file_type = models.CharField(max_length=100)
    
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'task_attachments'
        ordering = ['-uploaded_at']

    def __str__(self):
        return self.filename


class TaskDependency(models.Model):
    DEPENDENCY_TYPES = [
        ('blocks', 'Blocks'),
        ('blocked_by', 'Blocked By'),
        ('relates_to', 'Relates To'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='dependencies')
    depends_on = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='dependent_tasks')
    dependency_type = models.CharField(max_length=20, choices=DEPENDENCY_TYPES, default='blocks')
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'task_dependencies'
        unique_together = ['task', 'depends_on']

    def __str__(self):
        return f"{self.task.key} {self.dependency_type} {self.depends_on.key}"
