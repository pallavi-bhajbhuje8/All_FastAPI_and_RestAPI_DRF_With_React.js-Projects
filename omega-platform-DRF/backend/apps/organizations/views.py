from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.utils import timezone
from datetime import timedelta
import secrets
from .models import Organization, OrganizationMembership, OrganizationInvitation
from .serializers import OrganizationSerializer, OrganizationMembershipSerializer, OrganizationInvitationSerializer

class OrganizationViewSet(viewsets.ModelViewSet):
    serializer_class = OrganizationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Organization.objects.filter(
            members__user=self.request.user
        ).distinct()

    def perform_create(self, serializer):
        org = serializer.save(owner=self.request.user)
        OrganizationMembership.objects.create(
            organization=org,
            user=self.request.user,
            role='owner'
        )

    @action(detail=True, methods=['get'])
    def members(self, request, pk=None):
        organization = self.get_object()
        memberships = organization.members.all()
        serializer = OrganizationMembershipSerializer(memberships, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def invite(self, request, pk=None):
        organization = self.get_object()
        
        # Check if user has permission to invite
        membership = organization.members.filter(user=request.user).first()
        if not membership or membership.role not in ['owner', 'admin']:
            return Response(
                {'error': 'You do not have permission to invite members.'},
                status=status.HTTP_403_FORBIDDEN
            )

        email = request.data.get('email')
        role = request.data.get('role', 'member')

        # Create invitation
        invitation = OrganizationInvitation.objects.create(
            organization=organization,
            email=email,
            role=role,
            invited_by=request.user,
            token=secrets.token_urlsafe(32),
            expires_at=timezone.now() + timedelta(days=7)
        )

        # Send invitation email (implement in production)
        # send_invitation_email(invitation)

        serializer = OrganizationInvitationSerializer(invitation)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def remove_member(self, request, pk=None):
        organization = self.get_object()
        user_id = request.data.get('user_id')

        membership = organization.members.filter(user=request.user).first()
        if not membership or membership.role not in ['owner', 'admin']:
            return Response(
                {'error': 'You do not have permission to remove members.'},
                status=status.HTTP_403_FORBIDDEN
            )

        target_membership = organization.members.filter(user__id=user_id).first()
        if target_membership:
            if target_membership.role == 'owner':
                return Response(
                    {'error': 'Cannot remove organization owner.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            target_membership.delete()
            return Response({'message': 'Member removed successfully.'})

        return Response({'error': 'Member not found.'}, status=status.HTTP_404_NOT_FOUND)