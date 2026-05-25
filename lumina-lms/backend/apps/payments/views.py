from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Order, OrderItem, Coupon
from .serializers import OrderSerializer, CouponSerializer
from apps.courses.models import Course
from apps.enrollments.models import Enrollment
from core.utils import generate_order_number


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        course_ids = request.data.get('course_ids', [])
        coupon_code = request.data.get('coupon_code', None)
        
        if not course_ids:
            return Response(
                {'error': 'No courses selected'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        courses = Course.objects.filter(id__in=course_ids)
        total_amount = sum(course.current_price for course in courses)
        discount_amount = 0
        
        # Apply coupon if provided
        if coupon_code:
            try:
                coupon = Coupon.objects.get(
                    code=coupon_code,
                    active=True,
                    valid_from__lte=timezone.now(),
                    valid_until__gte=timezone.now()
                )
                
                if coupon.max_uses > 0 and coupon.times_used >= coupon.max_uses:
                    return Response(
                        {'error': 'Coupon usage limit reached'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                if total_amount < coupon.min_purchase_amount:
                    return Response(
                        {'error': f'Minimum purchase amount is ${coupon.min_purchase_amount}'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                if coupon.discount_type == 'percentage':
                    discount_amount = (total_amount * coupon.discount_value) / 100
                else:
                    discount_amount = coupon.discount_value
                
                coupon.times_used += 1
                coupon.save()
                
            except Coupon.DoesNotExist:
                return Response(
                    {'error': 'Invalid coupon code'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        final_amount = total_amount - discount_amount
        
        # Create order
        order = Order.objects.create(
            user=request.user,
            order_number=generate_order_number(),
            total_amount=total_amount,
            discount_amount=discount_amount,
            final_amount=final_amount,
            status='pending'
        )
        
        # Create order items
        for course in courses:
            OrderItem.objects.create(
                order=order,
                course=course,
                price=course.current_price
            )
        
        # TODO: Process payment with Stripe/Razorpay
        # For now, mark as completed and enroll user
        order.status = 'completed'
        order.completed_at = timezone.now()
        order.save()
        
        # Enroll user in courses
        for course in courses:
            Enrollment.objects.get_or_create(
                user=request.user,
                course=course
            )
            course.total_students += 1
            course.save()
        
        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class CouponViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Coupon.objects.filter(active=True)
    serializer_class = CouponSerializer
    permission_classes = (permissions.AllowAny,)
    
    @action(detail=False, methods=['post'])
    def validate(self, request):
        code = request.data.get('code')
        
        try:
            coupon = Coupon.objects.get(
                code=code,
                active=True,
                valid_from__lte=timezone.now(),
                valid_until__gte=timezone.now()
            )
            
            if coupon.max_uses > 0 and coupon.times_used >= coupon.max_uses:
                return Response(
                    {'valid': False, 'error': 'Coupon usage limit reached'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            serializer = self.get_serializer(coupon)
            return Response({'valid': True, 'coupon': serializer.data})
            
        except Coupon.DoesNotExist:
            return Response(
                {'valid': False, 'error': 'Invalid coupon code'},
                status=status.HTTP_404_NOT_FOUND
            )