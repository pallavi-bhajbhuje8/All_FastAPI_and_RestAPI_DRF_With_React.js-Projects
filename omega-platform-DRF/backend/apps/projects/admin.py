from django.contrib import admin
from .models import Project, ProjectMembership

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['name', 'key', 'organization', 'status', 'owner', 'created_at']
    search_fields = ['name', 'key', 'organization__name']
    list_filter = ['status', 'is_favorite', 'created_at']

@admin.register(ProjectMembership)
class ProjectMembershipAdmin(admin.ModelAdmin):
    list_display = ['project', 'user', 'role', 'joined_at']
    search_fields = ['project__name', 'user__email']
    list_filter = ['role', 'joined_at']
