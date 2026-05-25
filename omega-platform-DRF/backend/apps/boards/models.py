from django.db import models
from django.conf import settings
import uuid

class Board(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey('projects.Project', on_delete=models.CASCADE, related_name='boards')
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    
    background_color = models.CharField(max_length=7, default='#FFFFFF')
    background_image = models.ImageField(upload_to='boards/', null=True, blank=True)
    
    is_template = models.BooleanField(default=False)
    template_category = models.CharField(max_length=100, blank=True)
    
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_boards')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'boards'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.project.key} - {self.name}"


class Column(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    board = models.ForeignKey(Board, on_delete=models.CASCADE, related_name='columns')
    name = models.CharField(max_length=100)
    position = models.IntegerField(default=0)
    wip_limit = models.IntegerField(null=True, blank=True)
    color = models.CharField(max_length=7, default='#E5E7EB')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'board_columns'
        ordering = ['position']

    def __str__(self):
        return f"{self.board.name} - {self.name}"
