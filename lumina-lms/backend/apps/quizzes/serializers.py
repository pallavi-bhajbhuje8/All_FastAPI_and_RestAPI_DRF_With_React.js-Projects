from rest_framework import serializers
from .models import Quiz, Question, Answer, QuizAttempt


class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ['id', 'answer_text', 'is_correct', 'order']
        extra_kwargs = {
            'is_correct': {'write_only': True}
        }


class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, read_only=True)
    
    class Meta:
        model = Question
        fields = ['id', 'question_type', 'question_text', 'explanation', 'points', 'order', 'answers']


class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    total_questions = serializers.SerializerMethodField()
    
    class Meta:
        model = Quiz
        fields = [
            'id', 'course', 'lesson', 'title', 'description', 
            'time_limit', 'passing_score', 'attempts_allowed',
            'randomize_questions', 'show_correct_answers',
            'total_questions', 'questions', 'created_at'
        ]
    
    def get_total_questions(self, obj):
        return obj.questions.count()


class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    
    class Meta:
        model = QuizAttempt
        fields = [
            'id', 'quiz', 'quiz_title', 'user', 'score', 'passed',
            'started_at', 'completed_at', 'answers'
        ]
        read_only_fields = ['user', 'score', 'passed', 'started_at', 'completed_at']