import django_filters
from .models import Course


class CourseFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    category = django_filters.CharFilter(field_name='category__slug')
    level = django_filters.ChoiceFilter(choices=Course.LEVEL_CHOICES)
    is_free = django_filters.BooleanFilter()
    
    class Meta:
        model = Course
        fields = ['category', 'level', 'is_free', 'language']