# CollegeTimetablePro Development Start Script

Write-Host "Setting up CollegeTimetablePro Development Environment..." -ForegroundColor Cyan

# Check if we're in the right directory
if (-not (Test-Path ".\package.json" -PathType Leaf) -and -not (Test-Path ".\backend\package.json" -PathType Leaf)) {
    Write-Host "Please run this script from the CollegeTimetablePro root directory" -ForegroundColor Red
    exit 1
}

# Function to check if port is in use
function Test-Port($port) {
    try {
        $connection = New-Object System.Net.Sockets.TcpClient("localhost", $port)
        $connection.Close()
        return $true
    } catch {
        return $false
    }
}

Write-Host ""
Write-Host "Checking system status..." -ForegroundColor Yellow

# Check MongoDB status
Write-Host "Checking MongoDB..." -ForegroundColor Yellow
$mongoRunning = Test-Port 27017
if ($mongoRunning) {
    Write-Host "MongoDB is running on port 27017" -ForegroundColor Green
} else {
    Write-Host "MongoDB is not running. The application will run in demo mode." -ForegroundColor Yellow
    Write-Host "To install MongoDB:" -ForegroundColor Yellow
    Write-Host "  1. Install Docker Desktop and run: docker compose up -d mongodb" -ForegroundColor White
    Write-Host "  2. Or install MongoDB locally" -ForegroundColor White
}

Write-Host ""
Write-Host "Starting development servers..." -ForegroundColor Cyan

# Start backend
Write-Host "Starting backend server on port 5000..." -ForegroundColor Yellow
$backendPath = Join-Path $PWD "backend"
Start-Process powershell -ArgumentList "-Command", "cd '$backendPath'; npm run dev; Read-Host 'Press Enter to close'" -WindowStyle Normal

# Wait a moment for backend to start
Start-Sleep -Seconds 3

# Start frontend
Write-Host "Starting frontend server..." -ForegroundColor Yellow
$frontendPath = Join-Path $PWD "frontend"

# Try to start on port 3000, fallback to 3001
if (Test-Port 3000) {
    Write-Host "Port 3000 is in use, using port 3001..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-Command", "cd '$frontendPath'; `$env:PORT='3001'; npm start; Read-Host 'Press Enter to close'" -WindowStyle Normal
    $frontendPort = 3001
} else {
    Start-Process powershell -ArgumentList "-Command", "cd '$frontendPath'; npm start; Read-Host 'Press Enter to close'" -WindowStyle Normal
    $frontendPort = 3000
}

# Wait for services to start
Write-Host "Waiting for services to start up..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "Development environment is starting up!" -ForegroundColor Green
Write-Host ""
Write-Host "Access Points:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:$frontendPort" -ForegroundColor White
Write-Host "  Backend API: http://localhost:5000" -ForegroundColor White
if ($mongoRunning) {
    Write-Host "  MongoDB: mongodb://localhost:27017/college-timetable-pro" -ForegroundColor White
}
Write-Host ""
Write-Host "Default Login Credentials:" -ForegroundColor Cyan
Write-Host "  Admin: admin@college.edu / admin123" -ForegroundColor White
Write-Host "  Scheduler: scheduler@college.edu / admin123" -ForegroundColor White
Write-Host "  Faculty: faculty@college.edu / admin123" -ForegroundColor White
Write-Host ""
Write-Host "The application windows will open automatically." -ForegroundColor Yellow
Write-Host "Press Ctrl+C in any server window to stop that service." -ForegroundColor Yellow
Write-Host ""

# Keep the main script running
Write-Host "Development environment is running. Press any key to exit..." -ForegroundColor Green
Read-Host