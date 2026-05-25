from rest_framework import serializers
from .models import Story
from apps.users.serializers import UserSerializer


class StorySerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    viewers_count = serializers.SerializerMethodField()
    is_viewed = serializers.SerializerMethodField()

    class Meta:
        model = Story
        fields = ['id', 'author', 'image', 'video', 'caption', 'background_color',
                  'viewers_count', 'is_viewed', 'expires_at', 'created_at']
        read_only_fields = ['id', 'author', 'expires_at', 'created_at']

    def get_viewers_count(self, obj):
        return obj.viewers.count()

    def get_is_viewed(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.viewers.filter(id=request.user.id).exists()
        return False