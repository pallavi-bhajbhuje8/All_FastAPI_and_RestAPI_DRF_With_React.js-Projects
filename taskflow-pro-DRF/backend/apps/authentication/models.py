from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Extended User model with additional profile fields"""
    
    email = models.EmailField(unique=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    bio = models.TextField(max_length=500, blank=True)
    job_title = models.CharField(max_length=100, blank=True)
    
    # Stats
    tasks_completed = models.IntegerField(default=0)
    total_tasks = models.IntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    
    class Meta:
        db_table = 'users'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_full_name() or self.email}"
    
    @property
    def completion_rate(self):
        if self.total_tasks == 0:
            return 0
        return round((self.tasks_completed / self.total_tasks) * 100, 1)
    
    @property
    def avatar_url(self):
        if self.avatar:
            return self.avatar.url
        return None