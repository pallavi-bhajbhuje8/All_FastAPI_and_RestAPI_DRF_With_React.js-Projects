from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import List
from datetime import datetime, timedelta
from ..database import get_db
from ..models.order import Order, OrderStatus, PaymentStatus
from ..models.user import User, UserRole
from ..models.product import Product
from ..schemas.order import OrderResponse, OrderStatusUpdate
from ..schemas.user import UserResponse
from ..utils.security import get_admin_user

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/dashboard")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Get admin dashboard statistics"""
    # Total sales
    total_sales = db.query(func.sum(Order.total))\
        .filter(Order.payment_status == PaymentStatus.PAID)\
        .scalar() or 0
    
    # Total orders
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    
    # Pending orders
    pending_orders = db.query(func.count(Order.id))\
        .filter(Order.status == OrderStatus.PENDING)\
        .scalar() or 0
    
    # Total users
    total_users = db.query(func.count(User.id)).scalar() or 0
    
    # Total products
    total_products = db.query(func.count(Product.id)).scalar() or 0
    
    # Low stock products
    low_stock = db.query(func.count(Product.id))\
        .filter(Product.stock < 10)\
        .scalar() or 0
    
    # Sales this month
    start_of_month = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    monthly_sales = db.query(func.sum(Order.total))\
        .filter(
            and_(
                Order.payment_status == PaymentStatus.PAID,
                Order.created_at >= start_of_month
            )
        )\
        .scalar() or 0
    
    # Recent orders
    recent_orders = db.query(Order)\
        .order_by(Order.created_at.desc())\
        .limit(10)\
        .all()
    
    return {
        "total_sales": total_sales,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_users": total_users,
        "total_products": total_products,
        "low_stock_products": low_stock,
        "monthly_sales": monthly_sales,
        "recent_orders": recent_orders
    }

@router.get("/orders", response_model=List[OrderResponse])
def get_all_orders(
    skip: int = 0,
    limit: int = 50,
    status: OrderStatus = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Get all orders (Admin only)"""
    query = db.query(Order)
    
    if status:
        query = query.filter(Order.status == status)
    
    orders = query.order_by(Order.created_at.desc())\
        .offset(skip)\
        .limit(limit)\
        .all()
    
    return orders

@router.put("/orders/{order_id}", response_model=OrderResponse)
def update_order_status(
    order_id: int,
    status_update: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Update order status (Admin only)"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = status_update.status
    
    if status_update.tracking_number:
        order.tracking_number = status_update.tracking_number
    
    if status_update.admin_notes:
        order.admin_notes = status_update.admin_notes
    
    # Update timestamps
    if status_update.status == OrderStatus.SHIPPED:
        order.shipped_at = datetime.utcnow()
    elif status_update.status == OrderStatus.DELIVERED:
        order.delivered_at = datetime.utcnow()
    
    db.commit()
    db.refresh(order)
    return order

@router.get("/users", response_model=List[UserResponse])
def get_all_users(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Get all users (Admin only)"""
    users = db.query(User)\
        .offset(skip)\
        .limit(limit)\
        .all()
    return users

@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    role: UserRole,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Update user role (Admin only)"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.role = role
    db.commit()
    return {"message": f"User role updated to {role}"}

@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Toggle user active status (Admin only)"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}"}