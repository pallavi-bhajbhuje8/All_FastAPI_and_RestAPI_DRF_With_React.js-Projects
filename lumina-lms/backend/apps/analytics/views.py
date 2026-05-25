from apps.payments.models import Order
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Sum, Avg
from django.utils import timezone
from datetime import timedelta
from .models import CourseView, DailyStats
from .serializers import CourseViewSerializer, DailyStatsSerializer
from apps.courses.models import Course
from apps.enrollments.models import Enrollment


class CourseViewViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = CourseView.objects.all()
    serializer_class = CourseViewSerializer
    permission_classes = (permissions.IsAdminUser,)


class DailyStatsViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DailyStats.objects.all()
    serializer_class = DailyStatsSerializer
    permission_classes = (permissions.IsAdminUser,)


class AnalyticsViewSet(viewsets.ViewSet):
    permission_classes = (permissions.IsAuthenticated,)
    
    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        user = request.user
        
        if user.role == 'instructor':
            # Instructor analytics
            courses = Course.objects.filter(instructor=user)
            
            total_students = Enrollment.objects.filter(
                course__in=courses
            ).values('user').distinct().count()
            
            total_revenue = sum(
                course.price * course.total_students 
                for course in courses
            )
            
            analytics = {
                'total_courses': courses.count(),
                'total_students': total_students,
                'total_revenue': total_revenue,
                'average_rating': courses.aggregate(Avg('average_rating'))['average_rating__avg'] or 0,
                'courses': [
                    {
                        'id': course.id,
                        'title': course.title,
                        'students': course.total_students,
                        'rating': course.average_rating,
                        'revenue': course.price * course.total_students
                    }
                    for course in courses
                ]
            }
            
        elif user.role == 'student':
            # Student analytics
            enrollments = Enrollment.objects.filter(user=user)
            
            analytics = {
                'total_enrolled': enrollments.count(),
                'completed_courses': enrollments.filter(status='completed').count(),
                'in_progress': enrollments.filter(status='active').count(),
                'total_hours': sum(
                    e.course.total_duration 
                    for e in enrollments
                ) / 60,  # Convert minutes to hours
                'recent_courses': [
                    {
                        'id': e.course.id,
                        'title': e.course.title,
                        'progress': float(e.progress_percentage),
                        'last_accessed': e.last_accessed
                    }
                    for e in enrollments.order_by('-last_accessed')[:5]
                ]
            }
            
        else:
            # Admin analytics
            analytics = {
                'total_users': user.__class__.objects.count(),
                'total_courses': Course.objects.count(),
                'total_enrollments': Enrollment.objects.count(),
                'total_revenue': Order.objects.filter(
                    status='completed'
                ).aggregate(Sum('final_amount'))['final_amount__sum'] or 0,
            }
        
        return Response(analytics)