from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Comment, CommentReaction
from .serializers import CommentSerializer, CommentReactionSerializer

class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        task_id = self.request.query_params.get('task')
        queryset = Comment.objects.filter(
            task__board__project__members=self.request.user,
            parent__isnull=True  # Only top-level comments
        ).select_related('user', 'task').prefetch_related('reactions', 'replies')
        
        if task_id:
            queryset = queryset.filter(task_id=task_id)
        
        return queryset.distinct()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(is_edited=True)

    @action(detail=True, methods=['post'])
    def react(self, request, pk=None):
        comment = self.get_object()
        reaction_type = request.data.get('reaction_type')

        reaction, created = CommentReaction.objects.get_or_create(
            comment=comment,
            user=request.user,
            reaction_type=reaction_type
        )

        if not created:
            reaction.delete()
            return Response({'message': 'Reaction removed.'})

        serializer = CommentReactionSerializer(reaction)
        return Response(serializer.data, status=status.HTTP_201_CREATED)