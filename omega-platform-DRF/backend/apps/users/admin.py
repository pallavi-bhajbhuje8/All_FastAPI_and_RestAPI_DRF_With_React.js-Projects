from django.contrib import admin
from .models import User, UserSkill, LoginActivity

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['email', 'username', 'first_name', 'last_name', 'is_active', 'created_at']
    search_fields = ['email', 'username', 'first_name', 'last_name']
    list_filter = ['is_active', 'is_email_verified', 'created_at']

@admin.register(UserSkill)
class UserSkillAdmin(admin.ModelAdmin):
    list_display = ['user', 'name', 'proficiency', 'created_at']
    search_fields = ['user__email', 'name']
    list_filter = ['proficiency', 'created_at']

@admin.register(LoginActivity)
class LoginActivityAdmin(admin.ModelAdmin):
    list_display = ['user', 'ip_address', 'device_type', 'is_successful', 'created_at']
    search_fields = ['user__email', 'ip_address']
    list_filter = ['is_successful', 'created_at']
