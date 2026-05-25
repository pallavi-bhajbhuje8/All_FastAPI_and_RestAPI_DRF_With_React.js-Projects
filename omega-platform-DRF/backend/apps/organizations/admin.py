from django.contrib import admin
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
