from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Q, F
from django.contrib.auth import get_user_model

from .models import Post, Like, Comment, Bookmark
from .serializers import PostSerializer, CommentSerializer
from apps.notifications.models import Notification
from apps.users.models import Follow

User = get_user_model()


class PostViewSet(viewsets.ModelViewSet):
    serializer_class   = PostSerializer
    permission_classes = [IsAuthenticated]
    parser_classes     = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        feed = self.request.query_params.get('feed', 'all')

        if feed == 'following':
            ids = Follow.objects.filter(
                follower=self.request.user
            ).values_list('following_id', flat=True)
            qs = Post.objects.filter(
                Q(author_id__in=ids) | Q(author=self.request.user)
            )
        elif feed == 'trending':
            qs = Post.objects.order_by('-likes_count', '-views_count')
        else:
            qs = Post.objects.all()

        return qs.select_related('author').order_by('-created_at')

    def perform_create(self, serializer):
        post = serializer.save(author=self.request.user)
        User.objects.filter(id=self.request.user.id).update(
            posts_count=F('posts_count') + 1
        )
        return post

    def perform_destroy(self, instance):
        if instance.author != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only delete your own posts.')
        User.objects.filter(id=self.request.user.id).update(
            posts_count=F('posts_count') - 1
        )
        instance.delete()

    @action(detail=True, methods=['POST'])
    def like(self, request, pk=None):
        post = self.get_object()
        like, created = Like.objects.get_or_create(user=request.user, post=post)

        if created:
            Post.objects.filter(id=post.id).update(likes_count=F('likes_count') + 1)
            post.refresh_from_db()

            if post.author != request.user:
                Notification.objects.get_or_create(
                    recipient         = post.author,
                    sender            = request.user,
                    notification_type = 'like',
                    post              = post,
                    defaults={'message': f'{request.user.display_name or request.user.username} liked your post.'}
                )

            return Response({'status': 'liked', 'likes_count': post.likes_count, 'is_liked': True})

        like.delete()
        Post.objects.filter(id=post.id).update(likes_count=F('likes_count') - 1)
        post.refresh_from_db()
        return Response({'status': 'unliked', 'likes_count': max(0, post.likes_count), 'is_liked': False})

    @action(detail=True, methods=['POST'])
    def bookmark(self, request, pk=None):
        post = self.get_object()
        bm, created = Bookmark.objects.get_or_create(user=request.user, post=post)
        if not created:
            bm.delete()
            return Response({'status': 'unbookmarked', 'is_bookmarked': False})
        return Response({'status': 'bookmarked', 'is_bookmarked': True})

    @action(detail=True, methods=['GET', 'POST'])
    def comments(self, request, pk=None):
        post = self.get_object()

        if request.method == 'POST':
            serializer = CommentSerializer(data=request.data, context={'request': request})
            serializer.is_valid(raise_exception=True)
            comment = serializer.save(author=request.user, post=post)
            Post.objects.filter(id=post.id).update(comments_count=F('comments_count') + 1)

            if post.author != request.user:
                Notification.objects.create(
                    recipient         = post.author,
                    sender            = request.user,
                    notification_type = 'comment',
                    post              = post,
                    message           = f'{request.user.display_name or request.user.username} commented on your post.'
                )

            return Response(
                CommentSerializer(comment, context={'request': request}).data,
                status=status.HTTP_201_CREATED
            )

        comments = post.post_comments.select_related('author').order_by('created_at')
        return Response(CommentSerializer(comments, many=True, context={'request': request}).data)

    @action(detail=False, methods=['GET'])
    def bookmarked(self, request):
        bms   = Bookmark.objects.filter(user=request.user).select_related('post')
        posts = [bm.post for bm in bms]
        return Response(PostSerializer(posts, many=True, context={'request': request}).data)

    @action(detail=False, methods=['GET'])
    def search(self, request):
        q = request.query_params.get('q', '').strip()
        if not q:
            return Response([])
        posts = Post.objects.filter(
            Q(content__icontains=q) | Q(hashtags__contains=[q])
        ).select_related('author')[:30]
        return Response(PostSerializer(posts, many=True, context={'request': request}).data)

    @action(detail=False, methods=['GET'])
    def trending_hashtags(self, request):
        counts = {}
        for p in Post.objects.exclude(hashtags=[]).values_list('hashtags', flat=True):
            for tag in (p or []):
                counts[tag] = counts.get(tag, 0) + 1
        top = sorted(counts.items(), key=lambda x: x[1], reverse=True)[:15]
        return Response([{'tag': t, 'count': c} for t, c in top])

    @action(detail=True, methods=['POST'])
    def view(self, request, pk=None):
        Post.objects.filter(id=pk).update(views_count=F('views_count') + 1)
        return Response({'status': 'ok'})