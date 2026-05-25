from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from ..database import get_db
from ..models.order import Order, OrderItem, OrderStatus, PaymentStatus
from ..models.cart import CartItem
from ..models.product import Product
from ..models.user import User
from ..schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate
from ..utils.security import get_current_active_user, get_admin_user
from ..services.payment import create_payment_intent, verify_payment
from ..services.email import send_order_confirmation
import random
import string

router = APIRouter(prefix="/api/orders", tags=["Orders"])

def generate_order_number() -> str:
    """Generate unique order number"""
    timestamp = datetime.now().strftime("%Y%m%d")
    random_part = "".join(random.choices(string.digits, k=6))
    return f"ORD-{timestamp}-{random_part}"

@router.post("", response_model=OrderResponse)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create order from cart"""
    # Get cart items
    cart_items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    # Calculate totals
    subtotal = sum(item.product.price * item.quantity for item in cart_items)
    shipping_cost = 0 if subtotal > 500 else 50  # Free shipping over ₹500
    tax = subtotal * 0.18  # 18% GST
    total = subtotal + shipping_cost + tax
    
    # Create order
    db_order = Order(
        order_number=generate_order_number(),
        user_id=current_user.id,
        subtotal=subtotal,
        shipping_cost=shipping_cost,
        tax=tax,
        total=total,
        **order_data.dict()
    )
    db.add(db_order)
    db.flush()
    
    # Create order items
    for cart_item in cart_items:
        # Check stock
        if cart_item.product.stock < cart_item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {cart_item.product.name}"
            )
        
        order_item = OrderItem(
            order_id=db_order.id,
            product_id=cart_item.product_id,
            product_name=cart_item.product.name,
            product_image=cart_item.product.images[0] if cart_item.product.images else None,
            price=cart_item.product.price,
            quantity=cart_item.quantity,
            color=cart_item.color,
            size=cart_item.size
        )
        db.add(order_item)
        
        # Update stock
        cart_item.product.stock -= cart_item.quantity
        cart_item.product.sold_count += cart_item.quantity
    
    # Handle payment
    if order_data.payment_method == "stripe":
        try:
            payment_intent = create_payment_intent(
                amount=total,
                metadata={
                    "order_id": db_order.id,
                    "order_number": db_order.order_number,
                    "user_id": current_user.id
                }
            )
            db_order.payment_intent_id = payment_intent.id
        except Exception as e:
            db.rollback()
            raise HTTPException(status_code=400, detail=f"Payment failed: {str(e)}")
    elif order_data.payment_method == "cod":
        # Cash on delivery - mark as confirmed
        db_order.status = OrderStatus.CONFIRMED
        db_order.confirmed_at = datetime.utcnow()
    
    # Clear cart
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    
    db.commit()
    db.refresh(db_order)
    
    # Send confirmation email
    try:
        send_order_confirmation(
            email=order_data.shipping_email,
            order_number=db_order.order_number,
            total=total
        )
    except:
        pass  # Don't fail order if email fails
    
    return db_order

@router.get("", response_model=List[OrderResponse])
def get_my_orders(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get current user's orders"""
    orders = db.query(Order)\
        .filter(Order.user_id == current_user.id)\
        .order_by(Order.created_at.desc())\
        .offset(skip)\
        .limit(limit)\
        .all()
    return orders

@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get single order"""
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    return order

@router.post("/{order_id}/verify-payment")
def verify_order_payment(
    order_id: int,
    payment_intent_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Verify payment for an order"""
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    try:
        is_paid = verify_payment(payment_intent_id)
        if is_paid:
            order.payment_status = PaymentStatus.PAID
            order.payment_id = payment_intent_id
            order.status = OrderStatus.CONFIRMED
            order.confirmed_at = datetime.utcnow()
            db.commit()
            return {"message": "Payment verified successfully"}
        else:
            raise HTTPException(status_code=400, detail="Payment verification failed")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{order_id}/cancel")
def cancel_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Cancel an order"""
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order.status in [OrderStatus.SHIPPED, OrderStatus.DELIVERED]:
        raise HTTPException(status_code=400, detail="Cannot cancel shipped/delivered order")
    
    # Restore stock
    for item in order.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            product.stock += item.quantity
            product.sold_count -= item.quantity
    
    order.status = OrderStatus.CANCELLED
    db.commit()
    
    return {"message": "Order cancelled successfully"}