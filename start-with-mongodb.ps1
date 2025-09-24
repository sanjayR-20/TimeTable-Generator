# MongoDB Startup Script for CollegeTimetablePro
# This script starts MongoDB and the application server

Write-Host "🚀 Starting CollegeTimetablePro with MongoDB..." -ForegroundColor Green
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
    Start-Sleep 5
    
    # Check if MongoDB is listening
    $mongoRunning = netstat -an | findstr :27017
    if ($mongoRunning) {
        Write-Host "✅ MongoDB is listening on port 27017" -ForegroundColor Green
    } else {
        Write-Host "❌ MongoDB may not be running properly" -ForegroundColor Red
    }
} else {
    Write-Host "❌ MongoDB not found at expected path: $mongoPath" -ForegroundColor Red
    Write-Host "Please update the path in this script" -ForegroundColor Yellow
    exit 1
}

# Navigate to backend directory
Set-Location "d:\raayan\CollegeTimetablePro\backend"

# Build and start the application
Write-Host ""
Write-Host "🏗️  Building backend application..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Backend built successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🌐 Starting application server..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "🎉 CollegeTimetablePro is ready!" -ForegroundColor Green
    Write-Host "   📱 Application: http://localhost:5000" -ForegroundColor Cyan
    Write-Host "   🔍 Database Status: http://localhost:5000/api/db-status" -ForegroundColor Cyan
    Write-Host "   🔑 Admin Login: admin@college.edu / admin123" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    
    # Start the application server
    node dist/app.js
} else {
    Write-Host "❌ Backend build failed!" -ForegroundColor Red
    exit 1
}