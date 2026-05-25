from django.contrib import admin
from .models import Task, TaskChecklist, ChecklistItem, TaskAttachment, TaskDependency

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['key', 'title', 'board', 'column', 'priority', 'created_by', 'created_at']
    search_fields = ['title', 'key', 'description']
    list_filter = ['priority', 'created_at', 'due_date']
    filter_horizontal = ['assignees']

@admin.register(TaskChecklist)
class TaskChecklistAdmin(admin.ModelAdmin):
    list_display = ['title', 'task', 'position', 'created_at']
    search_fields = ['title', 'task__title']

@admin.register(ChecklistItem)
class ChecklistItemAdmin(admin.ModelAdmin):
    list_display = ['text', 'checklist', 'is_completed', 'assigned_to', 'created_at']
    search_fields = ['text']
    list_filter = ['is_completed', 'created_at']

@admin.register(TaskAttachment)
class TaskAttachmentAdmin(admin.ModelAdmin):
    list_display = ['filename', 'task', 'file_type', 'uploaded_by', 'uploaded_at']
    search_fields = ['filename', 'task__title']
    list_filter = ['file_type', 'uploaded_at']

@admin.register(TaskDependency)
class TaskDependencyAdmin(admin.ModelAdmin):
    list_display = ['task', 'depends_on', 'dependency_type', 'created_at']
    search_fields = ['task__title', 'depends_on__title']
    list_filter = ['dependency_type', 'created_at']
