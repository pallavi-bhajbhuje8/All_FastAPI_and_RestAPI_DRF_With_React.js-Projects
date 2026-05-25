import random
import string
from django.utils.text import slugify


def generate_unique_slug(model_class, title, slug_field='slug'):
    """
    Generate a unique slug for a model
    """
    base_slug = slugify(title)
    unique_slug = base_slug
    counter = 1
    
    while model_class.objects.filter(**{slug_field: unique_slug}).exists():
        unique_slug = f'{base_slug}-{counter}'
        counter += 1
    
    return unique_slug


def generate_random_code(length=8):
    """
    Generate a random alphanumeric code
    """
    characters = string.ascii_uppercase + string.digits
    return ''.join(random.choice(characters) for _ in range(length))


def generate_order_number():
    """
    Generate a unique order number
    """
    import time
    timestamp = str(int(time.time()))
    random_suffix = generate_random_code(4)
    return f'ORD-{timestamp}-{random_suffix}'