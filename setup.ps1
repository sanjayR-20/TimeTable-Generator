# CollegeTimetablePro Setup Script

Write-Host "Setting up CollegeTimetablePro..." -ForegroundColor Cyan

# Check if Docker is installed
Write-Host "Checking Docker installation..." -ForegroundColor Yellow
try {
    docker --version | Out-Null
    Write-Host "Docker is installed" -ForegroundColor Green
} catch {
    Write-Host "Docker is not installed. Please install Docker Desktop" -ForegroundColor Red
    exit 1
}

# Check if Docker Compose is available
Write-Host "Checking Docker Compose..." -ForegroundColor Yellow
try {
    docker compose version | Out-Null
    Write-Host "Docker Compose is available" -ForegroundColor Green
} catch {
    Write-Host "Docker Compose is not available" -ForegroundColor Red
    exit 1
}

# Start MongoDB with Docker Compose
Write-Host "Starting MongoDB with Docker Compose..." -ForegroundColor Yellow
docker compose up -d mongodb

# Wait for MongoDB to be ready
Write-Host "Waiting for MongoDB to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check if MongoDB is running
Write-Host "Checking MongoDB status..." -ForegroundColor Yellow
$mongoStatus = docker ps --filter "name=college-timetable-mongodb" --format "table {{.Status}}"
if ($mongoStatus -like "*Up*") {
    Write-Host "MongoDB is running successfully" -ForegroundColor Green
} else {
    Write-Host "MongoDB failed to start" -ForegroundColor Red
    exit 1
}

# Install backend dependencies
Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "Backend dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "Failed to install backend dependencies" -ForegroundColor Red
    exit 1
}

# Build backend
Write-Host "Building backend..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -eq 0) {
    Write-Host "Backend built successfully" -ForegroundColor Green
} else {
    Write-Host "Failed to build backend" -ForegroundColor Red
    exit 1
}

# Move to frontend directory
Set-Location ../frontend

# Install frontend dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "Frontend dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "Failed to install frontend dependencies" -ForegroundColor Red
    exit 1
}

# Build frontend
Write-Host "Building frontend..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -eq 0) {
    Write-Host "Frontend built successfully" -ForegroundColor Green
} else {
    Write-Host "Failed to build frontend" -ForegroundColor Red
    exit 1
}

# Return to root directory
Set-Location ..

Write-Host ""
Write-Host "Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Database Information:" -ForegroundColor Cyan
Write-Host "  MongoDB URL: mongodb://localhost:27017/college-timetable-pro" -ForegroundColor White
Write-Host "  Mongo Express: http://localhost:8081 (admin/admin123)" -ForegroundColor White
Write-Host ""
Write-Host "Default Users:" -ForegroundColor Cyan
Write-Host "  Admin: admin@college.edu / admin123" -ForegroundColor White
Write-Host "  Scheduler: scheduler@college.edu / admin123" -ForegroundColor White
Write-Host "  Faculty: faculty@college.edu / admin123" -ForegroundColor White
Write-Host ""
Write-Host "To start the application:" -ForegroundColor Cyan
Write-Host "  Backend: cd backend && npm run dev" -ForegroundColor White
Write-Host "  Frontend: cd frontend && npm start" -ForegroundColor White
Write-Host ""
Write-Host "Additional Commands:" -ForegroundColor Cyan
Write-Host "  Start MongoDB: docker compose up -d mongodb" -ForegroundColor White
Write-Host "  Stop MongoDB: docker compose down" -ForegroundColor White
Write-Host "  View logs: docker compose logs -f mongodb" -ForegroundColor White