from django.db import models
from apps.authentication.models import User


class Category(models.Model):
    """Task category model"""
    
    COLORS = [
        ('#FF6B6B', 'Red'),
        ('#4ECDC4', 'Teal'),
        ('#45B7D1', 'Blue'),
        ('#96CEB4', 'Green'),
        ('#FFEAA7', 'Yellow'),
        ('#DDA0DD', 'Plum'),
        ('#98D8C8', 'Mint'),
        ('#F7DC6F', 'Gold'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='categories')
    name = models.CharField(max_length=100)
    color = models.CharField(max_length=7, default='#4ECDC4')
    icon = models.CharField(max_length=10, default='📁')
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'categories'
        unique_together = ['user', 'name']
        ordering = ['name']
    
    def __str__(self):
        return self.name
    
    @property
    def task_count(self):
        return self.tasks.count()