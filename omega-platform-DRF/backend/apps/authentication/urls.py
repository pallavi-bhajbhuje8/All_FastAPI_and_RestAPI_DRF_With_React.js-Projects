from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, CustomTokenObtainPairView, change_password,
    reset_password_email, setup_2fa, verify_2fa, disable_2fa
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('change-password/', change_password, name='change_password'),
    path('reset-password/', reset_password_email, name='reset_password_email'),
    path('2fa/setup/', setup_2fa, name='setup_2fa'),
    path('2fa/verify/', verify_2fa, name='verify_2fa'),
    path('2fa/disable/', disable_2fa, name='disable_2fa'),
]