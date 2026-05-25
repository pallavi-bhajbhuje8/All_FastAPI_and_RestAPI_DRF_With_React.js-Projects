from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import LessonProgress
from .serializers import LessonProgressSerializer
from apps.enrollments.models import Enrollment
from apps.courses.models import Lesson


class LessonProgressViewSet(viewsets.ModelViewSet):
    serializer_class = LessonProgressSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        return LessonProgress.objects.filter(enrollment__user=self.request.user)
    
    @action(detail=False, methods=['post'])
    def update_progress(self, request):
        lesson_id = request.data.get('lesson_id')
        enrollment_id = request.data.get('enrollment_id')
        progress_seconds = request.data.get('progress_seconds', 0)
        completed = request.data.get('completed', False)
        
        enrollment = get_object_or_404(Enrollment, id=enrollment_id, user=request.user)
        lesson = get_object_or_404(Lesson, id=lesson_id)
        
        progress, created = LessonProgress.objects.get_or_create(
            enrollment=enrollment,
            lesson=lesson
        )
        
        progress.progress_seconds = progress_seconds
        
        if completed and not progress.completed:
            progress.completed = True
            progress.completed_at = timezone.now()
            
            # Update enrollment progress
            self._update_enrollment_progress(enrollment)
        
        progress.save()
        
        serializer = self.get_serializer(progress)
        return Response(serializer.data)
    
    def _update_enrollment_progress(self, enrollment):
        total_lessons = Lesson.objects.filter(
            section__course=enrollment.course
        ).count()
        
        completed_lessons = LessonProgress.objects.filter(
            enrollment=enrollment,
            completed=True
        ).count()
        
        if total_lessons > 0:
            enrollment.progress_percentage = (completed_lessons / total_lessons) * 100
            enrollment.save()