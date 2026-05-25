import re
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Post, Like, Comment, Bookmark
from apps.users.serializers import UserSerializer

User = get_user_model()


class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)

    class Meta:
        model  = Comment
        fields = ['id', 'author', 'content', 'parent', 'likes_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'author', 'likes_count', 'created_at', 'updated_at']


class PostSerializer(serializers.ModelSerializer):
    author        = UserSerializer(read_only=True)
    is_liked      = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    image_url     = serializers.SerializerMethodField()

    class Meta:
        model  = Post
        fields = [
            'id', 'author', 'content', 'image', 'image_url', 'video',
            'hashtags', 'mentions', 'likes_count', 'comments_count',
            'shares_count', 'views_count', 'is_pinned',
            'is_liked', 'is_bookmarked', 'parent_post',
            'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'author', 'hashtags', 'mentions',
            'likes_count', 'comments_count', 'shares_count',
            'views_count', 'created_at', 'updated_at',
        ]
        extra_kwargs = {
            'image': {'required': False, 'allow_null': True},
            'video': {'required': False, 'allow_null': True},
        }

    def get_image_url(self, obj):
        request = self.context.get('request')
        if obj.image and hasattr(obj.image, 'url'):
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return None

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Like.objects.filter(user=request.user, post=obj).exists()
        return False

    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Bookmark.objects.filter(user=request.user, post=obj).exists()
        return False

    def create(self, validated_data):
        content  = validated_data.get('content', '')
        validated_data['hashtags'] = list(set(re.findall(r'#(\w+)', content)))
        validated_data['mentions'] = list(set(re.findall(r'@(\w+)', content)))
        return super().create(validated_data)