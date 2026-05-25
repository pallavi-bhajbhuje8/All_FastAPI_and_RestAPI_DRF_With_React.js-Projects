from rest_framework import serializers
from .models import TimeTracking, ProjectMetrics


class TimeTrackingSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimeTracking
        fields = '__all__'


class ProjectMetricsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectMetrics
        fields = '__all__'