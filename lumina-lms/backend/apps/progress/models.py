from django.db import models
from django.contrib.auth import get_user_model
from apps.courses.models import Lesson
from apps.enrollments.models import Enrollment

User = get_user_model()


class LessonProgress(models.Model):
    enrollment = models.ForeignKey(Enrollment, on_delete=models.CASCADE, related_name='lesson_progress')
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE)
    
    completed = models.BooleanField(default=False)
    progress_seconds = models.IntegerField(default=0)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # Notes
    notes = models.TextField(blank=True)
    bookmarked = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ('enrollment', 'lesson')
        ordering = ['-updated_at']
    
    def __str__(self):
        return f"{self.enrollment.user.username} - {self.lesson.title}"