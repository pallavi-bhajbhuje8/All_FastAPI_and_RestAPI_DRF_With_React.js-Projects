from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    slug = Column(String, unique=True, index=True)
    description = Column(Text)
    price = Column(Float, nullable=False)
    original_price = Column(Float)
    category = Column(String, index=True)
    subcategory = Column(String)
    brand = Column(String)
    stock = Column(Integer, default=0)
    sku = Column(String, unique=True)
    images = Column(JSON, default=[])
    features = Column(JSON, default=[])
    specifications = Column(JSON, default={})
    colors = Column(JSON, default=[])
    sizes = Column(JSON, default=[])
    tags = Column(JSON, default=[])
    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    average_rating = Column(Float, default=0.0)
    review_count = Column(Integer, default=0)
    sold_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    cart_items = relationship("CartItem", back_populates="product", cascade="all, delete-orphan")
    order_items = relationship("OrderItem", back_populates="product")
    reviews = relationship("Review", back_populates="product", cascade="all, delete-orphan")
    wishlist = relationship("Wishlist", back_populates="product", cascade="all, delete-orphan")

class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)  # Added ForeignKey
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # Added ForeignKey
    rating = Column(Integer, nullable=False)
    title = Column(String)
    comment = Column(Text)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    product = relationship("Product", back_populates="reviews")

class Wishlist(Base):
    __tablename__ = "wishlist"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # Added ForeignKey
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)  # Added ForeignKey
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="wishlist")
    product = relationship("Product", back_populates="wishlist")