from rest_framework import serializers
from .models import Order, OrderItem, Coupon
from apps.courses.serializers import CourseListSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    
    class Meta:
        model = OrderItem
        fields = ['id', 'course', 'price', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'user', 'total_amount', 'discount_amount',
            'final_amount', 'status', 'payment_method', 'transaction_id',
            'items', 'created_at', 'completed_at'
        ]
        read_only_fields = ['order_number', 'user', 'created_at']


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = [
            'id', 'code', 'discount_type', 'discount_value',
            'min_purchase_amount', 'valid_from', 'valid_until'
        ]