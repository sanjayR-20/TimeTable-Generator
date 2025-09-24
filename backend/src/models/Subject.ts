import mongoose, { Document, Schema } from 'mongoose';

// Subject type enum
export enum SubjectType {
  THEORY = 'theory',
  PRACTICAL = 'practical',
  TUTORIAL = 'tutorial',
  SEMINAR = 'seminar',
  PROJECT = 'project'
}

// Subject document interface
export interface ISubject extends Document {
  code: string;
  name: string;
  shortName: string;
  type: SubjectType;
  credits: number;
  hoursPerWeek: number;
  department: string;
  semester: number;
  description?: string;
  prerequisites?: mongoose.Types.ObjectId[];
  corequisites?: mongoose.Types.ObjectId[];
  continuousBlocks?: number;
  specialRequirements?: string[];
  isElective: boolean;
  electiveGroup?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Subject schema
const SubjectSchema = new Schema<ISubject>(
  {
    code: {
      type: String,
      required: [true, 'Please add a subject code'],
      unique: true,
      trim: true,
      maxlength: [20, 'Subject code cannot be more than 20 characters'],
    },
    name: {
      type: String,
      required: [true, 'Please add a subject name'],
      trim: true,
      maxlength: [200, 'Subject name cannot be more than 200 characters'],
    },
    shortName: {
      type: String,
      required: [true, 'Please add a short name'],
      trim: true,
      maxlength: [10, 'Short name cannot be more than 10 characters'],
    },
    type: {
      type: String,
      enum: Object.values(SubjectType),
      default: SubjectType.THEORY,
    },
    credits: {
      type: Number,
      required: [true, 'Please add credits value'],
      min: [0, 'Credits cannot be negative'],
    },
    hoursPerWeek: {
      type: Number,
      required: [true, 'Please add weekly teaching hours'],
      min: [1, 'Weekly hours must be at least 1'],
    },
    department: {
      type: String,
      required: [true, 'Please add a department'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Please add a semester number'],
      min: [1, 'Semester must be at least 1'],
    },
    description: {
      type: String,
      trim: true,
    },
    prerequisites: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Subject',
      },
    ],
    corequisites: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Subject',
      },
    ],
    continuousBlocks: {
      type: Number,
      default: 1,
      min: [1, 'Continuous blocks must be at least 1'],
      max: [4, 'Continuous blocks cannot exceed 4'],
    },
    specialRequirements: {
      type: [String],
      default: [],
    },
    isElective: {
      type: Boolean,
      default: false,
    },
    electiveGroup: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create and export Subject model
export default mongoose.model<ISubject>('Subject', SubjectSchema);