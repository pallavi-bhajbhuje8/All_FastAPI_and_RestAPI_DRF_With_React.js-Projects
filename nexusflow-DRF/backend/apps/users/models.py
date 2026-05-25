from django.contrib.auth.models import AbstractUser
from django.db import models
import uuid


class User(AbstractUser):
    id           = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email        = models.EmailField(unique=True)
    username     = models.CharField(max_length=50, unique=True)
    display_name = models.CharField(max_length=100, blank=True)
    bio          = models.TextField(max_length=500, blank=True)
    avatar       = models.ImageField(upload_to='avatars/', null=True, blank=True)
    cover_image  = models.ImageField(upload_to='covers/',  null=True, blank=True)
    website      = models.URLField(blank=True)
    location     = models.CharField(max_length=100, blank=True)
    is_verified     = models.BooleanField(default=False)
    is_online       = models.BooleanField(default=False)
    last_active     = models.DateTimeField(auto_now=True)
    followers_count = models.PositiveIntegerField(default=0)
    following_count = models.PositiveIntegerField(default=0)
    posts_count     = models.PositiveIntegerField(default=0)
    created_at      = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return self.username

    @property
    def avatar_url(self):
        if self.avatar and hasattr(self.avatar, 'url'):
            return self.avatar.url
        return f'https://api.dicebear.com/7.x/avataaars/svg?seed={self.username}'

    @property
    def cover_url(self):
        if self.cover_image and hasattr(self.cover_image, 'url'):
            return self.cover_image.url
        return None


class Follow(models.Model):
    id        = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    follower  = models.ForeignKey(User, related_name='following_set', on_delete=models.CASCADE)
    following = models.ForeignKey(User, related_name='followers_set', on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('follower', 'following')
        db_table        = 'follows'

    def __str__(self):
        return f'{self.follower} → {self.following}'