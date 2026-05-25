from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models.product import Product
from app.models.user import User, UserRole
from app.utils.security import get_password_hash
import sys

def create_tables():
    """Create all database tables"""
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created")

def create_admin_user(db: Session):
    """Create admin user if not exists"""
    admin = db.query(User).filter(User.email == "admin@schoolbag.com").first()
    if not admin:
        admin = User(
            email="admin@schoolbag.com",
            username="admin",
            full_name="Admin User",
            hashed_password=get_password_hash("admin123"),
            role=UserRole.ADMIN,
            is_active=True
        )
        db.add(admin)
        db.commit()
        print("✅ Admin user created - Email: admin@schoolbag.com, Password: admin123")
    else:
        print("✅ Admin user already exists")

def clear_products(db: Session):
    """Clear all existing products"""
    count = db.query(Product).count()
    if count > 0:
        db.query(Product).delete()
        db.commit()
        print(f"🗑️  Deleted {count} existing products")

def seed_products(force=False):
    """Seed 20 unique school bag products with real images"""
    
    # Create tables first
    create_tables()
    
    db = SessionLocal()
    
    try:
        # Create admin user first
        create_admin_user(db)
        
        # Check if products already exist
        existing_count = db.query(Product).count()
        if existing_count > 0 and not force:
            print(f"\n⚠️  {existing_count} products already exist.")
            print("Run with --force to clear and re-seed: python seed_products.py --force\n")
            return
        
        # Clear products if force flag is set
        if force:
            clear_products(db)
        
        # ONLY 20 UNIQUE PRODUCTS - NO DUPLICATES
        products_data = [
            # 8 Backpacks
            {
                "name": "Classic Red Adventure Backpack",
                "slug": "classic-red-adventure-backpack",
                "description": "Durable and spacious backpack perfect for daily school use. Features padded shoulder straps and multiple compartments for organized storage.",
                "price": 899.00,
                "original_price": 1299.00,
                "category": "backpacks",
                "brand": "SchoolBag Pro",
                "stock": 50,
                "sku": "SKU-BP-RED-001",
                "images": [
                    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1577655197620-704858b270ac?w=800&h=800&fit=crop"
                ],
                "features": ["Waterproof material", "Ergonomic straps", "Multiple compartments", "Laptop sleeve (15.6 inch)", "Reflective strips"],
                "colors": ["Red", "Blue", "Black"],
                "sizes": ["Small", "Medium", "Large"],
                "is_featured": True,
            },
            {
                "name": "Blue Sky Explorer Backpack",
                "slug": "blue-sky-explorer-backpack",
                "description": "Lightweight yet sturdy backpack designed for comfort. Perfect for elementary and middle school students.",
                "price": 749.00,
                "original_price": 999.00,
                "category": "backpacks",
                "brand": "KidsPack",
                "stock": 45,
                "sku": "SKU-BP-BLU-002",
                "images": [
                    "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1577655197620-704858b270ac?w=800&h=800&fit=crop"
                ],
                "features": ["Lightweight design", "Breathable back panel", "Water bottle holder", "Tablet pocket"],
                "colors": ["Blue", "Navy", "Sky Blue"],
                "sizes": ["Small", "Medium"],
                "is_featured": True,
            },
            {
                "name": "Galaxy Purple Study Backpack",
                "slug": "galaxy-purple-study-backpack",
                "description": "Stylish purple backpack with galaxy print. Features modern design with plenty of storage space.",
                "price": 1099.00,
                "original_price": 1499.00,
                "category": "backpacks",
                "brand": "TeenStyle",
                "stock": 30,
                "sku": "SKU-BP-PUR-003",
                "images": [
                    "https://images.unsplash.com/photo-1546938576-6e6a64f317cc?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1622560481146-b8c5f73e3c4c?w=800&h=800&fit=crop"
                ],
                "features": ["Galaxy pattern", "USB charging port", "Anti-theft pocket", "Padded laptop compartment"],
                "colors": ["Purple", "Pink", "Black"],
                "sizes": ["Medium", "Large"],
                "is_featured": False,
            },
            {
                "name": "Urban Black Pro Backpack",
                "slug": "urban-black-pro-backpack",
                "description": "Professional-looking backpack suitable for high school and college students. Sleek black design with premium materials.",
                "price": 1299.00,
                "original_price": 1799.00,
                "category": "backpacks",
                "brand": "ProGear",
                "stock": 35,
                "sku": "SKU-BP-BLK-004",
                "images": [
                    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&h=800&fit=crop"
                ],
                "features": ["Premium material", "TSA-friendly", "Hidden pockets", "Cable management system"],
                "colors": ["Black", "Charcoal", "Dark Grey"],
                "sizes": ["Large"],
                "is_featured": True,
            },
            {
                "name": "Green Forest Eco Backpack",
                "slug": "green-forest-eco-backpack",
                "description": "Eco-friendly backpack made from recycled materials. Perfect for environmentally conscious students.",
                "price": 949.00,
                "original_price": 1199.00,
                "category": "backpacks",
                "brand": "EcoKids",
                "stock": 40,
                "sku": "SKU-BP-GRN-005",
                "images": [
                    "https://images.unsplash.com/photo-1577655197620-704858b270ac?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1622560480488-0d4f0e2e2caa?w=800&h=800&fit=crop"
                ],
                "features": ["Recycled materials", "Eco-friendly", "Durable construction", "Comfortable straps"],
                "colors": ["Green", "Forest Green", "Olive"],
                "sizes": ["Small", "Medium", "Large"],
                "is_featured": False,
            },
            {
                "name": "Pink Princess Deluxe Backpack",
                "slug": "pink-princess-deluxe-backpack",
                "description": "Adorable pink backpack with princess theme. Perfect for elementary school girls who love style.",
                "price": 799.00,
                "original_price": 1099.00,
                "category": "backpacks",
                "brand": "PrincessBags",
                "stock": 55,
                "sku": "SKU-BP-PNK-006",
                "images": [
                    "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=800&h=800&fit=crop"
                ],
                "features": ["Cute design", "Sparkly accents", "Easy-clean material", "Front pocket"],
                "colors": ["Pink", "Hot Pink", "Rose"],
                "sizes": ["Small", "Medium"],
                "is_featured": True,
            },
            {
                "name": "Orange Energy Sports Backpack",
                "slug": "orange-energy-sports-backpack",
                "description": "Vibrant orange backpack ideal for active students. Features sports compartment and ventilation.",
                "price": 1149.00,
                "original_price": 1499.00,
                "category": "backpacks",
                "brand": "SportyKids",
                "stock": 25,
                "sku": "SKU-BP-ORG-007",
                "images": [
                    "https://images.unsplash.com/photo-1546938576-6e6a64f317cc?w=800&h=800&fit=crop"
                ],
                "features": ["Sports compartment", "Ventilated design", "Reinforced bottom", "Shoe pocket"],
                "colors": ["Orange", "Neon Orange", "Red-Orange"],
                "sizes": ["Medium", "Large"],
                "is_featured": False,
            },
            {
                "name": "Grey Minimalist Smart Backpack",
                "slug": "grey-minimalist-smart-backpack",
                "description": "Clean and minimalist design in sophisticated grey. Perfect for students who prefer simple elegance.",
                "price": 1199.00,
                "original_price": 1599.00,
                "category": "backpacks",
                "brand": "MinimalStyle",
                "stock": 38,
                "sku": "SKU-BP-GRY-008",
                "images": [
                    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1622560481146-b8c5f73e3c4c?w=800&h=800&fit=crop"
                ],
                "features": ["Minimalist design", "Premium fabric", "Laptop protection", "Quick access pocket"],
                "colors": ["Grey", "Light Grey", "Charcoal"],
                "sizes": ["Medium", "Large"],
                "is_featured": False,
            },

            # 4 Lunch Bags
            {
                "name": "Blue Ocean Insulated Lunch Bag",
                "slug": "blue-ocean-insulated-lunch-bag",
                "description": "Keep your lunch fresh with this insulated lunch bag. Features ocean-themed design perfect for kids.",
                "price": 299.00,
                "original_price": 499.00,
                "category": "lunch-bags",
                "brand": "FreshKeep",
                "stock": 100,
                "sku": "SKU-LB-BLU-001",
                "images": [
                    "https://images.unsplash.com/photo-1623679375671-f2b0259c6fdb?w=800&h=800&fit=crop",
                    "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&h=800&fit=crop"
                ],
                "features": ["Insulated interior", "Easy to clean", "Leak-proof", "Compact design"],
                "colors": ["Blue", "Ocean Blue", "Navy"],
                "sizes": [],
                "is_featured": True,
            },
            {
                "name": "Rainbow Unicorn Lunch Box",
                "slug": "rainbow-unicorn-lunch-box",
                "description": "Magical unicorn-themed lunch box with rainbow colors. Makes lunch time fun and exciting!",
                "price": 349.00,
                "original_price": 549.00,
                "category": "lunch-bags",
                "brand": "MagicMeals",
                "stock": 80,
                "sku": "SKU-LB-RNB-002",
                "images": [
                    "https://images.unsplash.com/photo-1623679375671-f2b0259c6fdb?w=800&h=800&fit=crop"
                ],
                "features": ["Unicorn design", "Colorful pattern", "Insulated", "Easy carry handle"],
                "colors": ["Rainbow", "Pink", "Purple"],
                "sizes": [],
                "is_featured": True,
            },
            {
                "name": "Green Eco-Friendly Lunch Tote",
                "slug": "green-eco-friendly-lunch-tote",
                "description": "Sustainable lunch bag made from eco-friendly materials. Great for the environment and your lunch!",
                "price": 399.00,
                "original_price": 599.00,
                "category": "lunch-bags",
                "brand": "EcoLunch",
                "stock": 60,
                "sku": "SKU-LB-GRN-003",
                "images": [
                    "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&h=800&fit=crop"
                ],
                "features": ["Eco-friendly material", "Recyclable", "Thermal lining", "Adjustable strap"],
                "colors": ["Green", "Olive", "Lime"],
                "sizes": [],
                "is_featured": False,
            },
            {
                "name": "Black Classic Lunch Cooler",
                "slug": "black-classic-lunch-cooler",
                "description": "Sleek black lunch cooler for older students. Professional look with excellent insulation.",
                "price": 449.00,
                "original_price": 699.00,
                "category": "lunch-bags",
                "brand": "CoolPack",
                "stock": 70,
                "sku": "SKU-LB-BLK-004",
                "images": [
                    "https://images.unsplash.com/photo-1623679375671-f2b0259c6fdb?w=800&h=800&fit=crop"
                ],
                "features": ["Premium insulation", "Durable zipper", "Multiple pockets", "Modern design"],
                "colors": ["Black", "Dark Grey"],
                "sizes": [],
                "is_featured": False,
            },

            # 2 Pencil Cases
            {
                "name": "Colorful Pop Art Pencil Case",
                "slug": "colorful-pop-art-pencil-case",
                "description": "Vibrant pop art design pencil case with multiple compartments for all your stationery needs.",
                "price": 199.00,
                "original_price": 299.00,
                "category": "pencil-cases",
                "brand": "ArtSupply",
                "stock": 150,
                "sku": "SKU-PC-CLR-001",
                "images": [
                    "https://images.unsplash.com/photo-1588075592446-265fd1e6e76f?w=800&h=800&fit=crop"
                ],
                "features": ["Multiple compartments", "Durable zipper", "Lightweight", "Easy access"],
                "colors": ["Multi-color", "Red", "Blue"],
                "sizes": [],
                "is_featured": False,
            },
            {
                "name": "Premium Leather Pencil Pouch",
                "slug": "premium-leather-pencil-pouch",
                "description": "Elegant leather pencil pouch for students who appreciate quality. Durable and stylish.",
                "price": 399.00,
                "original_price": 599.00,
                "category": "pencil-cases",
                "brand": "LeatherCraft",
                "stock": 90,
                "sku": "SKU-PC-LTH-002",
                "images": [
                    "https://images.unsplash.com/photo-1588075592446-265fd1e6e76f?w=800&h=800&fit=crop"
                ],
                "features": ["Genuine leather", "Premium quality", "Compact size", "Ages beautifully"],
                "colors": ["Brown", "Black", "Tan"],
                "sizes": [],
                "is_featured": True,
            },

            # 2 Water Bottles
            {
                "name": "Stainless Steel Sport Water Bottle",
                "slug": "stainless-steel-sport-water-bottle",
                "description": "Durable stainless steel water bottle that keeps drinks cold for 24 hours. Perfect for active students.",
                "price": 499.00,
                "original_price": 799.00,
                "category": "water-bottles",
                "brand": "HydroSport",
                "stock": 120,
                "sku": "SKU-WB-STL-001",
                "images": [
                    "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&h=800&fit=crop"
                ],
                "features": ["24-hour cold", "BPA-free", "Leak-proof", "Easy clean", "750ml capacity"],
                "colors": ["Silver", "Blue", "Black", "Pink"],
                "sizes": ["500ml", "750ml", "1L"],
                "is_featured": True,
            },
            {
                "name": "Kids Cartoon Character Water Bottle",
                "slug": "kids-cartoon-character-water-bottle",
                "description": "Fun cartoon-themed water bottle for kids. Features straw design for easy drinking.",
                "price": 249.00,
                "original_price": 399.00,
                "category": "water-bottles",
                "brand": "KidsHydro",
                "stock": 200,
                "sku": "SKU-WB-CAR-002",
                "images": [
                    "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&h=800&fit=crop"
                ],
                "features": ["Straw design", "BPA-free", "Cartoon characters", "Easy grip", "400ml"],
                "colors": ["Red", "Blue", "Pink", "Yellow"],
                "sizes": ["400ml"],
                "is_featured": False,
            },

            # 4 School Supplies
            {
                "name": "Complete Geometry Set with Case",
                "slug": "complete-geometry-set-with-case",
                "description": "Professional geometry set in durable case. Includes compass, protractor, rulers, and more.",
                "price": 349.00,
                "original_price": 499.00,
                "category": "school-supplies",
                "brand": "MathPro",
                "stock": 85,
                "sku": "SKU-SS-GEO-001",
                "images": [
                    "https://images.unsplash.com/photo-1588075592446-265fd1e6e76f?w=800&h=800&fit=crop"
                ],
                "features": ["Complete set", "Durable case", "Professional quality", "Precision tools"],
                "colors": ["Blue", "Black"],
                "sizes": [],
                "is_featured": False,
            },
            {
                "name": "Art Supply Starter Kit",
                "slug": "art-supply-starter-kit",
                "description": "Everything budding artists need! Includes colored pencils, markers, sketch pad, and more.",
                "price": 799.00,
                "original_price": 1199.00,
                "category": "school-supplies",
                "brand": "ArtMaster",
                "stock": 65,
                "sku": "SKU-SS-ART-002",
                "images": [
                    "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&h=800&fit=crop"
                ],
                "features": ["24 colored pencils", "12 markers", "Sketch pad", "Eraser & sharpener", "Carrying case"],
                "colors": ["Multi-color"],
                "sizes": [],
                "is_featured": True,
            },
            {
                "name": "Scientific Calculator Pro",
                "slug": "scientific-calculator-pro",
                "description": "Advanced scientific calculator for high school and college students. Perfect for math and science.",
                "price": 899.00,
                "original_price": 1299.00,
                "category": "school-supplies",
                "brand": "CalcTech",
                "stock": 75,
                "sku": "SKU-SS-CAL-003",
                "images": [
                    "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&h=800&fit=crop"
                ],
                "features": ["Scientific functions", "Graphing capability", "Durable build", "Solar powered", "Protective case"],
                "colors": ["Black", "Blue"],
                "sizes": [],
                "is_featured": False,
            },
            {
                "name": "Premium Notebook Set",
                "slug": "premium-notebook-set",
                "description": "High-quality notebook set perfect for all subjects. Includes 5 subject dividers and premium paper.",
                "price": 449.00,
                "original_price": 699.00,
                "category": "school-supplies",
                "brand": "StudyPro",
                "stock": 95,
                "sku": "SKU-SS-NB-004",
                "images": [
                    "https://images.unsplash.com/photo-1517842264-c8091d3209b8?w=800&h=800&fit=crop"
                ],
                "features": ["Premium paper", "5 subject dividers", "Durable cover", "200 pages", "Spiral bound"],
                "colors": ["Blue", "Red", "Green", "Black"],
                "sizes": [],
                "is_featured": True,
            },
        ]

        print(f"\n🌱 Seeding {len(products_data)} products...\n")
        
        for idx, product_data in enumerate(products_data, 1):
            product = Product(**product_data)
            db.add(product)
            print(f"✅ {idx}. Added: {product_data['name']} - ₹{product_data['price']}")
        
        db.commit()
        
        print(f"\n✨ Successfully seeded {len(products_data)} products!")
        print("\n📝 Admin Credentials:")
        print("   Email: admin@schoolbag.com")
        print("   Password: admin123")
        print("\n🚀 You can now login and manage products!\n")
        
    except Exception as e:
        db.rollback()
        print(f"\n❌ Error: {str(e)}\n")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    # Check for --force flag
    force = "--force" in sys.argv or "-f" in sys.argv
    seed_products(force=force)