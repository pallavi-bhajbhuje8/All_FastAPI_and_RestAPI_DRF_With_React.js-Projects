# apps/courses/serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Category, 
    Course, 
    Section, 
    Lesson, 
    Review, 
    Wishlist
)

User = get_user_model()


# User Serializer
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']


# Category Serializers
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'icon', 'color', 'created_at']
        read_only_fields = ['slug', 'created_at']


# Lesson Serializers
class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = [
            'id', 'title', 'slug', 'description', 'content_type',
            'video_url', 'article_content', 'duration', 'order',
            'is_preview', 'is_published', 'resources', 'created_at'
        ]
        read_only_fields = ['slug', 'created_at']


class LessonListSerializer(serializers.ModelSerializer):
    """Simplified lesson serializer for lists"""
    class Meta:
        model = Lesson
        fields = ['id', 'title', 'content_type', 'duration', 'order', 'is_preview']


# Section Serializers
class SectionSerializer(serializers.ModelSerializer):
    lessons = LessonSerializer(many=True, read_only=True)
    lessons_count = serializers.SerializerMethodField()
    total_duration = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = [
            'id', 'title', 'description', 'order', 
            'lessons', 'lessons_count', 'total_duration', 
            'created_at'
        ]
        read_only_fields = ['created_at']

    def get_lessons_count(self, obj):
        return obj.lessons.count()

    def get_total_duration(self, obj):
        return sum(lesson.duration for lesson in obj.lessons.all())


class SectionListSerializer(serializers.ModelSerializer):
    """Simplified section serializer"""
    lessons_count = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = ['id', 'title', 'order', 'lessons_count']

    def get_lessons_count(self, obj):
        return obj.lessons.count()


# Review Serializers
class ReviewSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            'id', 'course', 'student', 'student_name', 'rating', 
            'title', 'comment', 'helpful_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['student', 'helpful_count', 'created_at', 'updated_at']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.username


class ReviewListSerializer(serializers.ModelSerializer):
    """Simplified review serializer for lists"""
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'student_name', 'rating', 'title', 'comment', 'created_at']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.username


# Course Serializers
class CourseListSerializer(serializers.ModelSerializer):
    """Simplified course serializer for list views"""
    instructor_name = serializers.CharField(source='instructor.get_full_name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    is_enrolled = serializers.SerializerMethodField()
    is_wishlisted = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'slug', 'subtitle', 'thumbnail',
            'instructor_name', 'category_name', 'price', 'discount_price',
            'is_free', 'level', 'total_duration', 'total_lectures',
            'total_students', 'average_rating', 'total_reviews',
            'featured', 'bestseller', 'is_enrolled', 'is_wishlisted'
        ]

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user).exists()
        return False

    def get_is_wishlisted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.wishlisted_by.filter(student=request.user).exists()
        return False


class CourseDetailSerializer(serializers.ModelSerializer):
    """Detailed course serializer for detail views"""
    instructor = UserSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    sections = SectionSerializer(many=True, read_only=True)
    reviews = ReviewListSerializer(many=True, read_only=True)
    is_enrolled = serializers.SerializerMethodField()
    is_wishlisted = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'slug', 'subtitle', 'description', 'thumbnail',
            'instructor', 'category', 'price', 'discount_price', 'is_free',
            'level', 'language', 'total_duration', 'total_lectures',
            'total_students', 'average_rating', 'total_reviews',
            'featured', 'bestseller', 'status', 'published_at',
            'what_you_learn', 'requirements', 'sections', 'reviews',
            'is_enrolled', 'is_wishlisted', 'created_at', 'updated_at'
        ]
        read_only_fields = ['slug', 'created_at', 'updated_at']

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user).exists()
        return False

    def get_is_wishlisted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.wishlisted_by.filter(student=request.user).exists()
        return False


class CourseSerializer(serializers.ModelSerializer):
    """Standard course serializer for create/update"""
    class Meta:
        model = Course
        fields = [
            'id', 'title', 'slug', 'subtitle', 'description', 'thumbnail',
            'instructor', 'category', 'price', 'discount_price', 'is_free',
            'level', 'language', 'total_duration', 'total_lectures',
            'featured', 'bestseller', 'status', 'what_you_learn', 
            'requirements', 'created_at', 'updated_at'
        ]
        read_only_fields = ['slug', 'created_at', 'updated_at']


# Enrollment Serializers


# Wishlist Serializers
class WishlistSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    
    class Meta:
        model = Wishlist
        fields = ['id', 'course', 'added_at']
        read_only_fields = ['added_at']


class WishlistCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wishlist
        fields = ['course']