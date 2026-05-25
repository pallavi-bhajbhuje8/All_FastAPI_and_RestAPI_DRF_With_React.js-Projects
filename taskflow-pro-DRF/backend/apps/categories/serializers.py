from rest_framework import serializers
from .models import Category


class CategorySerializer(serializers.ModelSerializer):
    task_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'color', 'icon', 'description', 'task_count', 'created_at']
        read_only_fields = ['id', 'created_at']
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)