# apps/courses/admin.py
from django.contrib import admin
from .models import Category, Course, Section, Lesson, Review, Wishlist


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'icon', 'color', 'created_at']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name', 'description']


class SectionInline(admin.TabularInline):
    model = Section
    extra = 1


class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 1
    fields = ['title', 'content_type', 'duration', 'order', 'is_preview']


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'instructor', 'category', 'price', 
        'level', 'status', 'featured', 'created_at'
    ]
    list_filter = ['status', 'level', 'featured', 'bestseller', 'category']
    search_fields = ['title', 'description', 'instructor__username']
    prepopulated_fields = {'slug': ('title',)}
    inlines = [SectionInline]
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'slug', 'subtitle', 'description', 'thumbnail')
        }),
        ('Course Details', {
            'fields': ('instructor', 'category', 'level', 'language')
        }),
        ('Pricing', {
            'fields': ('price', 'discount_price', 'is_free')
        }),
        ('Status & Features', {
            'fields': ('status', 'published_at', 'featured', 'bestseller')
        }),
        ('Content', {
            'fields': ('what_you_learn', 'requirements')
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Section)
class SectionAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'order', 'created_at']
    list_filter = ['course']
    search_fields = ['title', 'course__title']
    inlines = [LessonInline]


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    # FIX: Change 'lesson_type' to 'content_type' (the actual field name)
    list_display = ['title', 'section', 'content_type', 'duration', 'order', 'is_preview']
    list_filter = ['content_type', 'is_preview', 'is_published']  # FIX: lesson_type → content_type
    search_fields = ['title', 'section__title', 'section__course__title']
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['course', 'student', 'rating', 'created_at']
    list_filter = ['rating', 'created_at']
    search_fields = ['course__title', 'student__username', 'comment']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    # FIX: Change 'user' to 'student' and 'created_at' to 'added_at'
    list_display = ['student', 'course', 'added_at']  # FIX: user → student, created_at → added_at
    list_filter = ['added_at']  # FIX: created_at → added_at
    search_fields = ['student__username', 'course__title']  # FIX: user → student