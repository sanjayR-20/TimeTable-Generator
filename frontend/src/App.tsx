import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';

// Layout
import MainLayout from './components/layouts/MainLayout';
import AuthLayout from './components/layouts/AuthLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Main Pages
import DashboardPage from './pages/DashboardPage';
import ClassroomsPage from './pages/ClassroomsPage';
import FacultiesPage from './pages/FacultiesPage';
import SubjectsPage from './pages/SubjectsPage';
import BatchesPage from './pages/BatchesPage';
import SchedulesPage from './pages/SchedulesPage';
import TimetableGeneratorPage from './pages/TimetableGeneratorPage';
import TimetableViewerPage from './pages/TimetableViewerPage';
import TimetableViewPage from './pages/TimetableViewPage';
import TimetableComparisonPage from './pages/TimetableComparisonPage';
import ClassroomManagementPage from './pages/ClassroomManagementPage';
import FacultyManagementPage from './pages/FacultyManagementPage';
import SubjectManagementPage from './pages/SubjectManagementPage';
import BatchManagementPage from './pages/BatchManagementPage';
import ProfilePage from './pages/ProfilePage';

// Other Pages
import NotFoundPage from './pages/NotFoundPage';

// Auth Context
import { useAuth } from './contexts/AuthContext';
import { UserRole } from './types/user';

// Protected Route Component
const ProtectedRoute = ({ 
  element, 
  allowedRoles,
}: { 
  element: React.ReactNode;
  allowedRoles?: UserRole[];
}) => {
  const { isAuthenticated, user } = useAuth();
  
  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  // Check if user has required role
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{element}</>;
};

const App: React.FC = () => {
  return (
    <Box sx={{ display: 'flex' }}>
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Main Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          <Route
            path="/dashboard"
            element={<ProtectedRoute element={<DashboardPage />} />}
          />
          
          <Route
            path="/classrooms/*"
            element={<ProtectedRoute element={<ClassroomsPage />} />}
          />
          
          <Route
            path="/faculties/*"
            element={<ProtectedRoute element={<FacultiesPage />} />}
          />
          
          <Route
            path="/subjects/*"
            element={<ProtectedRoute element={<SubjectsPage />} />}
          />
          
          <Route
            path="/batches/*"
            element={<ProtectedRoute element={<BatchesPage />} />}
          />
          
          <Route
            path="/schedules/*"
            element={<ProtectedRoute element={<SchedulesPage />} />}
          />
          
          <Route
            path="/timetable/generate"
            element={
              <ProtectedRoute 
                element={<TimetableGeneratorPage />} 
                allowedRoles={['admin', 'scheduler'] as UserRole[]}
              />
            }
          />
          
          <Route
            path="/timetable/view"
            element={<ProtectedRoute element={<TimetableViewerPage />} />}
          />
          
          <Route
            path="/timetable/view/:id"
            element={<ProtectedRoute element={<TimetableViewPage />} />}
          />
          
          <Route
            path="/timetable/compare"
            element={<ProtectedRoute element={<TimetableComparisonPage />} />}
          />
          
          <Route
            path="/management/classrooms"
            element={
              <ProtectedRoute 
                element={<ClassroomManagementPage />} 
                allowedRoles={['admin', 'scheduler'] as UserRole[]}
              />
            }
          />
          
          <Route
            path="/management/faculty"
            element={
              <ProtectedRoute 
                element={<FacultyManagementPage />} 
                allowedRoles={['admin', 'scheduler'] as UserRole[]}
              />
            }
          />
          
          <Route
            path="/management/subjects"
            element={
              <ProtectedRoute 
                element={<SubjectManagementPage />} 
                allowedRoles={['admin', 'scheduler'] as UserRole[]}
              />
            }
          />
          
          <Route
            path="/management/batches"
            element={
              <ProtectedRoute 
                element={<BatchManagementPage />} 
                allowedRoles={['admin', 'scheduler'] as UserRole[]}
              />
            }
          />
          
          <Route
            path="/profile"
            element={<ProtectedRoute element={<ProfilePage />} />}
          />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Box>
  );
};

export default App;