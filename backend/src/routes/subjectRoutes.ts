import express from 'express';
import { body, param } from 'express-validator';
import {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
  getSubjectsByDepartment,
  getSubjectsBySemester
} from '../controllers/subjectController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';
import { SubjectType } from '../models/Subject';

const router = express.Router();

// Base validation rules for subjects
const subjectValidation = [
  body('code').notEmpty().withMessage('Subject code is required'),
  body('name').notEmpty().withMessage('Subject name is required'),
  body('shortName').notEmpty().withMessage('Short name is required'),
  body('type')
    .isIn(Object.values(SubjectType))
    .withMessage('Invalid subject type'),
  body('credits')
    .isNumeric()
    .withMessage('Credits must be a number')
    .custom((value) => value >= 0)
    .withMessage('Credits cannot be negative'),
  body('hoursPerWeek')
    .isInt({ min: 1 })
    .withMessage('Hours per week must be at least 1'),
  body('department').notEmpty().withMessage('Department is required'),
  body('semester')
    .isInt({ min: 1 })
    .withMessage('Semester must be a positive integer'),
];

// Apply authentication to all routes
router.use(authenticate);

// Standard CRUD routes
router
  .route('/')
  .get(getSubjects)
  .post(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    subjectValidation, 
    createSubject
  );

router
  .route('/:id')
  .get(getSubjectById)
  .put(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    subjectValidation, 
    updateSubject
  )
  .delete(authorize([UserRole.ADMIN]), deleteSubject);

// Custom routes for specialized queries
router.get(
  '/department/:department',
  param('department').notEmpty().withMessage('Department is required'),
  getSubjectsByDepartment
);

router.get(
  '/semester/:semester',
  param('semester').isInt({ min: 1 }).withMessage('Semester must be a positive integer'),
  getSubjectsBySemester
);

export default router;