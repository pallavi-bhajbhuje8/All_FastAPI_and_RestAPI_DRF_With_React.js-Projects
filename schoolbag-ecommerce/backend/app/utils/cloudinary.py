try:
    import cloudinary
    import cloudinary.uploader
    from ..config import settings

    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET
    )
    CLOUDINARY_AVAILABLE = True
except ImportError:
    CLOUDINARY_AVAILABLE = False
    print("Warning: Cloudinary not installed. Image upload will be disabled.")

def upload_image(file, folder="schoolbag"):
    """Upload image to Cloudinary"""
    if not CLOUDINARY_AVAILABLE:
        raise Exception("Cloudinary is not configured. Please install: pip install cloudinary")
    
    try:
        result = cloudinary.uploader.upload(
            file,
            folder=folder,
            resource_type="auto",
            transformation=[
                {'width': 1200, 'height': 1200, 'crop': 'limit'},
                {'quality': 'auto'},
                {'fetch_format': 'auto'}
            ]
        )
        return result['secure_url']
    except Exception as e:
        raise Exception(f"Image upload failed: {str(e)}")

def delete_image(public_id):
    """Delete image from Cloudinary"""
    if not CLOUDINARY_AVAILABLE:
        raise Exception("Cloudinary is not configured")
    
    try:
        result = cloudinary.uploader.destroy(public_id)
        return result
    except Exception as e:
        raise Exception(f"Image deletion failed: {str(e)}")