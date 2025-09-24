import express from 'express';
import { body, param } from 'express-validator';
import {
  getBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  getBatchesByDepartmentAndSemester,
  getBatchesByAcademicYear
} from '../controllers/batchController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

// Base validation rules for batches
const batchValidation = [
  body('name').notEmpty().withMessage('Batch name is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('academicYear')
    .matches(/^\d{4}-\d{4}$/)
    .withMessage('Academic year format should be YYYY-YYYY'),
  body('semester')
    .isInt({ min: 1, max: 10 })
    .withMessage('Semester must be between 1 and 10'),
  body('strength')
    .isInt({ min: 1 })
    .withMessage('Batch strength must be at least 1'),
  body('subjects')
    .isArray({ min: 1 })
    .withMessage('At least one subject must be included'),
];

// Apply authentication to all routes
router.use(authenticate);

// Standard CRUD routes
router
  .route('/')
  .get(getBatches)
  .post(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    batchValidation, 
    createBatch
  );

router
  .route('/:id')
  .get(getBatchById)
  .put(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    batchValidation, 
    updateBatch
  )
  .delete(authorize([UserRole.ADMIN]), deleteBatch);

// Custom routes for specialized queries
router.get(
  '/department/:department/semester/:semester',
  param('department').notEmpty().withMessage('Department is required'),
  param('semester').isInt({ min: 1 }).withMessage('Semester must be a positive integer'),
  getBatchesByDepartmentAndSemester
);

router.get(
  '/academic-year/:academicYear',
  param('academicYear')
    .matches(/^\d{4}-\d{4}$/)
    .withMessage('Academic year format should be YYYY-YYYY'),
  getBatchesByAcademicYear
);

export default router;