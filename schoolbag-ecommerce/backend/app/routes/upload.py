from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from typing import List
from ..utils.security import get_admin_user
from ..utils.cloudinary import upload_image
from ..models.user import User

router = APIRouter(prefix="/api/upload", tags=["Upload"])

@router.post("/image")
async def upload_product_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_admin_user)
):
    """Upload product image to Cloudinary (Admin only)"""
    # Validate file type
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Validate file size (max 5MB)
    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size must be less than 5MB")
    
    try:
        # Upload to Cloudinary
        image_url = upload_image(contents, folder="schoolbag/products")
        return {"url": image_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/images")
async def upload_multiple_images(
    files: List[UploadFile] = File(...),
    current_user: User = Depends(get_admin_user)
):
    """Upload multiple product images (Admin only)"""
    if len(files) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 images allowed")
    
    uploaded_urls = []
    
    for file in files:
        # Validate file type
        if not file.content_type.startswith("image/"):
            continue
        
        # Validate file size
        contents = await file.read()
        if len(contents) > 5 * 1024 * 1024:
            continue
        
        try:
            image_url = upload_image(contents, folder="schoolbag/products")
            uploaded_urls.append(image_url)
        except:
            continue
    
    return {"urls": uploaded_urls}