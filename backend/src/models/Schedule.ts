import mongoose, { Document, Schema } from 'mongoose';

// Schedule status enum
export enum ScheduleStatus {
  DRAFT = 'draft',
  PENDING_REVIEW = 'pending_review',
  APPROVED = 'approved',
  PUBLISHED = 'published',
  REJECTED = 'rejected'
}

// Time slot interface
export interface ITimeSlot {
  day: string;
  startTime: string;
  endTime: string;
  subject: mongoose.Types.ObjectId;
  faculty: mongoose.Types.ObjectId;
  classroom: mongoose.Types.ObjectId;
  batch: mongoose.Types.ObjectId;
  type: string;
}

// Schedule document interface
export interface ISchedule extends Document {
  name: string;
  department: string;
  academicYear: string;
  semester: number;
  startDate: Date;
  endDate: Date;
  timeSlots: ITimeSlot[];
  createdBy: mongoose.Types.ObjectId;
  reviewedBy?: mongoose.Types.ObjectId;
  approvedBy?: mongoose.Types.ObjectId;
  status: ScheduleStatus;
  version: number;
  previousVersion?: mongoose.Types.ObjectId;
  isActive: boolean;
  reviewComments?: string;
  conflictsResolved: boolean;
  optimizationScore?: number;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Time slot schema
const TimeSlotSchema = new Schema({
  day: {
    type: String,
    required: [true, 'Please specify a day'],
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  startTime: {
    type: String,
    required: [true, 'Please specify a start time'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time format (e.g., 09:30)'],
  },
  endTime: {
    type: String,
    required: [true, 'Please specify an end time'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time format (e.g., 11:00)'],
  },
  subject: {
    type: Schema.Types.ObjectId,
    ref: 'Subject',
    required: [true, 'Please specify a subject'],
  },
  faculty: {
    type: Schema.Types.ObjectId,
    ref: 'Faculty',
    required: [true, 'Please specify a faculty member'],
  },
  classroom: {
    type: Schema.Types.ObjectId,
    ref: 'Classroom',
    required: [true, 'Please specify a classroom'],
  },
  batch: {
    type: Schema.Types.ObjectId,
    ref: 'Batch',
    required: [true, 'Please specify a batch'],
  },
  type: {
    type: String,
    enum: ['regular', 'makeup', 'exam', 'lab', 'tutorial'],
    default: 'regular',
  },
});

// Schedule schema
const ScheduleSchema = new Schema<ISchedule>(
  {
    name: {
      type: String,
      required: [true, 'Please add a schedule name'],
      trim: true,
      maxlength: [200, 'Schedule name cannot be more than 200 characters'],
    },
    department: {
      type: String,
      required: [true, 'Please add a department'],
      trim: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Please add an academic year'],
      trim: true,
      match: [/^\d{4}-\d{4}$/, 'Please enter a valid academic year format (e.g., 2023-2024)'],
    },
    semester: {
      type: Number,
      required: [true, 'Please add a semester number'],
      min: [1, 'Semester must be at least 1'],
    },
    startDate: {
      type: Date,
      required: [true, 'Please add a start date'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please add an end date'],
    },
    timeSlots: [TimeSlotSchema],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please specify the user who created this schedule'],
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    status: {
      type: String,
      enum: Object.values(ScheduleStatus),
      default: ScheduleStatus.DRAFT,
    },
    version: {
      type: Number,
      default: 1,
    },
    previousVersion: {
      type: Schema.Types.ObjectId,
      ref: 'Schedule',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    reviewComments: {
      type: String,
      trim: true,
    },
    conflictsResolved: {
      type: Boolean,
      default: false,
    },
    optimizationScore: {
      type: Number,
      min: [0, 'Score cannot be negative'],
      max: [100, 'Score cannot exceed 100'],
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Validate that endDate is after startDate
ScheduleSchema.pre('validate', function (next) {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date must be after start date');
  }
  next();
});

// Create and export Schedule model
export default mongoose.model<ISchedule>('Schedule', ScheduleSchema);