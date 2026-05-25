from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.blog.models import BlogPost
from django.utils import timezone

User = get_user_model()


class Command(BaseCommand):
    help = 'Creates sample blog posts'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.SUCCESS('Starting blog post creation...'))
        
        # Get or create admin user
        admin, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@lumina.com',
                'first_name': 'Admin',
                'last_name': 'User',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        
        if created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write(self.style.SUCCESS('✅ Created admin user (username: admin, password: admin123)'))

        posts_data = [
            {
                'title': '10 Essential Web Development Skills for 2024',
                'category': 'Technology',
                'excerpt': 'Master these crucial web development skills to stay ahead in the rapidly evolving tech landscape.',
                'content': '<h2>The Modern Web Development Landscape</h2><p>Learn the top 10 skills every web developer needs in 2024.</p>',
                'read_time': 8,
                'tags': ['webdev', 'programming', 'career'],
                'featured': True,
            },
            {
                'title': 'The Future of AI in Education',
                'category': 'Education',
                'excerpt': 'Explore how artificial intelligence is transforming the way we learn and teach.',
                'content': '<h2>AI-Powered Learning</h2><p>Discover how AI is revolutionizing education worldwide.</p>',
                'read_time': 6,
                'tags': ['ai', 'education', 'future'],
                'featured': True,
            },
            {
                'title': 'Mastering UI/UX Design Principles',
                'category': 'Design',
                'excerpt': 'Learn the fundamental principles that make great user interfaces.',
                'content': '<h2>Design That Delights</h2><p>Master the principles of beautiful and functional design.</p>',
                'read_time': 5,
                'tags': ['design', 'ui', 'ux'],
                'featured': False,
            },
            {
                'title': 'Building a Successful Online Business',
                'category': 'Business',
                'excerpt': 'Essential strategies for launching and growing a profitable online business.',
                'content': '<h2>From Idea to Execution</h2><p>Learn how to build and scale your online business.</p>',
                'read_time': 7,
                'tags': ['business', 'entrepreneurship'],
                'featured': False,
            },
            {
                'title': 'Python for Data Science Complete Guide',
                'category': 'Technology',
                'excerpt': 'Everything you need to know about using Python for data analysis.',
                'content': '<h2>Python in Data Science</h2><p>Master Python for data science and machine learning.</p>',
                'read_time': 10,
                'tags': ['python', 'datascience'],
                'featured': True,
            },
            {
                'title': 'Effective Remote Learning Strategies',
                'category': 'Education',
                'excerpt': 'Proven techniques to maximize your learning outcomes online.',
                'content': '<h2>Thriving in Remote Education</h2><p>Learn strategies for successful online learning.</p>',
                'read_time': 5,
                'tags': ['learning', 'remote'],
                'featured': False,
            },
        ]

        created_count = 0
        for post_data in posts_data:
            post, created = BlogPost.objects.get_or_create(
                title=post_data['title'],
                defaults={
                    'author': admin,
                    'category': post_data['category'],
                    'excerpt': post_data['excerpt'],
                    'content': post_data['content'],
                    'read_time': post_data['read_time'],
                    'tags': post_data['tags'],
                    'featured': post_data['featured'],
                    'status': 'published',
                    'published_at': timezone.now(),
                    'views': 0,
                }
            )
            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(f'✅ Created: {post.title}'))

        self.stdout.write(self.style.SUCCESS(f'\n🎉 Successfully created {created_count} blog posts!'))