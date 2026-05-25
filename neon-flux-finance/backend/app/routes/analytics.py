from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import datetime, timedelta
from ..database import get_db
from ..models.user import User
from ..models.transaction import Transaction, TransactionType
from ..models.category import Category
from ..utils.dependencies import get_current_user

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Total balance
    income = db.query(func.sum(Transaction.amount)).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == TransactionType.INCOME
    ).scalar() or 0
    
    expense = db.query(func.sum(Transaction.amount)).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == TransactionType.EXPENSE
    ).scalar() or 0
    
    balance = income - expense
    
    # Monthly stats
    current_month = datetime.now().month
    current_year = datetime.now().year
    
    monthly_income = db.query(func.sum(Transaction.amount)).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == TransactionType.INCOME,
        extract('month', Transaction.date) == current_month,
        extract('year', Transaction.date) == current_year
    ).scalar() or 0
    
    monthly_expense = db.query(func.sum(Transaction.amount)).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == TransactionType.EXPENSE,
        extract('month', Transaction.date) == current_month,
        extract('year', Transaction.date) == current_year
    ).scalar() or 0
    
    return {
        "total_balance": balance,
        "total_income": income,
        "total_expense": expense,
        "monthly_income": monthly_income,
        "monthly_expense": monthly_expense,
        "monthly_savings": monthly_income - monthly_expense
    }

@router.get("/category-breakdown")
def get_category_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = db.query(
        Category.name,
        Category.color,
        func.sum(Transaction.amount).label('total')
    ).join(
        Transaction, Transaction.category_id == Category.id
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == TransactionType.EXPENSE
    ).group_by(Category.id).all()
    
    return [
        {"category": r.name, "color": r.color, "amount": r.total}
        for r in results
    ]

@router.get("/monthly-trend")
def get_monthly_trend(
    months: int = 6,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = db.query(
        extract('month', Transaction.date).label('month'),
        extract('year', Transaction.date).label('year'),
        Transaction.type,
        func.sum(Transaction.amount).label('total')
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= datetime.now() - timedelta(days=months*30)
    ).group_by('month', 'year', Transaction.type).all()
    
    monthly_data = {}
    for r in results:
        key = f"{int(r.year)}-{int(r.month):02d}"
        if key not in monthly_data:
            monthly_data[key] = {"income": 0, "expense": 0}
        
        if r.type == TransactionType.INCOME:
            monthly_data[key]["income"] = r.total
        else:
            monthly_data[key]["expense"] = r.total
    
    return [
        {"month": k, **v}
        for k, v in sorted(monthly_data.items())
    ]