from pydantic import BaseModel, Field
from typing import Optional
from .product import ProductResponse

class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)
    color: Optional[str] = None
    size: Optional[str] = None

class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=1)
    color: Optional[str] = None
    size: Optional[str] = None

class CartItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    color: Optional[str]
    size: Optional[str]
    product: ProductResponse
    
    class Config:
        from_attributes = True

class CartSummary(BaseModel):
    items: list[CartItemResponse]
    subtotal: float
    total_items: int