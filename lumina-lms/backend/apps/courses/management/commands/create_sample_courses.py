from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.courses.models import Category, Course
from django.utils import timezone
import random

User = get_user_model()


class Command(BaseCommand):
    help = 'Creates sample courses'

    def handle(self, *args, **kwargs):
        # Get or create instructor
        instructor, created = User.objects.get_or_create(
            username='instructor',
            defaults={
                'email': 'instructor@lumina.com',
                'first_name': 'John',
                'last_name': 'Doe',
                'role': 'instructor',
            }
        )
        
        if created:
            instructor.set_password('instructor123')
            instructor.save()
            self.stdout.write(self.style.SUCCESS('✅ Created instructor user'))

        # Create categories
        categories_data = [
            {'name': 'Web Development', 'description': 'Learn web technologies', 'icon': '💻'},
            {'name': 'Data Science', 'description': 'Master data analysis', 'icon': '📊'},
            {'name': 'Design', 'description': 'UI/UX and graphic design', 'icon': '🎨'},
            {'name': 'Business', 'description': 'Business and entrepreneurship', 'icon': '💼'},
            {'name': 'Marketing', 'description': 'Digital marketing strategies', 'icon': '📢'},
        ]

        categories = {}
        for cat_data in categories_data:
            cat, _ = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults={
                    'description': cat_data['description'],
                    'icon': cat_data['icon']
                }
            )
            categories[cat_data['name']] = cat

        # Create courses
        courses_data = [
            {
                'title': 'Complete Web Development Bootcamp 2024',
                'category': 'Web Development',
                'subtitle': 'Learn HTML, CSS, JavaScript, React, Node.js and more',
                'description': 'Master web development from scratch with this comprehensive course covering frontend and backend technologies. Build real-world projects and launch your career as a web developer.',
                'price': 99.99,
                'level': 'beginner',
                'total_duration': 3600,
                'featured': True,
                'bestseller': True,
                'what_you_learn': [
                    'Build responsive websites with HTML, CSS, and JavaScript',
                    'Create modern web apps with React',
                    'Develop backend APIs with Node.js',
                    'Deploy applications to production',
                ],
                'requirements': [
                    'Basic computer skills',
                    'No prior coding experience needed',
                ],
            },
            {
                'title': 'Advanced React & Redux Masterclass',
                'category': 'Web Development',
                'subtitle': 'Build production-ready React applications',
                'description': 'Deep dive into React hooks, Context API, Redux, and advanced patterns. Learn to build scalable applications used by companies like Netflix and Airbnb.',
                'price': 79.99,
                'discount_price': 59.99,
                'level': 'advanced',
                'total_duration': 1800,
                'featured': True,
                'bestseller': False,
                'what_you_learn': [
                    'Master React Hooks and custom hooks',
                    'Implement Redux for state management',
                    'Build reusable component libraries',
                    'Optimize React performance',
                ],
                'requirements': [
                    'JavaScript fundamentals',
                    'Basic React knowledge',
                ],
            },
            {
                'title': 'Python for Data Science & Machine Learning',
                'category': 'Data Science',
                'subtitle': 'Master data analysis with Python',
                'description': 'Learn NumPy, Pandas, Matplotlib, and machine learning basics. Analyze real datasets and build predictive models.',
                'price': 89.99,
                'level': 'intermediate',
                'total_duration': 2400,
                'featured': True,
                'bestseller': True,
                'what_you_learn': [
                    'Data manipulation with Pandas',
                    'Data visualization with Matplotlib',
                    'Machine Learning fundamentals',
                    'Build ML models with Scikit-learn',
                ],
                'requirements': [
                    'Basic Python knowledge',
                    'High school mathematics',
                ],
            },
            {
                'title': 'UI/UX Design Fundamentals',
                'category': 'Design',
                'subtitle': 'Create beautiful and functional designs',
                'description': 'Learn design principles, Figma, and user research techniques. Create portfolios that land jobs at top companies.',
                'price': 69.99,
                'level': 'beginner',
                'total_duration': 1200,
                'featured': False,
                'bestseller': False,
                'what_you_learn': [
                    'Design principles and color theory',
                    'Master Figma and prototyping',
                    'Conduct user research',
                    'Build professional portfolio',
                ],
                'requirements': [
                    'No prior design experience needed',
                ],
            },
            {
                'title': 'Digital Marketing Masterclass 2024',
                'category': 'Marketing',
                'subtitle': 'Grow your business online',
                'description': 'Complete digital marketing course covering SEO, Social Media, Email Marketing, and Analytics. Get certified and grow your career.',
                'price': 59.99,
                'level': 'beginner',
                'total_duration': 1500,
                'featured': False,
                'bestseller': True,
                'what_you_learn': [
                    'SEO optimization strategies',
                    'Social media marketing',
                    'Email marketing campaigns',
                    'Google Analytics and tracking',
                ],
                'requirements': [
                    'Basic internet knowledge',
                ],
            },
            {
                'title': 'Full Stack JavaScript Development',
                'category': 'Web Development',
                'subtitle': 'MERN Stack Complete Guide',
                'description': 'Learn MongoDB, Express, React, and Node.js. Build and deploy full-stack applications from scratch.',
                'price': 109.99,
                'discount_price': 79.99,
                'level': 'intermediate',
                'total_duration': 4200,
                'featured': True,
                'bestseller': True,
                'is_free': False,
            },
            {
                'title': 'Introduction to Programming',
                'category': 'Web Development',
                'subtitle': 'Start your coding journey',
                'description': 'Free course for absolute beginners. Learn programming fundamentals and build your first projects.',
                'price': 0,
                'is_free': True,
                'level': 'beginner',
                'total_duration': 600,
                'featured': True,
                'bestseller': False,
            },
        ]

        created_count = 0
        for course_data in courses_data:
            course, created = Course.objects.get_or_create(
                title=course_data['title'],
                defaults={
                    'instructor': instructor,
                    'category': categories[course_data['category']],
                    'subtitle': course_data['subtitle'],
                    'description': course_data['description'],
                    'price': course_data['price'],
                    'discount_price': course_data.get('discount_price'),
                    'is_free': course_data.get('is_free', False),
                    'level': course_data['level'],
                    'total_duration': course_data['total_duration'],
                    'featured': course_data['featured'],
                    'bestseller': course_data.get('bestseller', False),
                    'status': 'published',
                    'published_at': timezone.now(),
                    'total_lectures': random.randint(30, 150),
                    'total_students': random.randint(500, 10000),
                    'average_rating': round(random.uniform(4.2, 4.9), 1),
                    'total_reviews': random.randint(100, 2000),
                    'what_you_learn': course_data.get('what_you_learn', []),
                    'requirements': course_data.get('requirements', []),
                }
            )
            if created:
                created_count += 1
                self.stdout.write(self.style.SUCCESS(f'✅ Created: {course.title}'))

        self.stdout.write(self.style.SUCCESS(f'\n🎉 Created {created_count} courses!'))