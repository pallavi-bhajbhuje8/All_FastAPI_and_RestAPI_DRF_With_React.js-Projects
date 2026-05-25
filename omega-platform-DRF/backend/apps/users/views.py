from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import User, UserSkill, LoginActivity
from .serializers import UserSerializer, UserUpdateSerializer, UserSkillSerializer, LoginActivitySerializer

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.action == 'list':
            return User.objects.filter(is_active=True)
        return super().get_queryset()

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['put', 'patch'])
    def update_profile(self, request):
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)

    @action(detail=False, methods=['get'])
    def skills(self, request):
        skills = UserSkill.objects.filter(user=request.user)
        serializer = UserSkillSerializer(skills, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def add_skill(self, request):
        serializer = UserSkillSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def login_history(self, request):
        activities = LoginActivity.objects.filter(user=request.user)[:20]
        serializer = LoginActivitySerializer(activities, many=True)
        return Response(serializer.data)