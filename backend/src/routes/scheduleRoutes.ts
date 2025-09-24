import express from 'express';
import { body, param } from 'express-validator';
import {
  getSchedules,
  getScheduleById,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  generateTimetables,
  submitScheduleForReview,
  reviewSchedule,
  publishSchedule,
  cloneSchedule
} from '../controllers/scheduleController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';
import { ScheduleStatus } from '../models/Schedule';

const router = express.Router();

// Base validation rules for schedules
const scheduleValidation = [
  body('name').notEmpty().withMessage('Schedule name is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('academicYear')
    .notEmpty()
    .withMessage('Academic year is required')
    .matches(/^\d{4}-\d{4}$/)
    .withMessage('Academic year format should be YYYY-YYYY'),
  body('semester')
    .isInt({ min: 1 })
    .withMessage('Semester must be a positive integer'),
  body('startDate').isISO8601().withMessage('Start date must be a valid date'),
  body('endDate')
    .isISO8601().withMessage('End date must be a valid date')
    .custom((endDate, { req }) => {
      if (new Date(endDate) <= new Date(req.body.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
];

// Validation for timetable generation
const timetableGenerationValidation = [
  body('department').notEmpty().withMessage('Department is required'),
  body('semester').isInt({ min: 1 }).withMessage('Semester must be a positive integer'),
  body('academicYear')
    .matches(/^\d{4}-\d{4}$/)
    .withMessage('Academic year format should be YYYY-YYYY'),
  body('constraints').isObject().withMessage('Constraints are required'),
  body('constraints.maxHoursPerDay')
    .isInt({ min: 1 })
    .withMessage('Max hours per day must be a positive integer'),
  body('constraints.maxConsecutiveHours')
    .isInt({ min: 1 })
    .withMessage('Max consecutive hours must be a positive integer'),
  body('constraints.startTime')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Start time must be in HH:MM format'),
  body('constraints.endTime')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('End time must be in HH:MM format'),
  body('constraints.workingDays')
    .isArray()
    .withMessage('Working days must be an array')
    .notEmpty()
    .withMessage('At least one working day is required'),
];

// Schedule review validation
const reviewValidation = [
  body('status')
    .isIn([ScheduleStatus.APPROVED, ScheduleStatus.REJECTED])
    .withMessage('Status must be either approved or rejected'),
  body('reviewComments').optional(),
];

// Apply authentication to all routes
router.use(authenticate);

// Standard CRUD routes
router
  .route('/')
  .get(getSchedules)
  .post(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    scheduleValidation, 
    createSchedule
  );

router
  .route('/:id')
  .get(getScheduleById)
  .put(
    authorize([UserRole.ADMIN, UserRole.SCHEDULER]), 
    scheduleValidation, 
    updateSchedule
  )
  .delete(authorize([UserRole.ADMIN]), deleteSchedule);

// Timetable generation route
router.post(
  '/generate',
  authorize([UserRole.ADMIN, UserRole.SCHEDULER]),
  timetableGenerationValidation,
  generateTimetables
);

// Schedule workflow routes
router.put(
  '/:id/submit',
  authorize([UserRole.SCHEDULER]),
  param('id').isMongoId().withMessage('Invalid schedule ID'),
  submitScheduleForReview
);

router.put(
  '/:id/review',
  authorize([UserRole.REVIEWER]),
  param('id').isMongoId().withMessage('Invalid schedule ID'),
  reviewValidation,
  reviewSchedule
);

router.put(
  '/:id/publish',
  authorize([UserRole.ADMIN]),
  param('id').isMongoId().withMessage('Invalid schedule ID'),
  publishSchedule
);

router.post(
  '/:id/clone',
  authorize([UserRole.ADMIN, UserRole.SCHEDULER]),
  param('id').isMongoId().withMessage('Invalid schedule ID'),
  body('name').notEmpty().withMessage('Name is required for the cloned schedule'),
  cloneSchedule
);

export default router;