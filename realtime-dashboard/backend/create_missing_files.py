# backend/create_missing_files.py
"""Run this once to ensure all required files exist."""
import os

BASE = os.path.dirname(os.path.abspath(__file__))
ROUTERS = os.path.join(BASE, "app", "routers")

# Ensure routers directory exists
os.makedirs(ROUTERS, exist_ok=True)

# Files that must exist
required_files = [
    os.path.join(BASE, "app", "__init__.py"),
    os.path.join(ROUTERS, "__init__.py"),
]

for f in required_files:
    if not os.path.exists(f):
        open(f, "w").close()
        print(f"✅ Created: {f}")
    else:
        print(f"✓  Exists:  {f}")

# Check all routers exist
router_files = [
    "auth.py", "users.py", "assets.py", "chat.py",
    "notifications.py", "portfolio.py", "news.py",
    "trading.py", "websockets.py",
]

print("\nRouter files:")
for rf in router_files:
    path = os.path.join(ROUTERS, rf)
    status = "✅ EXISTS" if os.path.exists(path) else "❌ MISSING"
    print(f"  {status}: {rf}")