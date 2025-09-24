import mongoose, { Document, Schema } from 'mongoose';

// Batch document interface
export interface IBatch extends Document {
  name: string;
  department: string;
  academicYear: string;
  semester: number;
  division?: string;
  strength: number;
  subjects: mongoose.Types.ObjectId[];
  classTeacher?: mongoose.Types.ObjectId;
  isActive: boolean;
  startDate?: Date;
  endDate?: Date;
  specialNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Batch schema
const BatchSchema = new Schema<IBatch>(
  {
    name: {
      type: String,
      required: [true, 'Please add a batch name'],
      trim: true,
      unique: true,
      maxlength: [100, 'Batch name cannot be more than 100 characters'],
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
      max: [10, 'Semester cannot exceed 10'],
    },
    division: {
      type: String,
      trim: true,
      maxlength: [10, 'Division cannot be more than 10 characters'],
    },
    strength: {
      type: Number,
      required: [true, 'Please add batch strength'],
      min: [1, 'Batch strength must be at least 1'],
    },
    subjects: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Subject',
        required: true,
      },
    ],
    classTeacher: {
      type: Schema.Types.ObjectId,
      ref: 'Faculty',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    specialNotes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Validate that endDate is after startDate
BatchSchema.pre('validate', function (next) {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date must be after start date');
  }
  next();
});

// Create and export Batch model
export default mongoose.model<IBatch>('Batch', BatchSchema);