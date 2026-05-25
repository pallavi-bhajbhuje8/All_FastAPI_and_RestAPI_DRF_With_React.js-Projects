from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model

User = get_user_model()

@receiver(post_save, sender=User)
def user_post_save(sender, instance, created, **kwargs):
    if created:
        instance.display_name = instance.display_name or instance.username
        User.objects.filter(id=instance.id).update(display_name=instance.display_name)