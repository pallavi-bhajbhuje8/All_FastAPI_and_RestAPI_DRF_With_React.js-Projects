from django.contrib import admin
from .models import Board, Column

@admin.register(Board)
class BoardAdmin(admin.ModelAdmin):
    list_display = ['name', 'project', 'created_by', 'created_at']
    search_fields = ['name', 'project__name']
    list_filter = ['is_template', 'created_at']

@admin.register(Column)
class ColumnAdmin(admin.ModelAdmin):
    list_display = ['name', 'board', 'position', 'wip_limit', 'created_at']
    search_fields = ['name', 'board__name']
    list_filter = ['created_at']
    ordering = ['board', 'position']
