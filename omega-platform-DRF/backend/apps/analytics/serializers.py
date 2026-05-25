from rest_framework import serializers
from .models import ActivityLog
from apps.users.serializers import UserSerializer

class ActivityLogSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = ActivityLog
        fields = [
            'id', 'user', 'organization', 'project', 'action_type',
            'object_type', 'object_id', 'description', 'metadata',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']