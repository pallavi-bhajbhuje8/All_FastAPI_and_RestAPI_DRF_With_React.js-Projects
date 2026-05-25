from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from .models import Follow

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    avatar_url   = serializers.SerializerMethodField()
    cover_url    = serializers.SerializerMethodField()
    is_following = serializers.SerializerMethodField()

    class Meta:
        model  = User
        fields = [
            'id', 'username', 'email', 'display_name', 'bio',
            'avatar', 'avatar_url', 'cover_image', 'cover_url',
            'website', 'location', 'is_verified', 'is_online',
            'last_active', 'followers_count', 'following_count',
            'posts_count', 'created_at', 'is_following',
        ]
        read_only_fields = [
            'id', 'email', 'followers_count', 'following_count',
            'posts_count', 'created_at', 'is_verified',
        ]
        extra_kwargs = {
            'avatar':      {'required': False},
            'cover_image': {'required': False},
        }

    def get_avatar_url(self, obj):
        request = self.context.get('request')
        if obj.avatar and hasattr(obj.avatar, 'url'):
            url = obj.avatar.url
            if request:
                return request.build_absolute_uri(url)
            return url
        return f'https://api.dicebear.com/7.x/avataaars/svg?seed={obj.username}'

    def get_cover_url(self, obj):
        request = self.context.get('request')
        if obj.cover_image and hasattr(obj.cover_image, 'url'):
            url = obj.cover_image.url
            if request:
                return request.build_absolute_uri(url)
            return url
        return None

    def get_is_following(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user != obj:
            return Follow.objects.filter(
                follower=request.user, following=obj
            ).exists()
        return False


class RegisterSerializer(serializers.ModelSerializer):
    password         = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model  = User
        fields = ['username', 'email', 'password', 'password_confirm', 'display_name']

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('This username is already taken.')
        return value.lower()

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value.lower()

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({'password_confirm': "Passwords don't match."})
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        if not validated_data.get('display_name'):
            validated_data['display_name'] = validated_data['username']
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'email'

    def validate(self, attrs):
        # Allow login with lowercase email
        attrs[self.username_field] = attrs[self.username_field].lower()
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user, context=self.context).data
        return data

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username']     = user.username
        token['display_name'] = user.display_name
        return token


class ChangePasswordSerializer(serializers.Serializer):
    old_password     = serializers.CharField(required=True)
    new_password     = serializers.CharField(required=True, min_length=8)
    confirm_password = serializers.CharField(required=True)

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({'confirm_password': "Passwords don't match."})
        return data