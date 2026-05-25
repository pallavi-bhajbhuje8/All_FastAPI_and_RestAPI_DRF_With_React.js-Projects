from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.blog.models import BlogPost
from django.utils import timezone

User = get_user_model()


class Command(BaseCommand):
    help = 'Creates sample blog posts'

    def handle(self, *args, **kwargs):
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

        posts_data = [
            {
                'title': '10 Essential Web Development Skills for 2024',
                'category': 'Technology',
                'excerpt': 'Master these crucial web development skills to stay ahead in the rapidly evolving tech landscape.',
                'content': '''
                <h2>The Modern Web Development Landscape</h2>
                <p>As we navigate through 2024, the web development field continues to evolve at a rapid pace. Whether you're a beginner or an experienced developer, staying updated with the latest skills is crucial for career growth.</p>
                
                <h3>1. React and Modern JavaScript</h3>
                <p>React remains the most popular frontend framework. Understanding hooks, context API, and modern ES6+ features is essential.</p>
                
                <h3>2. TypeScript</h3>
                <p>TypeScript has become the standard for large-scale applications, providing type safety and better developer experience.</p>
                
                <h3>3. Backend Development</h3>
                <p>Node.js, Python Django, and serverless architectures are dominating the backend landscape.</p>
                
                <h3>4. Database Management</h3>
                <p>Both SQL (PostgreSQL) and NoSQL (MongoDB) databases are essential skills.</p>
                
                <h3>5. API Design</h3>
                <p>RESTful APIs and GraphQL are must-know technologies for modern applications.</p>
                ''',
                'read_time': 8,
                'tags': ['webdev', 'programming', 'career'],
                'featured': True,
            },
            {
                'title': 'The Future of AI in Education',
                'category': 'Education',
                'excerpt': 'Explore how artificial intelligence is transforming the way we learn and teach in the digital age.',
                'content': '''
                <h2>AI-Powered Learning</h2>
                <p>Artificial Intelligence is revolutionizing education, making personalized learning accessible to everyone.</p>
                
                <h3>Personalized Learning Paths</h3>
                <p>AI algorithms can analyze student performance and create customized learning experiences.</p>
                
                <h3>Intelligent Tutoring Systems</h3>
                <p>24/7 AI tutors provide instant feedback and support to learners worldwide.</p>
                
                <h3>Automated Grading</h3>
                <p>Teachers can focus on teaching while AI handles routine grading tasks.</p>
                ''',
                'read_time': 6,
                'tags': ['ai', 'education', 'future'],
                'featured': True,
            },
            {
                'title': 'Mastering UI/UX Design Principles',
                'category': 'Design',
                'excerpt': 'Learn the fundamental principles that make great user interfaces and exceptional user experiences.',
                'content': '''
                <h2>Design That Delights Users</h2>
                <p>Great design is invisible. It guides users effortlessly through your application.</p>
                
                <h3>Principle 1: Simplicity</h3>
                <p>Less is more. Remove unnecessary elements and focus on core functionality.</p>
                
                <h3>Principle 2: Consistency</h3>
                <p>Maintain consistent patterns throughout your application for better usability.</p>
                
                <h3>Principle 3: Feedback</h3>
                <p>Always provide clear feedback for user actions.</p>
                ''',
                'read_time': 5,
                'tags': ['design', 'ui', 'ux'],
                'featured': False,
            },
            {
                'title': 'Building a Successful Online Business',
                'category': 'Business',
                'excerpt': 'Essential strategies and insights for launching and growing a profitable online business.',
                'content': '''
                <h2>From Idea to Execution</h2>
                <p>Starting an online business requires careful planning and execution.</p>
                
                <h3>Find Your Niche</h3>
                <p>Identify a specific market segment with unmet needs.</p>
                
                <h3>Validate Your Idea</h3>
                <p>Test your concept before investing significant resources.</p>
                
                <h3>Build Your MVP</h3>
                <p>Start with a minimum viable product and iterate based on feedback.</p>
                ''',
                'read_time': 7,
                'tags': ['business', 'entrepreneurship', 'startup'],
                'featured': False,
            },
            {
                'title': 'Python for Data Science: A Complete Guide',
                'category': 'Technology',
                'excerpt': 'Everything you need to know about using Python for data analysis and machine learning.',
                'content': '''
                <h2>Python in Data Science</h2>
                <p>Python has become the go-to language for data science and machine learning.</p>
                
                <h3>Essential Libraries</h3>
                <p>NumPy, Pandas, Matplotlib, and Scikit-learn form the foundation of data science in Python.</p>
                
                <h3>Data Visualization</h3>
                <p>Creating compelling visualizations to communicate insights effectively.</p>
                
                <h3>Machine Learning Basics</h3>
                <p>Understanding fundamental ML algorithms and when to use them.</p>
                ''',
                'read_time': 10,
                'tags': ['python', 'datascience', 'ml'],
                'featured': True,
            },
            {
                'title': 'Effective Remote Learning Strategies',
                'category': 'Education',
                'excerpt': 'Proven techniques to maximize your learning outcomes in an online environment.',
                'content': '''
                <h2>Thriving in Remote Education</h2>
                <p>Remote learning requires different strategies than traditional classroom education.</p>
                
                <h3>Create a Dedicated Space</h3>
                <p>Set up a distraction-free environment for focused learning.</p>
                
                <h3>Time Management</h3>
                <p>Use techniques like Pomodoro to maintain productivity.</p>
                
                <h3>Active Participation</h3>
                <p>Engage with instructors and peers through discussions and projects.</p>
                ''',
                'read_time': 5,
                'tags': ['learning', 'remote', 'productivity'],
                'featured': False,
            },
        ]

        # Create posts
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