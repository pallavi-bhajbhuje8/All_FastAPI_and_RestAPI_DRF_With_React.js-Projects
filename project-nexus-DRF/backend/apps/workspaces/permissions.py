from rest_framework import permissions


class IsWorkspaceOwnerOrAdmin(permissions.BasePermission):
    """Permission to check if user is workspace owner or admin"""
    
    def has_object_permission(self, request, view, obj):
        # Check if user is workspace member
        membership = obj.workspacemember_set.filter(user=request.user).first()
        
        if not membership:
            return False
        
        # Allow read access to all members
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Allow write access only to owners and admins
        return membership.role in ['owner', 'admin']