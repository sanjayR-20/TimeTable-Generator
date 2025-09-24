# CollegeTimetablePro - Unified Application

A unified college timetable management system that runs both frontend and backend on a single port.

## 🚀 Quick Start

### Development Mode
```bash
cd backend
npm run dev
```
The application will be available at: http://localhost:5000

### Production Mode
```bash
cd backend
npm run start:unified
```

## 📁 Project Structure

```
CollegeTimetablePro/
├── backend/                 # Express.js server
│   ├── src/                # TypeScript source code
│   ├── dist/               # Compiled JavaScript (generated)
│   └── package.json        # Backend dependencies
├── frontend/               # React application
│   ├── src/                # React source code
│   ├── build/              # Production build (generated)
│   └── package.json        # Frontend dependencies
└── README.md              # This file
```

## ✨ Features

- **Unified Application**: Single port serves both frontend and backend
- **Static File Serving**: Backend serves React build files
- **API Routes**: All API endpoints available at `/api/*`
- **Fallback Handling**: Graceful handling of missing MongoDB connection
- **Development Mode**: Hot reload for backend changes
- **Production Ready**: Optimized builds and static file serving

## 🔧 How It Works

1. **Frontend Build**: React app is built to static files in `frontend/build/`
2. **Backend Integration**: Express server serves static files and API routes
3. **Single Origin**: No CORS issues, everything runs on one port
4. **API Separation**: API routes prefixed with `/api/` for clear separation

## 🛠️ Available Scripts

### Backend Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run build:frontend` - Build React frontend
- `npm run build:all` - Build both frontend and backend
- `npm run start:unified` - Build and start production server
- `npm start` - Start production server (requires built files)

### Frontend Scripts (from frontend directory)
- `npm start` - Start React development server
- `npm run build` - Build React for production
- `npm test` - Run tests

## 🌐 API Endpoints

All API endpoints are available under `/api/`:

- `GET /api/health` - Health check
- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration
- `GET /api/schedules` - Get schedules
- `GET /api/classrooms` - Get classrooms
- `GET /api/faculties` - Get faculties
- `GET /api/subjects` - Get subjects
- `GET /api/batches` - Get batches

## 📊 Application Status

The unified app shows real-time status of:
- Frontend connection
- Backend API status  
- Database connection (MongoDB)

## 🔒 Database Setup (Optional)

To enable full database functionality:

1. Install MongoDB
2. Start MongoDB service
3. The app will automatically connect to `mongodb://localhost:27017/college-timetable-pro`

Without MongoDB, the app runs in demo mode with mock responses.

## 🚀 Deployment

For production deployment:

1. Run `npm run start:unified` from the backend directory
2. The application serves on the configured port (default: 5000)
3. All frontend assets are served as static files
4. API endpoints remain accessible at `/api/*`

## 🛡️ Security Features

- Helmet.js for security headers
- CORS enabled for cross-origin requests
- Request compression
- Static file serving with proper headers
- Environment-based configuration

## 📝 Environment Configuration

Create a `.env` file in the backend directory:

```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb://localhost:27017/college-timetable-pro
JWT_SECRET=your-secret-key
JWT_EXPIRE=30d
```

---

**Happy Coding! 🎓**