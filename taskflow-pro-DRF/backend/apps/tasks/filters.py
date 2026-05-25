import django_filters
from .models import Task


class TaskFilter(django_filters.FilterSet):
    """Advanced task filtering"""
    
    title = django_filters.CharFilter(lookup_expr='icontains')
    status = django_filters.MultipleChoiceFilter(choices=Task.STATUS_CHOICES)
    priority = django_filters.MultipleChoiceFilter(choices=Task.PRIORITY_CHOICES)
    category = django_filters.NumberFilter()
    due_date_from = django_filters.DateFilter(field_name='due_date', lookup_expr='gte')
    due_date_to = django_filters.DateFilter(field_name='due_date', lookup_expr='lte')
    is_overdue = django_filters.BooleanFilter(method='filter_overdue')
    
    class Meta:
        model = Task
        fields = ['title', 'status', 'priority', 'category']
    
    def filter_overdue(self, queryset, name, value):
        from django.utils import timezone
        today = timezone.now().date()
        if value:
            return queryset.filter(
                due_date__lt=today,
                status__in=['pending', 'in_progress']
            )
        return queryset