from django.contrib import admin
from .models import Comment, CommentReaction

@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['task', 'user', 'content', 'is_edited', 'created_at']
    search_fields = ['content', 'task__title', 'user__email']
    list_filter = ['is_edited', 'created_at']

@admin.register(CommentReaction)
class CommentReactionAdmin(admin.ModelAdmin):
    list_display = ['comment', 'user', 'reaction_type', 'created_at']
    search_fields = ['comment__content', 'user__email']
    list_filter = ['reaction_type', 'created_at']
