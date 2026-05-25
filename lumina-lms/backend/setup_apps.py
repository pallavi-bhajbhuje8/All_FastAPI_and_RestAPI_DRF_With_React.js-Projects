# setup_apps.py
import os

apps_structure = {
    'quizzes': {
        'urls.py': '''from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import QuizViewSet, QuizAttemptViewSet

router = DefaultRouter()
router.register(r'', QuizViewSet, basename='quiz')
router.register(r'attempts', QuizAttemptViewSet, basename='quiz-attempt')

urlpatterns = [
    path('', include(router.urls)),
]
'''
    },
    'discussions': {
        'urls.py': '''from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DiscussionViewSet, DiscussionReplyViewSet

router = DefaultRouter()
router.register(r'', DiscussionViewSet, basename='discussion')
router.register(r'replies', DiscussionReplyViewSet, basename='discussion-reply')

urlpatterns = [
    path('', include(router.urls)),
]
'''
    },
    'notifications': {
        'urls.py': '''from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NotificationViewSet

router = DefaultRouter()
router.register(r'', NotificationViewSet, basename='notification')

urlpatterns = [
    path('', include(router.urls)),
]
'''
    },
    'payments': {
        'urls.py': '''from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import OrderViewSet, CouponViewSet

router = DefaultRouter()
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'coupons', CouponViewSet, basename='coupon')

urlpatterns = [
    path('', include(router.urls)),
]
'''
    },
    'analytics': {
        'urls.py': '''from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AnalyticsViewSet

router = DefaultRouter()
router.register(r'', AnalyticsViewSet, basename='analytics')

urlpatterns = [
    path('', include(router.urls)),
]
'''
    }
}

def create_files():
    for app_name, files in apps_structure.items():
        app_path = os.path.join('apps', app_name)
        
        # Create app directory if it doesn't exist
        os.makedirs(app_path, exist_ok=True)
        
        # Create __init__.py
        init_file = os.path.join(app_path, '__init__.py')
        if not os.path.exists(init_file):
            open(init_file, 'w').close()
            print(f"✅ Created {init_file}")
        
        # Create each file
        for filename, content in files.items():
            filepath = os.path.join(app_path, filename)
            with open(filepath, 'w') as f:
                f.write(content)
            print(f"✅ Created {filepath}")

if __name__ == '__main__':
    create_files()
    print("\n🎉 All files created successfully!")
    print("Now run: python manage.py makemigrations")