from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.conf import settings
import pyotp
from .serializers import (
    RegisterSerializer, CustomTokenObtainPairSerializer,
    ChangePasswordSerializer, ResetPasswordEmailSerializer,
    TwoFactorSetupSerializer, TwoFactorVerifySerializer
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Send verification email (implement in production)
        # send_verification_email(user)
        
        return Response({
            'user': RegisterSerializer(user).data,
            'message': 'User registered successfully. Please verify your email.'
        }, status=status.HTTP_201_CREATED)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    serializer = ChangePasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    user = request.user
    if not user.check_password(serializer.validated_data['old_password']):
        return Response({'old_password': 'Wrong password.'}, status=status.HTTP_400_BAD_REQUEST)
    
    user.set_password(serializer.validated_data['new_password'])
    user.save()
    
    return Response({'message': 'Password changed successfully.'})


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password_email(request):
    serializer = ResetPasswordEmailSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    # Implement password reset email logic
    # generate token, send email with reset link
    
    return Response({'message': 'Password reset email sent.'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def setup_2fa(request):
    serializer = TwoFactorSetupSerializer(request.user)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_2fa(request):
    serializer = TwoFactorVerifySerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    user = request.user
    totp = pyotp.TOTP(user.two_factor_secret)
    
    if totp.verify(serializer.validated_data['code']):
        user.two_factor_enabled = True
        user.save()
        return Response({'message': '2FA enabled successfully.'})
    
    return Response({'error': 'Invalid code.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def disable_2fa(request):
    user = request.user
    user.two_factor_enabled = False
    user.two_factor_secret = ''
    user.save()
    return Response({'message': '2FA disabled successfully.'})