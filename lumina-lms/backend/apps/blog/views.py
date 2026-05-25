# apps/blog/views.py
from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.authentication import SessionAuthentication  # Optional

from .models import BlogPost, ContactMessage, TeamMember, CompanyStats
from .serializers import (
    BlogPostSerializer,
    ContactMessageSerializer,
    TeamMemberSerializer,
    CompanyStatsSerializer,
)


class BlogPostViewSet(viewsets.ModelViewSet):
    queryset = BlogPost.objects.all()
    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]  # ✅ Public access
    authentication_classes = []  # ✅ No authentication required
    
    def get_queryset(self):
        queryset = BlogPost.objects.all()
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category__name__iexact=category)
        return queryset


@api_view(['GET'])
@permission_classes([AllowAny])
def team_members(request):
    """Public endpoint for team members"""
    members = TeamMember.objects.filter(is_active=True)
    serializer = TeamMemberSerializer(members, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def company_stats(request):
    """Public endpoint for company statistics"""
    stats = CompanyStats.get_stats()
    serializer = CompanyStatsSerializer(stats)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def contact_message(request):
    """Public endpoint for contact form"""
    serializer = ContactMessageSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({
            'success': True,
            'message': 'Thank you for contacting us!',
            'data': serializer.data
        }, status=status.HTTP_201_CREATED)
    return Response({
        'success': False,
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)