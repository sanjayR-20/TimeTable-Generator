import { Request, Response, NextFunction } from 'express';
import mongoose, { Model, Document } from 'mongoose';

/**
 * Generic CRUD Controller Class
 * Provides standard CRUD operations for MongoDB models
 */
export class CrudController<T extends Document> {
  constructor(private model: Model<T>, private modelName: string) {}

  /**
   * Get all documents with pagination, filtering, and sorting
   */
  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Pagination
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const startIndex = (page - 1) * limit;

      // Query parameters (excluding pagination params)
      const queryParams: any = { ...req.query };
      const excludeParams = ['page', 'limit', 'sort', 'select', 'populate'];
      excludeParams.forEach((param) => delete queryParams[param]);

      // Create query
      let query = this.model.find(queryParams);

      // Select specific fields
      if (req.query.select) {
        const selectFields = (req.query.select as string).split(',').join(' ');
        query = query.select(selectFields);
      }

      // Sorting
      if (req.query.sort) {
        const sortBy = (req.query.sort as string).split(',').join(' ');
        query = query.sort(sortBy);
      } else {
        query = query.sort('-createdAt');
      }

      // Populate relationships
      if (req.query.populate) {
        const populateFields = (req.query.populate as string).split(',');
        populateFields.forEach((field) => {
          query = query.populate(field);
        });
      }

      // Execute query with pagination
      const total = await this.model.countDocuments(queryParams as any);
      query = query.skip(startIndex).limit(limit);
      const results = await query;

      // Pagination result
      const pagination = {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      };

      res.status(200).json({
        success: true,
        count: results.length,
        pagination,
        data: results,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get a single document by ID
   */
  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid ID format',
        });
        return;
      }

      let query = this.model.findById(id);

      // Handle population if specified
      if (req.query.populate) {
        const populateFields = (req.query.populate as string).split(',');
        populateFields.forEach((field) => {
          query = query.populate(field);
        });
      }

      const document = await query;

      if (!document) {
        res.status(404).json({
          success: false,
          message: `${this.modelName} not found with id of ${id}`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: document,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create a new document
   */
  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const document = await this.model.create(req.body);

      res.status(201).json({
        success: true,
        data: document,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update a document by ID
   */
  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid ID format',
        });
        return;
      }

      const document = await this.model.findByIdAndUpdate(id, req.body, {
        new: true, // Return the updated document
        runValidators: true, // Run model validators
      });

      if (!document) {
        res.status(404).json({
          success: false,
          message: `${this.modelName} not found with id of ${id}`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: document,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete a document by ID
   */
  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          message: 'Invalid ID format',
        });
        return;
      }

      const document = await this.model.findByIdAndDelete(id);

      if (!document) {
        res.status(404).json({
          success: false,
          message: `${this.modelName} not found with id of ${id}`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: `${this.modelName} deleted successfully`,
      });
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Create a new CRUD controller instance
 * @param model Mongoose model
 * @param modelName Display name for the model
 * @returns CRUD controller for the model
 */
export const createCrudController = <T extends Document>(
  model: Model<T>,
  modelName: string
): CrudController<T> => {
  return new CrudController<T>(model, modelName);
};