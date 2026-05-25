from django.db import models
from django.contrib.auth import get_user_model
import uuid

User = get_user_model()


class Post(models.Model):
    id       = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    author   = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_posts')
    content  = models.TextField(max_length=2000)
    image    = models.ImageField(upload_to='posts/images/', null=True, blank=True)
    video    = models.FileField(upload_to='posts/videos/', null=True, blank=True)
    hashtags = models.JSONField(default=list, blank=True)
    mentions = models.JSONField(default=list, blank=True)

    likes_count    = models.PositiveIntegerField(default=0)
    comments_count = models.PositiveIntegerField(default=0)
    shares_count   = models.PositiveIntegerField(default=0)
    views_count    = models.PositiveIntegerField(default=0)

    is_pinned   = models.BooleanField(default=False)
    parent_post = models.ForeignKey(
        'self', null=True, blank=True,
        on_delete=models.SET_NULL, related_name='replies'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'posts'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.author.username}: {self.content[:50]}'

    @property
    def image_url(self):
        if self.image:
            return self.image.url
        return None


class Like(models.Model):
    id   = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_likes')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='post_likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'post')
        db_table        = 'likes'


class Comment(models.Model):
    id      = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    author  = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_comments')
    post    = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='post_comments')
    content = models.TextField(max_length=1000)
    parent  = models.ForeignKey(
        'self', null=True, blank=True, on_delete=models.SET_NULL, related_name='replies'
    )
    likes_count = models.PositiveIntegerField(default=0)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'comments'
        ordering = ['created_at']


class Bookmark(models.Model):
    id   = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookmarks')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='bookmarked_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'post')
        db_table        = 'bookmarks'