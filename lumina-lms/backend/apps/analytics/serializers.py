from rest_framework import serializers
from .models import CourseView, DailyStats


class CourseViewSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)
    
    class Meta:
        model = CourseView
        fields = ['id', 'course', 'course_title', 'user', 'ip_address', 'viewed_at']


class DailyStatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyStats
        fields = [
            'id', 'date', 'total_enrollments', 'total_revenue',
            'new_users', 'active_users', 'created_at'
        ]