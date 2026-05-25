from rest_framework import serializers
from .models import Organization, OrganizationMembership, OrganizationInvitation
from apps.users.serializers import UserSerializer

class OrganizationSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    member_count = serializers.SerializerMethodField()

    class Meta:
        model = Organization
        fields = [
            'id', 'name', 'slug', 'description', 'logo', 'website',
            'owner', 'settings_data', 'branding', 'member_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'owner', 'created_at', 'updated_at']

    def get_member_count(self, obj):
        return obj.members.count()


class OrganizationMembershipSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    organization = OrganizationSerializer(read_only=True)

    class Meta:
        model = OrganizationMembership
        fields = ['id', 'organization', 'user', 'role', 'invited_by', 'joined_at', 'updated_at']
        read_only_fields = ['id', 'joined_at', 'updated_at']


class OrganizationInvitationSerializer(serializers.ModelSerializer):
    invited_by = UserSerializer(read_only=True)
    organization = OrganizationSerializer(read_only=True)

    class Meta:
        model = OrganizationInvitation
        fields = ['id', 'organization', 'email', 'role', 'invited_by', 'status', 'created_at', 'expires_at']
        read_only_fields = ['id', 'status', 'invited_by', 'created_at']