# Complete Setup Script for CollegeTimetablePro
# This script sets up the entire application with sample data

Write-Host "🚀 Setting up CollegeTimetablePro with complete functionality..." -ForegroundColor Green
Write-Host ""

# Check if MongoDB data directory exists
if (!(Test-Path "C:\data\db")) {
    Write-Host "📁 Creating MongoDB data directory..." -ForegroundColor Yellow
    mkdir -p C:\data\db
}

# Start MongoDB
Write-Host "🔧 Starting MongoDB daemon..." -ForegroundColor Yellow
$mongoPath = "C:\Users\Sanja\Downloads\mongodb-windows-x86_64-8.2.0\mongodb-win32-x86_64-windows-8.2.0\bin\mongod.exe"

if (Test-Path $mongoPath) {
    Start-Process -FilePath $mongoPath -ArgumentList "--dbpath", "C:\data\db" -WindowStyle Minimized
    Write-Host "✅ MongoDB started successfully!" -ForegroundColor Green
    
    # Wait for MongoDB to start
    Write-Host "⏳ Waiting for MongoDB to initialize..." -ForegroundColor Yellow
    Start-Sleep 8
} else {
    Write-Host "❌ MongoDB not found at expected path: $mongoPath" -ForegroundColor Red
    Write-Host "Please update the path in this script" -ForegroundColor Yellow
    exit 1
}

# Navigate to backend directory
Set-Location "d:\raayan\CollegeTimetablePro\backend"

# Install dependencies if needed
if (!(Test-Path "node_modules")) {
    Write-Host "📦 Installing backend dependencies..." -ForegroundColor Yellow
    npm install
}

# Build backend
Write-Host "🏗️  Building backend application..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Backend built successfully!" -ForegroundColor Green
    
    # Seed database with initial data
    Write-Host "🌱 Seeding database with initial data..." -ForegroundColor Yellow
    npm run seed
    
    # Seed timetable-specific data
    Write-Host "📚 Seeding timetable data..." -ForegroundColor Yellow
    npm run seed:timetable
    
    Write-Host ""
    Write-Host "🎉 CollegeTimetablePro is ready with complete functionality!" -ForegroundColor Green
    Write-Host "   📱 Application: http://localhost:5000" -ForegroundColor Cyan
    Write-Host "   🔍 Database Status: http://localhost:5000/api/db-status" -ForegroundColor Cyan
    Write-Host "   🔑 Admin Login: admin@college.edu / admin123" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "✨ Features Available:" -ForegroundColor Yellow
    Write-Host "   • Complete timetable generation with constraint solving" -ForegroundColor White
    Write-Host "   • Faculty, classroom, and batch management" -ForegroundColor White
    Write-Host "   • Interactive timetable viewer" -ForegroundColor White
    Write-Host "   • Optimization scoring and conflict resolution" -ForegroundColor White
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    
    # Start the application server
    node dist/app.js
} else {
    Write-Host "❌ Backend build failed!" -ForegroundColor Red
    exit 1
}