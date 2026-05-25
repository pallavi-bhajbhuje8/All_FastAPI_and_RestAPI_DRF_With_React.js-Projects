from rest_framework import serializers
from .models import User, UserSkill, LoginActivity

class UserSkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserSkill
        fields = ['id', 'name', 'proficiency', 'created_at']
        read_only_fields = ['id', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    skills = UserSkillSerializer(many=True, read_only=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'avatar', 'bio', 'phone', 'timezone', 'is_email_verified',
            'is_online', 'last_active', 'two_factor_enabled',
            'notification_preferences', 'skills', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'is_email_verified', 'created_at', 'updated_at', 'last_active']


class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'avatar', 'bio', 'phone', 'timezone', 'notification_preferences']


class LoginActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = LoginActivity
        fields = ['id', 'ip_address', 'user_agent', 'device_type', 'location', 'is_successful', 'created_at']
        read_only_fields = ['id', 'created_at']