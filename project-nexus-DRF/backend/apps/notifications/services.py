from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Notification
from .serializers import NotificationSerializer


def create_notification(user, notification_type, title, message, data=None):
    """
    Create a notification and send via WebSocket
    """
    notification = Notification.objects.create(
        user=user,
        notification_type=notification_type,
        title=title,
        message=message,
        data=data or {}
    )
    
    # Send via WebSocket
    channel_layer = get_channel_layer()
    notification_group = f"notifications_{user.id}"
    
    async_to_sync(channel_layer.group_send)(
        notification_group,
        {
            'type': 'notification_message',
            'notification': NotificationSerializer(notification).data
        }
    )
    
    return notification


def notify_task_assigned(task, assignee):
    """Notify user when task is assigned"""
    create_notification(
        user=assignee,
        notification_type='task_assigned',
        title='New Task Assigned',
        message=f'You have been assigned to task {task.project.key}-{task.task_number}',
        data={
            'task_id': str(task.id),
            'project_id': str(task.project.id)
        }
    )


def notify_comment_added(comment):
    """Notify task assignee and mentioned users about new comment"""
    task = comment.task
    
    # Notify assignee
    if task.assignee and task.assignee != comment.user:
        create_notification(
            user=task.assignee,
            notification_type='comment_added',
            title='New Comment',
            message=f'{comment.user.full_name} commented on {task.project.key}-{task.task_number}',
            data={
                'task_id': str(task.id),
                'comment_id': str(comment.id)
            }
        )