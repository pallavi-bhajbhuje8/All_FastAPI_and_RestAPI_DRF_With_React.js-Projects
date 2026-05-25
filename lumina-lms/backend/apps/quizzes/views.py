from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Quiz, Question, Answer, QuizAttempt
from .serializers import QuizSerializer, QuizAttemptSerializer


class QuizViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Quiz.objects.all()
    serializer_class = QuizSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        queryset = Quiz.objects.all()
        course_id = self.request.query_params.get('course_id', None)
        if course_id:
            queryset = queryset.filter(course_id=course_id)
        return queryset


class QuizAttemptViewSet(viewsets.ModelViewSet):
    serializer_class = QuizAttemptSerializer
    permission_classes = (permissions.IsAuthenticated,)
    
    def get_queryset(self):
        return QuizAttempt.objects.filter(user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        quiz_id = request.data.get('quiz_id')
        quiz = get_object_or_404(Quiz, id=quiz_id)
        
        # Check attempts limit
        attempts_count = QuizAttempt.objects.filter(
            user=request.user, 
            quiz=quiz
        ).count()
        
        if quiz.attempts_allowed > 0 and attempts_count >= quiz.attempts_allowed:
            return Response(
                {'error': 'Maximum attempts reached'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        attempt = QuizAttempt.objects.create(
            user=request.user,
            quiz=quiz
        )
        
        serializer = self.get_serializer(attempt)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        attempt = self.get_object()
        
        if attempt.completed_at:
            return Response(
                {'error': 'Quiz already submitted'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        answers = request.data.get('answers', {})
        attempt.answers = answers
        
        # Calculate score
        total_points = 0
        earned_points = 0
        
        for question in attempt.quiz.questions.all():
            total_points += question.points
            user_answer = answers.get(str(question.id))
            
            if question.question_type in ['multiple_choice', 'true_false']:
                correct_answer = question.answers.filter(is_correct=True).first()
                if correct_answer and str(correct_answer.id) == str(user_answer):
                    earned_points += question.points
        
        if total_points > 0:
            attempt.score = (earned_points / total_points) * 100
        
        attempt.passed = attempt.score >= attempt.quiz.passing_score
        attempt.completed_at = timezone.now()
        attempt.save()
        
        serializer = self.get_serializer(attempt)
        return Response(serializer.data)