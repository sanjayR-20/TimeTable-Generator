import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import mongoose from 'mongoose';
import { timetableService } from '../services/timetableGenerationService';
import Schedule, { ScheduleStatus } from '../models/Schedule';
import { createCrudController } from './crudController';
import { IUser } from '../models/User';

// Create generic CRUD controller for schedules
const scheduleCrudController = createCrudController(Schedule, 'Schedule');

/**
 * @desc    Get all schedules with filtering and pagination
 * @route   GET /api/schedules
 * @access  Private
 */
export const getSchedules = scheduleCrudController.getAll;

/**
 * @desc    Get a single schedule by ID
 * @route   GET /api/schedules/:id
 * @access  Private
 */
export const getScheduleById = scheduleCrudController.getById;

/**
 * @desc    Create a new schedule manually
 * @route   POST /api/schedules
 * @access  Private (Admin, Scheduler)
 */
export const createSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    // Add the user ID to the created schedule
    const authReq = req as Request & { user?: IUser };
    if (authReq.user) {
      req.body.createdBy = authReq.user._id;
    }

    await scheduleCrudController.create(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a schedule
 * @route   PUT /api/schedules/:id
 * @access  Private (Admin, Scheduler)
 */
export const updateSchedule = scheduleCrudController.update;

/**
 * @desc    Delete a schedule
 * @route   DELETE /api/schedules/:id
 * @access  Private (Admin)
 */
export const deleteSchedule = scheduleCrudController.delete;

/**
 * @desc    Generate optimized timetables based on constraints
 * @route   POST /api/schedules/generate
 * @access  Private (Admin, Scheduler)
 */
export const generateTimetables = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const authReq = req as Request & { user?: IUser };
    if (!authReq.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    const {
      department,
      semester,
      academicYear,
      numberOfSolutions,
      constraints,
    } = req.body;

    // Generate timetables using the timetable service
    const scheduleIds = await timetableService.generateTimetables({
      department,
      semester,
      academicYear,
      numberOfSolutions,
      constraints,
      userId: authReq.user._id as mongoose.Types.ObjectId,
    });

    // Fetch the generated schedules to return
    const schedules = await Schedule.find({ _id: { $in: scheduleIds } })
      .populate({
        path: 'timeSlots.subject',
        select: 'name code type'
      })
      .populate({
        path: 'timeSlots.faculty', 
        select: 'name employeeId'
      })
      .populate({
        path: 'timeSlots.classroom',
        select: 'name building'
      })
      .populate({
        path: 'timeSlots.batch',
        select: 'name division'
      })
      .select('name department academicYear semester status optimizationScore conflictsResolved timeSlots createdAt');

    res.status(201).json({
      success: true,
      count: schedules.length,
      data: schedules,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a schedule for review
 * @route   PUT /api/schedules/:id/submit
 * @access  Private (Scheduler)
 */
export const submitScheduleForReview = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const schedule = await Schedule.findById(id);

    if (!schedule) {
      res.status(404).json({
        success: false,
        message: `Schedule not found with id of ${id}`,
      });
      return;
    }

    // Check if the schedule is in DRAFT status
    if (schedule.status !== ScheduleStatus.DRAFT) {
      res.status(400).json({
        success: false,
        message: `Only schedules in DRAFT status can be submitted for review`,
      });
      return;
    }

    // Update status to pending review
    schedule.status = ScheduleStatus.PENDING_REVIEW;
    await schedule.save();

    res.status(200).json({
      success: true,
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Review a schedule (approve or reject)
 * @route   PUT /api/schedules/:id/review
 * @access  Private (Reviewer)
 */
export const reviewSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, reviewComments } = req.body;

    // Check if status is valid
    if (![ScheduleStatus.APPROVED, ScheduleStatus.REJECTED].includes(status)) {
      res.status(400).json({
        success: false,
        message: `Status must be either 'approved' or 'rejected'`,
      });
      return;
    }

    // Add the reviewer ID
    const authReq = req as Request & { user?: IUser };
    const reviewerId = authReq.user?._id;

    const schedule = await Schedule.findById(id);

    if (!schedule) {
      res.status(404).json({
        success: false,
        message: `Schedule not found with id of ${id}`,
      });
      return;
    }

    // Check if the schedule is in PENDING_REVIEW status
    if (schedule.status !== ScheduleStatus.PENDING_REVIEW) {
      res.status(400).json({
        success: false,
        message: `Only schedules in PENDING_REVIEW status can be reviewed`,
      });
      return;
    }

    // Update status and reviewer
    schedule.status = status;
    schedule.reviewedBy = reviewerId as mongoose.Types.ObjectId;
    schedule.reviewComments = reviewComments;

    // If approved, set approvedBy as well
    if (status === ScheduleStatus.APPROVED) {
      schedule.approvedBy = reviewerId as mongoose.Types.ObjectId;
    }

    await schedule.save();

    res.status(200).json({
      success: true,
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Publish an approved schedule
 * @route   PUT /api/schedules/:id/publish
 * @access  Private (Admin)
 */
export const publishSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const schedule = await Schedule.findById(id);

    if (!schedule) {
      res.status(404).json({
        success: false,
        message: `Schedule not found with id of ${id}`,
      });
      return;
    }

    // Check if the schedule is in APPROVED status
    if (schedule.status !== ScheduleStatus.APPROVED) {
      res.status(400).json({
        success: false,
        message: `Only schedules in APPROVED status can be published`,
      });
      return;
    }

    // Update status to published
    schedule.status = ScheduleStatus.PUBLISHED;
    await schedule.save();

    res.status(200).json({
      success: true,
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clone a schedule
 * @route   POST /api/schedules/:id/clone
 * @access  Private (Admin, Scheduler)
 */
export const cloneSchedule = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name) {
      res.status(400).json({
        success: false,
        message: 'Please provide a name for the cloned schedule',
      });
      return;
    }

    const sourceSchedule = await Schedule.findById(id);

    if (!sourceSchedule) {
      res.status(404).json({
        success: false,
        message: `Schedule not found with id of ${id}`,
      });
      return;
    }

    // Add the user ID to the created schedule
    const authReq = req as Request & { user?: IUser };
    const userId = authReq.user?._id;

    // Create a new schedule as a clone
    const clonedSchedule = await Schedule.create({
      name,
      department: sourceSchedule.department,
      academicYear: sourceSchedule.academicYear,
      semester: sourceSchedule.semester,
      startDate: sourceSchedule.startDate,
      endDate: sourceSchedule.endDate,
      timeSlots: sourceSchedule.timeSlots,
      createdBy: userId,
      status: ScheduleStatus.DRAFT,
      version: sourceSchedule.version + 1,
      previousVersion: sourceSchedule._id,
      isActive: true,
      conflictsResolved: sourceSchedule.conflictsResolved,
      optimizationScore: sourceSchedule.optimizationScore,
    });

    res.status(201).json({
      success: true,
      data: clonedSchedule,
    });
  } catch (error) {
    next(error);
  }
};