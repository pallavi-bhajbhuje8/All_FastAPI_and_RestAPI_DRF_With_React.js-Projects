from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.user import User
from ..models.category import Category
from ..schemas.category import CategoryCreate, Category as CategorySchema
from ..utils.dependencies import get_current_user

router = APIRouter(prefix="/categories", tags=["Categories"])

@router.post("/", response_model=CategorySchema)
def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_category = Category(
        **category.dict(),
        user_id=current_user.id,
        is_default=False
    )
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category

@router.get("/", response_model=List[CategorySchema])
def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    categories = db.query(Category).filter(
        Category.user_id == current_user.id
    ).all()
    return categories

@router.delete("/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    category = db.query(Category).filter(
        Category.id == category_id,
        Category.user_id == current_user.id,
        Category.is_default == False
    ).first()
    
    if not category:
        raise HTTPException(status_code=404, detail="Category not found or cannot be deleted")
    
    db.delete(category)
    db.commit()
    return {"message": "Category deleted successfully"}