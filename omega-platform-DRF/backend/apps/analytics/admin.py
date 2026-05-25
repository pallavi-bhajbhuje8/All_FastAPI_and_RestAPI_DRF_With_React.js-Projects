from django.contrib import admin
from .models import ActivityLog

@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'action_type', 'object_type', 'description', 'created_at']
    search_fields = ['user__email', 'description']
    list_filter = ['action_type', 'object_type', 'created_at']
