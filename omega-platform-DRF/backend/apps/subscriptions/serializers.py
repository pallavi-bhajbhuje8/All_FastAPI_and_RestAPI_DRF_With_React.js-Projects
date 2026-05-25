from rest_framework import serializers
from .models import Plan, Subscription, Invoice

class PlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plan
        fields = [
            'id', 'name', 'plan_type', 'description', 'price_monthly', 'price_yearly',
            'max_members', 'max_projects', 'max_storage_gb', 'features', 'is_active'
        ]
        read_only_fields = ['id']


class SubscriptionSerializer(serializers.ModelSerializer):
    plan = PlanSerializer(read_only=True)

    class Meta:
        model = Subscription
        fields = [
            'id', 'organization', 'plan', 'status', 'billing_cycle',
            'trial_ends_at', 'current_period_start', 'current_period_end',
            'cancelled_at', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = [
            'id', 'subscription', 'invoice_number', 'amount', 'currency',
            'status', 'invoice_pdf', 'period_start', 'period_end',
            'paid_at', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']