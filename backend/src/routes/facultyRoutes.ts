import express from 'express';
import { body, param } from 'express-validator';
import {
  getFaculties,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  getFacultiesByDepartment
} from '../controllers/facultyController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

// Base validation rules for faculty
const facultyValidation = [
  body('name').notEmpty().withMessage('Faculty name is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('employeeId').notEmpty().withMessage('Employee ID is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('designation').notEmpty().withMessage('Designation is required'),
  body('maxWeeklyHours')
    .isInt({ min: 1, max: 40 })
    .withMessage('Max weekly hours must be between 1 and 40'),
];

// Apply authentication to all routes
router.use(authenticate);

// Standard CRUD routes
router
  .route('/')
  .get(getFaculties)
  .post(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    facultyValidation, 
    createFaculty
  );

router
  .route('/:id')
  .get(getFacultyById)
  .put(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    facultyValidation, 
    updateFaculty
  )
  .delete(authorize([UserRole.ADMIN]), deleteFaculty);

// Custom routes for specialized queries
router.get(
  '/department/:department',
  param('department').notEmpty().withMessage('Department is required'),
  getFacultiesByDepartment
);

export default router;