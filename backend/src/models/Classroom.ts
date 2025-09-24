import mongoose, { Document, Schema } from 'mongoose';

// Define classroom facility types
export enum ClassroomFacilityType {
  PROJECTOR = 'projector',
  COMPUTER_LAB = 'computer_lab',
  SCIENCE_LAB = 'science_lab',
  WORKSHOP = 'workshop',
  SEMINAR_HALL = 'seminar_hall',
  SMART_BOARD = 'smart_board',
  AIR_CONDITIONING = 'air_conditioning',
}

// Classroom document interface
export interface IClassroom extends Document {
  name: string;
  building: string;
  floor: number;
  roomNumber: string;
  capacity: number;
  facilities: ClassroomFacilityType[];
  isActive: boolean;
  department?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Classroom schema
const ClassroomSchema = new Schema<IClassroom>(
  {
    name: {
      type: String,
      required: [true, 'Please add a classroom name'],
      trim: true,
      unique: true,
      maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    building: {
      type: String,
      required: [true, 'Please add a building name'],
      trim: true,
      maxlength: [50, 'Building name cannot be more than 50 characters'],
    },
    floor: {
      type: Number,
      required: [true, 'Please add a floor number'],
      min: [0, 'Floor number cannot be negative'],
    },
    roomNumber: {
      type: String,
      required: [true, 'Please add a room number'],
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Please add room capacity'],
      min: [1, 'Capacity must be at least 1'],
    },
    facilities: {
      type: [String],
      enum: Object.values(ClassroomFacilityType),
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    department: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create and export Classroom model
export default mongoose.model<IClassroom>('Classroom', ClassroomSchema);