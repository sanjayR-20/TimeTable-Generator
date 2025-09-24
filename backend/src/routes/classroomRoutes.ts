import express from 'express';
import { body, param } from 'express-validator';
import {
  getClassrooms,
  getClassroomById,
  createClassroom,
  updateClassroom,
  deleteClassroom,
  getClassroomsByBuilding,
  getClassroomsByCapacity,
  getClassroomsByFacility
} from '../controllers/classroomController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = express.Router();

// Validation for classroom creation and update
const classroomValidation = [
  body('name').notEmpty().withMessage('Classroom name is required'),
  body('building').notEmpty().withMessage('Building name is required'),
  body('floor').isNumeric().withMessage('Floor must be a number'),
  body('roomNumber').notEmpty().withMessage('Room number is required'),
  body('capacity')
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive integer'),
];

// Apply authentication to all routes
router.use(authenticate);

// Standard CRUD routes
router
  .route('/')
  .get(getClassrooms)
  .post(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    classroomValidation, 
    createClassroom
  );

router
  .route('/:id')
  .get(getClassroomById)
  .put(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    classroomValidation, 
    updateClassroom
  )
  .delete(authorize([UserRole.ADMIN]), deleteClassroom);

// Custom routes for specialized queries
router.get(
  '/building/:building',
  param('building').notEmpty().withMessage('Building name is required'),
  getClassroomsByBuilding
);

router.get(
  '/capacity/:minCapacity',
  param('minCapacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  getClassroomsByCapacity
);

router.get(
  '/facilities/:facility',
  param('facility').notEmpty().withMessage('Facility name is required'),
  getClassroomsByFacility
);

export default router;