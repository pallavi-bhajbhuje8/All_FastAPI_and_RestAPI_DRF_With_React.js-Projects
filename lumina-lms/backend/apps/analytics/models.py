from django.db import models
from django.contrib.auth import get_user_model
from apps.courses.models import Course

User = get_user_model()


class CourseView(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='views')
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField(blank=True)
    
    viewed_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-viewed_at']


class DailyStats(models.Model):
    date = models.DateField(unique=True)
    
    total_enrollments = models.IntegerField(default=0)
    total_revenue = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    new_users = models.IntegerField(default=0)
    active_users = models.IntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-date']
        verbose_name_plural = 'Daily stats'