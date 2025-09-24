import mongoose, { Document, Schema } from 'mongoose';

// Faculty document interface
export interface IFaculty extends Document {
  name: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  specializations: string[];
  maxWeeklyHours: number;
  joinDate: Date;
  isActive: boolean;
  preferredSubjects?: mongoose.Types.ObjectId[];
  preferences?: {
    preferredDays?: string[];
    preferredTimeSlots?: string[];
    preferredClassrooms?: mongoose.Types.ObjectId[];
  };
  contactNumber?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Faculty schema
const FacultySchema = new Schema<IFaculty>(
  {
    name: {
      type: String,
      required: [true, 'Please add faculty name'],
      trim: true,
      maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    employeeId: {
      type: String,
      required: [true, 'Please add an employee ID'],
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Please add a department'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Please add a designation'],
      trim: true,
    },
    specializations: {
      type: [String],
      default: [],
    },
    maxWeeklyHours: {
      type: Number,
      required: [true, 'Please specify maximum weekly teaching hours'],
      min: [1, 'Weekly hours must be at least 1'],
      max: [40, 'Weekly hours cannot exceed 40'],
    },
    joinDate: {
      type: Date,
      default: Date.now,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    preferredSubjects: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Subject',
      },
    ],
    preferences: {
      preferredDays: {
        type: [String],
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        default: [],
      },
      preferredTimeSlots: {
        type: [String],
        default: [],
      },
      preferredClassrooms: [
        {
          type: Schema.Types.ObjectId,
          ref: 'Classroom',
        },
      ],
    },
    contactNumber: {
      type: String,
      match: [/^\+?[\d\s-]{10,15}$/, 'Please enter a valid phone number'],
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

// Create and export Faculty model
export default mongoose.model<IFaculty>('Faculty', FacultySchema);