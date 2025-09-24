import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import Subject from '../models/Subject';
import { createCrudController } from './crudController';

// Create generic CRUD controller for subjects
const subjectCrudController = createCrudController(Subject, 'Subject');

/**
 * @desc    Get all subjects with filtering and pagination
 * @route   GET /api/subjects
 * @access  Private
 */
export const getSubjects = subjectCrudController.getAll;

/**
 * @desc    Get a single subject by ID
 * @route   GET /api/subjects/:id
 * @access  Private
 */
export const getSubjectById = subjectCrudController.getById;

/**
 * @desc    Create a new subject
 * @route   POST /api/subjects
 * @access  Private (Admin, Scheduler)
 */
export const createSubject = async (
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

    await subjectCrudController.create(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a subject
 * @route   PUT /api/subjects/:id
 * @access  Private (Admin, Scheduler)
 */
export const updateSubject = async (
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

    await subjectCrudController.update(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a subject
 * @route   DELETE /api/subjects/:id
 * @access  Private (Admin)
 */
export const deleteSubject = subjectCrudController.delete;

/**
 * @desc    Get subjects by department
 * @route   GET /api/subjects/department/:department
 * @access  Private
 */
export const getSubjectsByDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { department } = req.params;
    
    const subjects = await Subject.find({ department, isActive: true });
    
    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get subjects by semester
 * @route   GET /api/subjects/semester/:semester
 * @access  Private
 */
export const getSubjectsBySemester = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const semester = parseInt(req.params.semester);
    
    if (isNaN(semester)) {
      res.status(400).json({
        success: false,
        message: 'Invalid semester value',
      });
      return;
    }
    
    const subjects = await Subject.find({ semester, isActive: true });
    
    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects,
    });
  } catch (error) {
    next(error);
  }
};