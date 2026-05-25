from rest_framework import serializers
from .models import BlogPost, ContactMessage
from apps.accounts.serializers import UserSerializer



class BlogPostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    author_name = serializers.CharField(source='author.get_full_name', read_only=True)
    
    class Meta:
        model = BlogPost
        fields = '__all__'

class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = '__all__'
        read_only_fields = ('created_at', 'replied')
from .models import BlogPost, ContactMessage, TeamMember, CompanyStats

class TeamMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamMember
        fields = '__all__'

class CompanyStatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyStats
        fields = '__all__'