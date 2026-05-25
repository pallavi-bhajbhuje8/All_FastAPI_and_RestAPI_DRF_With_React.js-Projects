import os
import uuid
from pathlib import Path

UPLOAD_DIR = Path("uploads/products")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

def upload_image(file, folder="schoolbag"):
    """Upload image to local storage"""
    try:
        # Generate unique filename
        ext = file.name.split('.')[-1] if hasattr(file, 'name') else 'jpg'
        filename = f"{uuid.uuid4()}.{ext}"
        filepath = UPLOAD_DIR / filename
        
        # Save file
        with open(filepath, 'wb') as f:
            f.write(file if isinstance(file, bytes) else file.read())
        
        # Return URL (adjust based on your server setup)
        return f"/uploads/products/{filename}"
    except Exception as e:
        raise Exception(f"Image upload failed: {str(e)}")

def delete_image(filepath):
    """Delete image from local storage"""
    try:
        Path(filepath).unlink(missing_ok=True)
        return {"result": "ok"}
    except Exception as e:
        raise Exception(f"Image deletion failed: {str(e)}")