from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Board, Column
from .serializers import BoardSerializer, ColumnSerializer

class BoardViewSet(viewsets.ModelViewSet):
    serializer_class = BoardSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        project_id = self.request.query_params.get('project')
        queryset = Board.objects.filter(project__members=self.request.user)
        
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        
        return queryset.distinct()

    def perform_create(self, serializer):
        board = serializer.save(created_by=self.request.user)
        
        # Create default columns
        default_columns = ['To Do', 'In Progress', 'Done']
        for idx, col_name in enumerate(default_columns):
            Column.objects.create(
                board=board,
                name=col_name,
                position=idx
            )

    @action(detail=True, methods=['post'])
    def add_column(self, request, pk=None):
        board = self.get_object()
        serializer = ColumnSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Set position as last
        max_position = board.columns.aggregate(models.Max('position'))['position__max'] or -1
        serializer.save(board=board, position=max_position + 1)
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def reorder_columns(self, request, pk=None):
        board = self.get_object()
        column_orders = request.data.get('columns', [])
        
        for item in column_orders:
            Column.objects.filter(id=item['id'], board=board).update(position=item['position'])
        
        return Response({'message': 'Columns reordered successfully.'})


class ColumnViewSet(viewsets.ModelViewSet):
    serializer_class = ColumnSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Column.objects.filter(board__project__members=self.request.user).distinct()