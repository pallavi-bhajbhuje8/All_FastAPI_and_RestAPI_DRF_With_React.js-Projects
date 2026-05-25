from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Enrollment
from rest_framework import serializers

class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ['id', 'user', 'course', 'status', 'progress', 'enrolled_at', 'completed_at']
        read_only_fields = ['id', 'enrolled_at']

class EnrollmentViewSet(viewsets.ModelViewSet):
    queryset = Enrollment.objects.all()
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(user=self.request.user)