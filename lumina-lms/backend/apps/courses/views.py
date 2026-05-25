from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q
from .models import Category, Course, Section, Lesson, Review, Wishlist
from .serializers import (
    CategorySerializer, CourseListSerializer, CourseDetailSerializer,
    SectionSerializer, LessonSerializer, ReviewSerializer, WishlistSerializer
)
from .filters import CourseFilter


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = (permissions.AllowAny,)
    lookup_field = 'slug'


class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.filter(status='published')
    permission_classes = (permissions.AllowAny,)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = CourseFilter
    search_fields = ['title', 'description', 'instructor__first_name', 'instructor__last_name']
    ordering_fields = ['created_at', 'price', 'total_students', 'average_rating']
    lookup_field = 'slug'
    
    def get_serializer_class(self):
        if self.action == 'list':
            return CourseListSerializer
        return CourseDetailSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Instructors can see their own courses regardless of status
        if self.request.user.is_authenticated and self.request.user.is_instructor():
            queryset = Course.objects.filter(instructor=self.request.user)
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def featured(self, request):
        courses = self.queryset.filter(featured=True)[:6]
        serializer = CourseListSerializer(courses, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def bestsellers(self, request):
        courses = self.queryset.filter(bestseller=True)[:6]
        serializer = CourseListSerializer(courses, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def add_to_wishlist(self, request, slug=None):
        course = self.get_object()
        wishlist, created = Wishlist.objects.get_or_create(user=request.user, course=course)
        
        if created:
            return Response({'message': 'Added to wishlist'}, status=status.HTTP_201_CREATED)
        return Response({'message': 'Already in wishlist'}, status=status.HTTP_200_OK)
    
    @action(detail=True, methods=['delete'], permission_classes=[permissions.IsAuthenticated])
    def remove_from_wishlist(self, request, slug=None):
        course = self.get_object()
        Wishlist.objects.filter(user=request.user, course=course).delete()
        return Response({'message': 'Removed from wishlist'}, status=status.HTTP_204_NO_CONTENT)


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = (permissions.IsAuthenticatedOrReadOnly,)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class WishlistViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)