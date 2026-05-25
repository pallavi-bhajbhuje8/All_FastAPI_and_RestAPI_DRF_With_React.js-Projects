# ===========================
# CREATE COURSES WITH IMAGES
# ===========================

print("\n🎓 Creating courses...")

courses_data = [
    {
        'title': 'Complete Web Development Bootcamp 2024',
        'category': 'Web Development',
        'subtitle': 'Learn HTML, CSS, JavaScript, React, Node.js and more',
        'description': '''Master web development from scratch with this comprehensive course. 
        Build real-world projects, learn best practices, and become a full-stack developer. 
        Perfect for beginners and intermediate developers looking to level up their skills.''',
        'thumbnail': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=600&fit=crop',
        'price': 99.99,
        'level': 'beginner',
        'total_duration': 3600,
        'featured': True,
        'bestseller': True,
        'what_you_learn': [
            'Build responsive websites with HTML5 and CSS3',
            'Master JavaScript ES6+ and modern frameworks',
            'Create full-stack applications with React and Node.js',
            'Deploy applications to production servers',
            'Work with databases and APIs',
        ],
        'requirements': [
            'A computer with internet connection',
            'No prior coding experience needed',
            'Willingness to learn and practice',
        ],
    },
    {
        'title': 'Advanced React & Redux Masterclass',
        'category': 'Web Development',
        'subtitle': 'Build production-ready React applications',
        'description': '''Deep dive into React hooks, Context API, Redux, and advanced patterns. 
        Learn to build scalable applications used by companies like Netflix and Airbnb.''',
        'thumbnail': 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=600&fit=crop',
        'price': 79.99,
        'discount_price': 59.99,
        'level': 'advanced',
        'total_duration': 1800,
        'featured': True,
        'what_you_learn': [
            'Master React Hooks and custom hooks',
            'Implement Redux for state management',
            'Build reusable component libraries',
            'Optimize React performance',
            'Testing with Jest and React Testing Library',
        ],
        'requirements': [
            'Solid JavaScript fundamentals',
            'Basic React knowledge',
            'Understanding of HTML/CSS',
        ],
    },
    {
        'title': 'Python for Data Science & Machine Learning',
        'category': 'Data Science',
        'subtitle': 'Master data analysis with Python',
        'description': '''Learn NumPy, Pandas, Matplotlib, and machine learning basics. 
        Analyze real datasets and build predictive models used in industry.''',
        'thumbnail': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop',
        'price': 89.99,
        'level': 'intermediate',
        'total_duration': 2400,
        'featured': True,
        'bestseller': True,
        'what_you_learn': [
            'Data manipulation with Pandas',
            'Data visualization with Matplotlib and Seaborn',
            'Machine Learning fundamentals',
            'Build ML models with Scikit-learn',
            'Work with real-world datasets',
        ],
    },
    {
        'title': 'UI/UX Design Fundamentals',
        'category': 'Design',
        'subtitle': 'Create beautiful and functional designs',
        'description': '''Learn design principles, Figma, and user research techniques. 
        Create portfolios that land jobs at top companies.''',
        'thumbnail': 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=600&fit=crop',
        'price': 69.99,
        'level': 'beginner',
        'total_duration': 1200,
        'what_you_learn': [
            'Design principles and color theory',
            'Master Figma and prototyping',
            'Conduct user research',
            'Build professional portfolio',
            'Design systems and components',
        ],
    },
    {
        'title': 'Digital Marketing Masterclass 2024',
        'category': 'Marketing',
        'subtitle': 'Grow your business online',
        'description': '''Complete digital marketing course covering SEO, Social Media, 
        Email Marketing, and Analytics. Get certified and grow your career.''',
        'thumbnail': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
        'price': 59.99,
        'level': 'beginner',
        'total_duration': 1500,
        'bestseller': True,
        'what_you_learn': [
            'SEO optimization strategies',
            'Social media marketing tactics',
            'Email marketing campaigns',
            'Google Analytics and tracking',
            'Content marketing fundamentals',
        ],
    },
    {
        'title': 'Full Stack JavaScript Development',
        'category': 'Web Development',
        'subtitle': 'MERN Stack Complete Guide',
        'description': '''Learn MongoDB, Express, React, and Node.js. 
        Build and deploy full-stack applications from scratch.''',
        'thumbnail': 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop',
        'price': 109.99,
        'discount_price': 79.99,
        'level': 'intermediate',
        'total_duration': 4200,
        'featured': True,
        'bestseller': True,
        'what_you_learn': [
            'MongoDB database design',
            'RESTful API development with Express',
            'React frontend development',
            'Authentication and authorization',
            'Deployment to cloud platforms',
        ],
    },
    {
        'title': 'Introduction to Programming - FREE',
        'category': 'Web Development',
        'subtitle': 'Start your coding journey',
        'description': '''Free course for absolute beginners. Learn programming fundamentals 
        and build your first projects. Perfect starting point for aspiring developers.''',
        'thumbnail': 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=600&fit=crop',
        'price': 0,
        'is_free': True,
        'level': 'beginner',
        'total_duration': 600,
        'featured': True,
        'what_you_learn': [
            'Programming basics and logic',
            'Variables, functions, and loops',
            'Problem-solving skills',
            'Your first coding projects',
        ],
    },
    {
        'title': 'Docker & Kubernetes for Developers',
        'category': 'Web Development',
        'subtitle': 'Master containerization and orchestration',
        'description': '''Learn Docker and Kubernetes from basics to advanced deployment strategies.''',
        'thumbnail': 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=800&h=600&fit=crop',
        'price': 94.99,
        'level': 'intermediate',
        'total_duration': 2100,
    },
    {
        'title': 'Graphic Design Masterclass',
        'category': 'Design',
        'subtitle': 'Adobe Creative Suite mastery',
        'description': '''Master Photoshop, Illustrator, and InDesign. Create stunning visual designs.''',
        'thumbnail': 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800&h=600&fit=crop',
        'price': 74.99,
        'level': 'beginner',
        'total_duration': 1800,
    },
    {
        'title': 'Business Analytics with Excel',
        'category': 'Business',
        'subtitle': 'Data-driven decision making',
        'description': '''Master Excel for business analytics, dashboards, and reporting.''',
        'thumbnail': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop',
        'price': 49.99,
        'level': 'beginner',
        'total_duration': 900,
        'bestseller': True,
    },
    {
        'title': 'Advanced SQL & Database Design',
        'category': 'Data Science',
        'subtitle': 'Master databases from scratch',
        'description': '''Learn SQL, PostgreSQL, MongoDB, and database optimization techniques.''',
        'thumbnail': 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&h=600&fit=crop',
        'price': 64.99,
        'level': 'intermediate',
        'total_duration': 1500,
    },
]

course_count = 0
for course_data in courses_data:
    course, created = Course.objects.get_or_create(
        title=course_data['title'],
        defaults={
            'instructor': instructor,
            'category': categories[course_data['category']],
            'subtitle': course_data['subtitle'],
            'description': course_data['description'],
            'thumbnail': course_data.get('thumbnail', ''),  # Add thumbnail
            'price': course_data['price'],
            'discount_price': course_data.get('discount_price'),
            'is_free': course_data.get('is_free', False),
            'level': course_data['level'],
            'total_duration': course_data['total_duration'],
            'featured': course_data.get('featured', False),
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
        course_count += 1
        print(f'  ✅ {course.title}')

print(f'\n🎓 Created {course_count} courses!')