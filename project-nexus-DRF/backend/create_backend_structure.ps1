# Complete Backend Structure Creator
$baseDir = "backend"

# Create all directories
$dirs = @(
    "$baseDir/apps/authentication/migrations",
    "$baseDir/apps/workspaces/migrations",
    "$baseDir/apps/projects/migrations", 
    "$baseDir/apps/tasks/migrations",
    "$baseDir/apps/notifications/migrations",
    "$baseDir/apps/chat/migrations",
    "$baseDir/apps/analytics/migrations",
    "$baseDir/config/settings",
    "$baseDir/core",
    "$baseDir/media/avatars",
    "$baseDir/media/task_attachments",
    "$baseDir/media/workspace_logos",
    "$baseDir/staticfiles"
)

foreach ($dir in $dirs) {
    New-Item -ItemType Directory -Path $dir -Force | Out-Null
}

# Create all __init__.py files
$initFiles = @(
    "$baseDir/apps/__init__.py",
    "$baseDir/apps/authentication/__init__.py",
    "$baseDir/apps/authentication/migrations/__init__.py",
    "$baseDir/apps/workspaces/__init__.py",
    "$baseDir/apps/workspaces/migrations/__init__.py",
    "$baseDir/apps/projects/__init__.py",
    "$baseDir/apps/projects/migrations/__init__.py",
    "$baseDir/apps/tasks/__init__.py",
    "$baseDir/apps/tasks/migrations/__init__.py",
    "$baseDir/apps/notifications/__init__.py",
    "$baseDir/apps/notifications/migrations/__init__.py",
    "$baseDir/apps/chat/__init__.py",
    "$baseDir/apps/chat/migrations/__init__.py",
    "$baseDir/apps/analytics/__init__.py",
    "$baseDir/apps/analytics/migrations/__init__.py",
    "$baseDir/config/__init__.py",
    "$baseDir/config/settings/__init__.py",
    "$baseDir/core/__init__.py"
)

foreach ($file in $initFiles) {
    New-Item -ItemType File -Path $file -Force | Out-Null
}

Write-Host "✅ Backend structure created!" -ForegroundColor Green