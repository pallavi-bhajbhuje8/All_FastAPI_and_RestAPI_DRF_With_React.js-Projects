import stripe
from ..config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY

def create_payment_intent(amount: float, currency: str = "inr", metadata: dict = None):
    """Create Stripe Payment Intent"""
    try:
        intent = stripe.PaymentIntent.create(
            amount=int(amount * 100),  # Convert to cents/paise
            currency=currency,
            metadata=metadata or {},
            automatic_payment_methods={"enabled": True}
        )
        return intent
    except stripe.error.StripeError as e:
        raise Exception(f"Payment intent creation failed: {str(e)}")

def verify_payment(payment_intent_id: str):
    """Verify Stripe Payment"""
    try:
        intent = stripe.PaymentIntent.retrieve(payment_intent_id)
        return intent.status == "succeeded"
    except stripe.error.StripeError as e:
        raise Exception(f"Payment verification failed: {str(e)}")

def create_refund(payment_intent_id: str):
    """Create refund for a payment"""
    try:
        refund = stripe.Refund.create(payment_intent=payment_intent_id)
        return refund
    except stripe.error.StripeError as e:
        raise Exception(f"Refund creation failed: {str(e)}")