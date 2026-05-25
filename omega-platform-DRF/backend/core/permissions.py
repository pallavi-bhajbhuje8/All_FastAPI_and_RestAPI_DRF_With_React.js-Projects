from rest_framework import permissions

class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.owner == request.user

class IsOrganizationMember(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.organization.members.filter(user=request.user).exists()

class IsOrganizationAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        membership = obj.organization.members.filter(user=request.user).first()
        return membership and membership.role in ['owner', 'admin']

class IsProjectMember(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.project.organization.members.filter(user=request.user).exists()

class CanManageTask(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        
        membership = obj.board.project.organization.members.filter(user=request.user).first()
        if not membership:
            return False
        
        if membership.role in ['owner', 'admin', 'manager']:
            return True
        
        return obj.created_by == request.user or request.user in obj.assignees.all()