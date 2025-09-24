import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import Classroom from '../models/Classroom';
import { createCrudController } from './crudController';

// Create generic CRUD controller for classrooms
const classroomCrudController = createCrudController(Classroom, 'Classroom');

/**
 * @desc    Get all classrooms with filtering and pagination
 * @route   GET /api/classrooms
 * @access  Private
 */
export const getClassrooms = classroomCrudController.getAll;

/**
 * @desc    Get a single classroom by ID
 * @route   GET /api/classrooms/:id
 * @access  Private
 */
export const getClassroomById = classroomCrudController.getById;

/**
 * @desc    Create a new classroom
 * @route   POST /api/classrooms
 * @access  Private (Admin, Scheduler)
 */
export const createClassroom = async (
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

    await classroomCrudController.create(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a classroom
 * @route   PUT /api/classrooms/:id
 * @access  Private (Admin, Scheduler)
 */
export const updateClassroom = async (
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

    await classroomCrudController.update(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a classroom
 * @route   DELETE /api/classrooms/:id
 * @access  Private (Admin)
 */
export const deleteClassroom = classroomCrudController.delete;

/**
 * @desc    Get classrooms by building
 * @route   GET /api/classrooms/building/:building
 * @access  Private
 */
export const getClassroomsByBuilding = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { building } = req.params;
    
    const classrooms = await Classroom.find({ building });
    
    res.status(200).json({
      success: true,
      count: classrooms.length,
      data: classrooms,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get classrooms by capacity
 * @route   GET /api/classrooms/capacity/:minCapacity
 * @access  Private
 */
export const getClassroomsByCapacity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const minCapacity = parseInt(req.params.minCapacity);
    
    if (isNaN(minCapacity)) {
      res.status(400).json({
        success: false,
        message: 'Invalid capacity value',
      });
      return;
    }
    
    const classrooms = await Classroom.find({ capacity: { $gte: minCapacity } }).sort('capacity');
    
    res.status(200).json({
      success: true,
      count: classrooms.length,
      data: classrooms,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get classrooms by facilities
 * @route   GET /api/classrooms/facilities/:facility
 * @access  Private
 */
export const getClassroomsByFacility = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { facility } = req.params;
    
    const classrooms = await Classroom.find({ facilities: facility });
    
    res.status(200).json({
      success: true,
      count: classrooms.length,
      data: classrooms,
    });
  } catch (error) {
    next(error);
  }
};