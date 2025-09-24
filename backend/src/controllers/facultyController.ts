import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import Faculty from '../models/Faculty';
import { createCrudController } from './crudController';

// Create generic CRUD controller for faculties
const facultyCrudController = createCrudController(Faculty, 'Faculty');

/**
 * @desc    Get all faculty members with filtering and pagination
 * @route   GET /api/faculties
 * @access  Private
 */
export const getFaculties = facultyCrudController.getAll;

/**
 * @desc    Get a single faculty by ID
 * @route   GET /api/faculties/:id
 * @access  Private
 */
export const getFacultyById = facultyCrudController.getById;

/**
 * @desc    Create a new faculty
 * @route   POST /api/faculties
 * @access  Private (Admin, Scheduler)
 */
export const createFaculty = async (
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

    await facultyCrudController.create(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a faculty
 * @route   PUT /api/faculties/:id
 * @access  Private (Admin, Scheduler)
 */
export const updateFaculty = async (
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

    await facultyCrudController.update(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a faculty
 * @route   DELETE /api/faculties/:id
 * @access  Private (Admin)
 */
export const deleteFaculty = facultyCrudController.delete;

/**
 * @desc    Get faculties by department
 * @route   GET /api/faculties/department/:department
 * @access  Private
 */
export const getFacultiesByDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { department } = req.params;
    
    const faculties = await Faculty.find({ department, isActive: true });
    
    res.status(200).json({
      success: true,
      count: faculties.length,
      data: faculties,
    });
  } catch (error) {
    next(error);
  }
};