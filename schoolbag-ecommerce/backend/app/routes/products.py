from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import List, Optional
from ..database import get_db
from ..models.product import Product, Review, Wishlist
from ..schemas.product import ProductCreate, ProductUpdate, ProductResponse, ReviewCreate, ReviewResponse
from ..utils.security import get_admin_user, get_current_active_user
from ..models.user import User
import random
import string

router = APIRouter(prefix="/api/products", tags=["Products"])

def generate_slug(name: str) -> str:
    """Generate URL-friendly slug"""
    slug = name.lower().replace(" ", "-")
    slug = "".join(c for c in slug if c.isalnum() or c == "-")
    random_suffix = "".join(random.choices(string.ascii_lowercase + string.digits, k=6))
    return f"{slug}-{random_suffix}"

def generate_sku() -> str:
    """Generate unique SKU"""
    return "SKU-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=10))

@router.get("", response_model=List[ProductResponse])
def get_products(
    skip: int = 0,
    limit: int = 20,
    category: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: str = "created_at",
    order: str = "desc",
    is_featured: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    """Get all products with filters"""
    query = db.query(Product).filter(Product.is_active == True)
    
    # Filters
    if category:
        query = query.filter(Product.category == category)
    
    if search:
        query = query.filter(
            or_(
                Product.name.ilike(f"%{search}%"),
                Product.description.ilike(f"%{search}%"),
                Product.tags.contains([search])
            )
        )
    
    if min_price is not None:
        query = query.filter(Product.price >= min_price)
    
    if max_price is not None:
        query = query.filter(Product.price <= max_price)
    
    if is_featured is not None:
        query = query.filter(Product.is_featured == is_featured)
    
    # Sorting
    if sort_by == "price":
        query = query.order_by(Product.price.desc() if order == "desc" else Product.price.asc())
    elif sort_by == "name":
        query = query.order_by(Product.name.desc() if order == "desc" else Product.name.asc())
    elif sort_by == "rating":
        query = query.order_by(Product.average_rating.desc() if order == "desc" else Product.average_rating.asc())
    else:
        query = query.order_by(Product.created_at.desc() if order == "desc" else Product.created_at.asc())
    
    products = query.offset(skip).limit(limit).all()
    return products

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get single product by ID"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.get("/slug/{slug}", response_model=ProductResponse)
def get_product_by_slug(slug: str, db: Session = Depends(get_db)):
    """Get single product by slug"""
    product = db.query(Product).filter(Product.slug == slug).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.post("", response_model=ProductResponse)
def create_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Create new product (Admin only)"""
    db_product = Product(
        **product.dict(),
        slug=generate_slug(product.name),
        sku=generate_sku()
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product_update: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Update product (Admin only)"""
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    for field, value in product_update.dict(exclude_unset=True).items():
        setattr(db_product, field, value)
    
    db.commit()
    db.refresh(db_product)
    return db_product

@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user)
):
    """Delete product (Admin only)"""
    db_product = db.query(Product).filter(Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    db.delete(db_product)
    db.commit()
    return {"message": "Product deleted successfully"}

@router.get("/{product_id}/reviews", response_model=List[ReviewResponse])
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    """Get product reviews"""
    reviews = db.query(Review).filter(Review.product_id == product_id).all()
    return reviews

@router.post("/reviews", response_model=ReviewResponse)
def create_review(
    review: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create product review"""
    # Check if user already reviewed this product
    existing = db.query(Review).filter(
        and_(Review.product_id == review.product_id, Review.user_id == current_user.id)
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="You already reviewed this product")
    
    db_review = Review(**review.dict(), user_id=current_user.id)
    db.add(db_review)
    
    # Update product rating
    product = db.query(Product).filter(Product.id == review.product_id).first()
    if product:
        reviews = db.query(Review).filter(Review.product_id == review.product_id).all()
        avg_rating = sum(r.rating for r in reviews) / len(reviews) if reviews else 0
        product.average_rating = avg_rating
        product.review_count = len(reviews)
    
    db.commit()
    db.refresh(db_review)
    return db_review

@router.post("/wishlist/{product_id}")
def add_to_wishlist(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Add product to wishlist"""
    # Check if already in wishlist
    existing = db.query(Wishlist).filter(
        and_(Wishlist.product_id == product_id, Wishlist.user_id == current_user.id)
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Product already in wishlist")
    
    wishlist_item = Wishlist(product_id=product_id, user_id=current_user.id)
    db.add(wishlist_item)
    db.commit()
    return {"message": "Added to wishlist"}

@router.delete("/wishlist/{product_id}")
def remove_from_wishlist(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Remove product from wishlist"""
    wishlist_item = db.query(Wishlist).filter(
        and_(Wishlist.product_id == product_id, Wishlist.user_id == current_user.id)
    ).first()
    
    if not wishlist_item:
        raise HTTPException(status_code=404, detail="Product not in wishlist")
    
    db.delete(wishlist_item)
    db.commit()
    return {"message": "Removed from wishlist"}

@router.get("/wishlist/me", response_model=List[ProductResponse])
def get_my_wishlist(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get current user's wishlist"""
    wishlist_items = db.query(Wishlist).filter(Wishlist.user_id == current_user.id).all()
    product_ids = [item.product_id for item in wishlist_items]
    products = db.query(Product).filter(Product.id.in_(product_ids)).all()
    return products