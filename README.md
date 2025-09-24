# CollegeTimetablePro 🎓

A comprehensive, intelligent timetable management system for higher education institutions. Built with modern web technologies and optimized for efficiency and usability.

## ✨ Features

### 🎯 Core Functionality
- **Intelligent Timetable Generation** - AI-powered scheduling with constraint satisfaction
- **Multi-view Timetable Display** - Grid, list, and calendar views with export capabilities
- **Advanced Analytics** - Real-time statistics and performance metrics
- **Conflict Resolution** - Automatic detection and resolution of scheduling conflicts

### 👥 User Management
- **Role-based Access Control** - Admin, Scheduler, Faculty, and Student roles
- **Secure Authentication** - JWT-based authentication with password encryption
- **User Profiles** - Comprehensive user management and preferences

### 🏛️ Resource Management
- **Classroom Management** - Capacity, equipment, and availability tracking
- **Faculty Management** - Qualifications, specializations, and availability
- **Subject Management** - Prerequisites, credits, and department organization
- **Batch Management** - Student groups, coordinators, and academic tracking

### 🔧 Advanced Features
- **Constraint-based Scheduling** - Flexible rule engine for complex requirements
- **Optimization Algorithms** - Multiple scoring systems for optimal schedules
- **Export Capabilities** - PDF, Excel, and CSV export options
- **Responsive Design** - Mobile-first approach with Material-UI

## 🏗️ Architecture

### Frontend
- **React 18** with TypeScript for type safety
- **Material-UI (MUI)** for consistent design system
- **React Router** for client-side navigation
- **Context API** for state management
- **Axios** for API communication

### Backend
- **Node.js** with Express.js framework
- **TypeScript** for enhanced development experience
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcrypt** for password hashing
- **Express Validator** for input validation

### Database
- **MongoDB** for flexible document storage
- **Docker** containerization for easy deployment
- **Indexes** optimized for performance
- **Initial seed data** for quick setup

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher)
- **Docker & Docker Compose**
- **Git**

### 1. Clone Repository
```bash
git clone <repository-url>
cd CollegeTimetablePro
```

### 2. Automated Setup (Recommended)
```powershell
# Run the setup script (Windows PowerShell)
.\setup.ps1
```

### 3. Manual Setup

#### Backend Setup
```bash
cd backend
npm install
npm run build
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run build
```

#### Database Setup
```bash
# Start MongoDB with Docker Compose
docker compose up -d mongodb

# MongoDB will be available at: mongodb://localhost:27017
# Web interface at: http://localhost:8081 (admin/admin123)
```

### 4. Start Development Servers

#### Option A: Automated Start
```powershell
# Run the development start script
.\start-dev.ps1
```

#### Option B: Manual Start
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start
```

## 📖 Usage Guide

### 🔐 Default Accounts
| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| Admin | admin@college.edu | admin123 | Full system access |
| Scheduler | scheduler@college.edu | admin123 | Timetable management |
| Faculty | faculty@college.edu | admin123 | View and basic operations |

### 🎯 Key Workflows

#### 1. Timetable Generation
1. Navigate to **Timetable → Generate**
2. Set up basic information (semester, date range)
3. Configure constraints (faculty availability, room preferences)
4. Review and generate multiple solutions
5. Compare and select optimal timetable

#### 2. Resource Management
1. **Management → Classrooms** - Add and configure rooms
2. **Management → Faculty** - Manage faculty profiles and availability
3. **Management → Subjects** - Set up courses and prerequisites
4. **Management → Batches** - Organize student groups

#### 3. Viewing Timetables
1. Navigate to **Timetable → View**
2. Switch between Grid, List, and Calendar views
3. Filter by faculty, room, or batch
4. Export to PDF or Excel

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://admin:admin123@localhost:27017/college-timetable-pro?authSource=admin
JWT_SECRET=your-super-secret-jwt-key-please-change-in-production
JWT_EXPIRE=30d
BCRYPT_SALT_ROUNDS=12
```

### Docker Configuration
The system uses Docker Compose for MongoDB setup:
- **MongoDB**: Port 27017 with authentication
- **Mongo Express**: Port 8081 for web-based administration
- **Persistent Storage**: Data volumes for database persistence

## 📊 API Documentation

### Authentication Endpoints
```
POST /api/auth/register - User registration
POST /api/auth/login - User login
POST /api/auth/forgot-password - Password reset
GET /api/auth/profile - Get user profile
PUT /api/auth/profile - Update user profile
```

### Resource Management Endpoints
```
# Classrooms
GET /api/classrooms - List all classrooms
POST /api/classrooms - Create classroom
PUT /api/classrooms/:id - Update classroom
DELETE /api/classrooms/:id - Delete classroom

# Faculty
GET /api/faculty - List all faculty
POST /api/faculty - Create faculty
PUT /api/faculty/:id - Update faculty
DELETE /api/faculty/:id - Delete faculty

# Subjects
GET /api/subjects - List all subjects
POST /api/subjects - Create subject
PUT /api/subjects/:id - Update subject
DELETE /api/subjects/:id - Delete subject

# Batches
GET /api/batches - List all batches
POST /api/batches - Create batch
PUT /api/batches/:id - Update batch
DELETE /api/batches/:id - Delete batch
```

### Timetable Generation Endpoints
```
POST /api/schedules/generate - Generate timetable
GET /api/schedules - List schedules
GET /api/schedules/:id - Get specific schedule
PUT /api/schedules/:id - Update schedule
DELETE /api/schedules/:id - Delete schedule
```

## 🛠️ Development

### Project Structure

```
CollegeTimetablePro/
├── backend/                 # Node.js Express backend with TypeScript
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── models/          # MongoDB schema models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Utility functions
│   │   └── app.ts           # Express application setup
│   └── package.json         # Backend dependencies
├── frontend/                # React frontend with TypeScript
│   ├── public/              # Static files
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service calls
│   │   ├── contexts/        # React context providers
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # Utility functions
│   └── package.json         # Frontend dependencies
├── mongodb-init/            # MongoDB initialization scripts
├── docker-compose.yml       # Docker services configuration
├── setup.ps1               # Automated setup script
├── start-dev.ps1           # Development start script
└── README.md               # This file
```

### Code Quality
```bash
# Linting
npm run lint

# Formatting
npm run format

# Type checking
npm run type-check
```

### Database Operations
```bash
# View MongoDB logs
docker compose logs -f mongodb

# Access MongoDB shell
docker exec -it college-timetable-mongodb mongosh

# Backup database
docker exec college-timetable-mongodb mongodump --out /backup

# Restore database
docker exec college-timetable-mongodb mongorestore /backup
```

## 🔍 Troubleshooting

### Common Issues

#### MongoDB Connection Issues
```bash
# Check container status
docker ps

# Restart MongoDB
docker compose restart mongodb

# Check logs
docker compose logs mongodb
```

#### Port Conflicts
- Frontend: Default port 3000 (configurable in package.json)
- Backend: Default port 5000 (configurable in .env)
- MongoDB: Default port 27017 (configurable in docker-compose.yml)
- Mongo Express: Default port 8081 (configurable in docker-compose.yml)

#### Build Issues
```bash
# Clean node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear TypeScript cache
npx tsc --build --clean
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
npm run test:watch
```

### Frontend Tests
```bash
cd frontend
npm test
npm run test:coverage
```

## 🚀 Deployment

### Production Build
```bash
# Build all components
npm run build:all

# Start production server
npm start
```

### Docker Deployment
```bash
# Build and start all services
docker compose up -d

# Scale services
docker compose up -d --scale app=3
```

## 📈 Performance Optimization

### Database Indexes
- User email index for authentication
- Classroom name index for lookups
- Subject code index for scheduling
- Faculty employee ID index for management

### Caching Strategies
- Frontend: React Query for API caching
- Backend: Redis for session and schedule caching (optional)
- Database: MongoDB aggregation pipeline optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use Material-UI design system
- Write tests for new features
- Update documentation
- Follow conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Material-UI** for the excellent component library
- **MongoDB** for flexible data storage
- **Docker** for containerization
- **TypeScript** for type safety
- **React** ecosystem for modern web development

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review troubleshooting guide

---

**Built with ❤️ for educational institutions worldwide**