from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.db.models import Q
from .models import Follow
from .serializers import (
    UserSerializer, RegisterSerializer,
    CustomTokenObtainPairSerializer, ChangePasswordSerializer
)
from apps.notifications.models import Notification

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class   = RegisterSerializer
    parser_classes     = [JSONParser, MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        user    = s.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user':   UserSerializer(user, context={'request': request}).data,
            'tokens': {
                'access':  str(refresh.access_token),
                'refresh': str(refresh),
            },
        }, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    permission_classes = [AllowAny]
    serializer_class   = CustomTokenObtainPairSerializer


class LogoutView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh = request.data.get('refresh')
            if refresh:
                RefreshToken(refresh).blacklist()
        except Exception:
            pass
        return Response({'message': 'Successfully logged out.'})


class UserViewSet(viewsets.ModelViewSet):
    queryset           = User.objects.all()
    serializer_class   = UserSerializer
    permission_classes = [IsAuthenticated]
    parser_classes     = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return User.objects.all().order_by('-created_at')

    # FIX: Handle both UUID pk and 'me' string
    def get_object(self):
        pk = self.kwargs.get('pk')
        if pk == 'me':
            return self.request.user
        return super().get_object()

    @action(detail=False, methods=['GET'])
    def me(self, request):
        """GET /api/auth/users/me/"""
        serializer = UserSerializer(request.user, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['PUT', 'PATCH'], parser_classes=[MultiPartParser, FormParser, JSONParser])
    def update_profile(self, request):
        """PUT/PATCH /api/auth/users/update_profile/"""
        serializer = UserSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # Clear password fields if accidentally included
        return Response(serializer.data)

    @action(detail=False, methods=['POST'])
    def change_password(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = request.user
        if not user.check_password(serializer.validated_data['old_password']):
            return Response(
                {'old_password': 'Incorrect password.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({'message': 'Password changed successfully.'})

    @action(detail=True, methods=['POST'])
    def follow(self, request, pk=None):
        """POST /api/auth/users/{id}/follow/"""
        target = self.get_object()

        if target.id == request.user.id:
            return Response(
                {'error': 'You cannot follow yourself.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        follow, created = Follow.objects.get_or_create(
            follower=request.user,
            following=target
        )

        if created:
            # Increment counts atomically
            User.objects.filter(id=target.id).update(
                followers_count=F('followers_count') + 1
            )
            User.objects.filter(id=request.user.id).update(
                following_count=F('following_count') + 1
            )
            target.refresh_from_db()

            # Create notification
            Notification.objects.create(
                recipient         = target,
                sender            = request.user,
                notification_type = 'follow',
                message           = f'{request.user.display_name or request.user.username} started following you.'
            )

            return Response({
                'status':          'following',
                'followers_count': target.followers_count,
                'is_following':    True,
            })

        # Unfollow
        follow.delete()
        User.objects.filter(id=target.id).update(
            followers_count=F('followers_count') - 1
        )
        User.objects.filter(id=request.user.id).update(
            following_count=F('following_count') - 1
        )
        target.refresh_from_db()

        return Response({
            'status':          'unfollowed',
            'followers_count': max(0, target.followers_count),
            'is_following':    False,
        })

    @action(detail=False, methods=['GET'])
    def suggested(self, request):
        """GET /api/auth/users/suggested/"""
        following_ids = Follow.objects.filter(
            follower=request.user
        ).values_list('following_id', flat=True)

        users = User.objects.exclude(
            id__in=list(following_ids)
        ).exclude(
            id=request.user.id
        ).order_by('-followers_count')[:10]

        return Response(
            UserSerializer(users, many=True, context={'request': request}).data
        )

    @action(detail=False, methods=['GET'])
    def search(self, request):
        """GET /api/auth/users/search/?q=..."""
        query = request.query_params.get('q', '').strip()
        if len(query) < 1:
            return Response([])

        users = User.objects.filter(
            Q(username__icontains=query) |
            Q(display_name__icontains=query)
        ).exclude(id=request.user.id)[:20]

        return Response(
            UserSerializer(users, many=True, context={'request': request}).data
        )

    @action(detail=True, methods=['GET'])
    def followers(self, request, pk=None):
        user = self.get_object()
        followers = User.objects.filter(following_set__following=user)
        return Response(
            UserSerializer(followers, many=True, context={'request': request}).data
        )

    @action(detail=True, methods=['GET'])
    def following(self, request, pk=None):
        user = self.get_object()
        following = User.objects.filter(followers_set__follower=user)
        return Response(
            UserSerializer(following, many=True, context={'request': request}).data
        )


# Missing F import fix
from django.db.models import F