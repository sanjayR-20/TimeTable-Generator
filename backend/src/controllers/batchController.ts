import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import Batch from '../models/Batch';
import { createCrudController } from './crudController';

// Create generic CRUD controller for batches
const batchCrudController = createCrudController(Batch, 'Batch');

/**
 * @desc    Get all batches with filtering and pagination
 * @route   GET /api/batches
 * @access  Private
 */
export const getBatches = batchCrudController.getAll;

/**
 * @desc    Get a single batch by ID
 * @route   GET /api/batches/:id
 * @access  Private
 */
export const getBatchById = batchCrudController.getById;

/**
 * @desc    Create a new batch
 * @route   POST /api/batches
 * @access  Private (Admin, Scheduler)
 */
export const createBatch = async (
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

    await batchCrudController.create(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a batch
 * @route   PUT /api/batches/:id
 * @access  Private (Admin, Scheduler)
 */
export const updateBatch = async (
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

    await batchCrudController.update(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a batch
 * @route   DELETE /api/batches/:id
 * @access  Private (Admin)
 */
export const deleteBatch = batchCrudController.delete;

/**
 * @desc    Get batches by department and semester
 * @route   GET /api/batches/department/:department/semester/:semester
 * @access  Private
 */
export const getBatchesByDepartmentAndSemester = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { department } = req.params;
    const semester = parseInt(req.params.semester);
    
    if (isNaN(semester)) {
      res.status(400).json({
        success: false,
        message: 'Invalid semester value',
      });
      return;
    }
    
    const batches = await Batch.find({
      department,
      semester,
      isActive: true,
    }).populate('subjects classTeacher');
    
    res.status(200).json({
      success: true,
      count: batches.length,
      data: batches,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get batches by academic year
 * @route   GET /api/batches/academic-year/:academicYear
 * @access  Private
 */
export const getBatchesByAcademicYear = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { academicYear } = req.params;
    
    const batches = await Batch.find({
      academicYear,
      isActive: true,
    });
    
    res.status(200).json({
      success: true,
      count: batches.length,
      data: batches,
    });
  } catch (error) {
    next(error);
  }
};