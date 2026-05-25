from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from .models import Plan, Subscription, Invoice
from .serializers import PlanSerializer, SubscriptionSerializer, InvoiceSerializer

class PlanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Plan.objects.filter(is_active=True)
    serializer_class = PlanSerializer
    permission_classes = [AllowAny]


class SubscriptionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = SubscriptionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Subscription.objects.filter(
            organization__members__user=self.request.user
        ).distinct()

    @action(detail=False, methods=['post'])
    def create_subscription(self, request):
        # Implement Stripe subscription creation logic
        return Response({'message': 'Subscription created successfully.'}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        subscription = self.get_object()
        # Implement Stripe cancellation logic
        return Response({'message': 'Subscription cancelled.'})

    @action(detail=True, methods=['get'])
    def invoices(self, request, pk=None):
        subscription = self.get_object()
        invoices = subscription.invoices.all()
        serializer = InvoiceSerializer(invoices, many=True)
        return Response(serializer.data)