from typing import List
from ..config import settings

# Placeholder for email service
# Install: pip install emails

def send_email(
    to: List[str],
    subject: str,
    html_content: str
):
    """Send email (placeholder - implement with your preferred service)"""
    if not settings.SMTP_HOST:
        print(f"Email to {to}: {subject}")
        return True
    
    # Implement actual email sending here
    # Example with 'emails' library:
    # import emails
    # message = emails.Message(
    #     subject=subject,
    #     html=html_content,
    #     mail_from=(settings.SMTP_USER, "SchoolBag Store")
    # )
    # response = message.send(
    #     to=to,
    #     smtp={
    #         "host": settings.SMTP_HOST,
    #         "port": settings.SMTP_PORT,
    #         "user": settings.SMTP_USER,
    #         "password": settings.SMTP_PASSWORD,
    #         "tls": True
    #     }
    # )
    return True

def send_order_confirmation(email: str, order_number: str, total: float):
    """Send order confirmation email"""
    subject = f"Order Confirmation - {order_number}"
    html_content = f"""
    <h1>Thank you for your order!</h1>
    <p>Order Number: {order_number}</p>
    <p>Total: ₹{total:.2f}</p>
    <p>We'll send you another email when your order ships.</p>
    """
    return send_email([email], subject, html_content)