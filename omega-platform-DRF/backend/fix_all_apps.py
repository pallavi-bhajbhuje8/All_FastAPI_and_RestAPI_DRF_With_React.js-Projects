import os

def create_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"✅ Created: {path}")

# ==================== AUTHENTICATION APP ====================
create_file('apps/authentication/__init__.py', '')

create_file('apps/authentication/apps.py', '''from django.apps import AppConfig

class AuthenticationConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.authentication'
''')

create_file('apps/authentication/models.py', '''from django.db import models
# Authentication models
''')

create_file('apps/authentication/admin.py', '''from django.contrib import admin
# Register your models here.
''')

# ==================== USERS APP ====================
create_file('apps/users/__init__.py', '')

create_file('apps/users/apps.py', '''from django.apps import AppConfig

class UsersConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.users'
''')

create_file('apps/users/admin.py', '''from django.contrib import admin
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
''')

# ==================== ORGANIZATIONS APP ====================
create_file('apps/organizations/__init__.py', '')

create_file('apps/organizations/apps.py', '''from django.apps import AppConfig

class OrganizationsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.organizations'
''')

create_file('apps/organizations/admin.py', '''from django.contrib import admin
from .models import Organization, OrganizationMembership, OrganizationInvitation

@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'owner', 'created_at']
    search_fields = ['name', 'slug', 'owner__email']
    prepopulated_fields = {'slug': ('name',)}

@admin.register(OrganizationMembership)
class OrganizationMembershipAdmin(admin.ModelAdmin):
    list_display = ['organization', 'user', 'role', 'joined_at']
    search_fields = ['organization__name', 'user__email']
    list_filter = ['role', 'joined_at']

@admin.register(OrganizationInvitation)
class OrganizationInvitationAdmin(admin.ModelAdmin):
    list_display = ['organization', 'email', 'role', 'status', 'created_at']
    search_fields = ['organization__name', 'email']
    list_filter = ['status', 'role', 'created_at']
''')

# ==================== PROJECTS APP ====================
create_file('apps/projects/__init__.py', '')

create_file('apps/projects/apps.py', '''from django.apps import AppConfig

class ProjectsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.projects'
''')

create_file('apps/projects/admin.py', '''from django.contrib import admin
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
''')

# ==================== BOARDS APP ====================
create_file('apps/boards/__init__.py', '')

create_file('apps/boards/apps.py', '''from django.apps import AppConfig

class BoardsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.boards'
''')

create_file('apps/boards/admin.py', '''from django.contrib import admin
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
''')

# ==================== TASKS APP ====================
create_file('apps/tasks/__init__.py', '')

create_file('apps/tasks/apps.py', '''from django.apps import AppConfig

class TasksConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.tasks'
''')

create_file('apps/tasks/admin.py', '''from django.contrib import admin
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
''')

# ==================== COMMENTS APP ====================
create_file('apps/comments/__init__.py', '')

create_file('apps/comments/apps.py', '''from django.apps import AppConfig

class CommentsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.comments'
''')

create_file('apps/comments/admin.py', '''from django.contrib import admin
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
''')

# ==================== NOTIFICATIONS APP ====================
create_file('apps/notifications/__init__.py', '')

create_file('apps/notifications/apps.py', '''from django.apps import AppConfig

class NotificationsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.notifications'
''')

create_file('apps/notifications/admin.py', '''from django.contrib import admin
from .models import Notification

@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['recipient', 'notification_type', 'title', 'is_read', 'created_at']
    search_fields = ['recipient__email', 'title', 'message']
    list_filter = ['notification_type', 'is_read', 'created_at']
''')

# ==================== ANALYTICS APP ====================
create_file('apps/analytics/__init__.py', '')

create_file('apps/analytics/apps.py', '''from django.apps import AppConfig

class AnalyticsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.analytics'
''')

create_file('apps/analytics/admin.py', '''from django.contrib import admin
from .models import ActivityLog

@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'action_type', 'object_type', 'description', 'created_at']
    search_fields = ['user__email', 'description']
    list_filter = ['action_type', 'object_type', 'created_at']
''')

# ==================== SUBSCRIPTIONS APP ====================
create_file('apps/subscriptions/__init__.py', '')

create_file('apps/subscriptions/apps.py', '''from django.apps import AppConfig

class SubscriptionsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.subscriptions'
''')

create_file('apps/subscriptions/admin.py', '''from django.contrib import admin
from .models import Plan, Subscription, Invoice

@admin.register(Plan)
class PlanAdmin(admin.ModelAdmin):
    list_display = ['name', 'plan_type', 'price_monthly', 'price_yearly', 'is_active']
    search_fields = ['name']
    list_filter = ['plan_type', 'is_active', 'created_at']

@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ['organization', 'plan', 'status', 'billing_cycle', 'created_at']
    search_fields = ['organization__name']
    list_filter = ['status', 'billing_cycle', 'created_at']

@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ['invoice_number', 'subscription', 'amount', 'status', 'created_at']
    search_fields = ['invoice_number', 'subscription__organization__name']
    list_filter = ['status', 'created_at']
''')

# ==================== CORE ====================
create_file('core/__init__.py', '')

print("\n🎉 All app files created successfully!")
print("\nNext steps:")
print("1. Run: python manage.py makemigrations")
print("2. Run: python manage.py migrate")
print("3. Run: python manage.py createsuperuser")
print("4. Run: python manage.py runserver")