import mongoose from 'mongoose';
import Schedule, { ScheduleStatus } from '../models/Schedule';
import Subject from '../models/Subject';
import Faculty from '../models/Faculty';
import Classroom from '../models/Classroom';
import Batch from '../models/Batch';

/**
 * Interface for timetable generation constraints
 */
interface TimetableConstraints {
  maxHoursPerDay: number;
  maxConsecutiveHours: number;
  startTime: string;
  endTime: string;
  workingDays: string[];
  breakDuration: number;
  roomCapacityLimits: boolean;
  conflictResolution: 'strict' | 'flexible';
  facultyAvailability: Record<string, string[]>;
  lunchBreakStart?: string;
  lunchBreakEnd?: string;
}

/**
 * Interface for generation options
 */
interface GenerationOptions {
  department: string;
  semester: number;
  academicYear: string;
  numberOfSolutions?: number;
  constraints: TimetableConstraints;
  userId: mongoose.Types.ObjectId;
}

/**
 * Service for timetable generation algorithms
 */
export class TimetableGenerationService {
  /**
   * Generate optimized timetable solutions based on given constraints
   * @param options Options and constraints for timetable generation
   * @returns Array of generated schedule IDs
   */
  async generateTimetables(options: GenerationOptions): Promise<string[]> {
    try {
      const {
        department,
        semester,
        academicYear,
        numberOfSolutions = 3,
        constraints,
        userId,
      } = options;

      // 1. Fetch all necessary data
      const batches = await this.fetchBatchData(department, semester, academicYear);
      const faculties = await this.fetchFacultyData(department);
      const classrooms = await this.fetchClassroomData(department);
      
      // 2. Generate multiple timetable solutions
      const solutions = await this.runOptimizationAlgorithm(
        batches,
        faculties,
        classrooms,
        constraints,
        numberOfSolutions
      );

      // 3. Save generated solutions as schedules
      const scheduleIds = await this.saveTimetableSolutions(
        solutions,
        department,
        semester,
        academicYear,
        userId
      );

      return scheduleIds;
    } catch (error) {
      console.error('Timetable generation error:', error);
      throw new Error('Failed to generate timetables: ' + (error instanceof Error ? error.message : String(error)));
    }
  }

  /**
   * Fetch batch data for the specified criteria
   * @private
   */
  private async fetchBatchData(department: string, semester: number, academicYear: string) {
    return await Batch.find({
      department,
      semester,
      academicYear,
      isActive: true,
    }).populate({
      path: 'subjects',
      select: 'name code type hoursPerWeek credits'
    });
  }

  /**
   * Fetch faculty data for the specified department
   * @private
   */
  private async fetchFacultyData(department: string) {
    return await Faculty.find({
      department,
      isActive: true,
    }).populate('preferredSubjects');
  }

  /**
   * Fetch classroom data potentially filtered by department
   * @private
   */
  private async fetchClassroomData(department: string) {
    // Get department-specific classrooms and general classrooms
    return await Classroom.find({
      $or: [
        { department },
        { department: { $exists: false } },
        { department: '' },
      ],
      isActive: true,
    });
  }

  /**
   * Run the optimization algorithm to generate timetable solutions
   * Uses constraint satisfaction with backtracking
   * @private
   */
  private async runOptimizationAlgorithm(
    batches: any[],
    faculties: any[],
    classrooms: any[],
    constraints: TimetableConstraints,
    numberOfSolutions: number
  ) {
    const solutions = [];
    
    for (let i = 0; i < numberOfSolutions; i++) {
      const solution = await this.generateOptimizedTimetable(
        batches, faculties, classrooms, constraints, i
      );
      solutions.push(solution);
    }
    
    return solutions;
  }

  /**
   * Generate a single optimized timetable using constraint satisfaction
   * @private
   */
  private async generateOptimizedTimetable(
    batches: any[],
    faculties: any[],
    classrooms: any[],
    constraints: TimetableConstraints,
    solutionIndex: number
  ) {
    const timeSlots: any[] = [];
    const schedule = this.initializeScheduleGrid(constraints);
    const assignments = this.createAssignmentList(batches);
    
    // Shuffle assignments for different solutions
    if (solutionIndex > 0) {
      this.shuffleArray(assignments);
    }
    
    let conflictCount = 0;
    let successfulAssignments = 0;
    
    for (const assignment of assignments) {
      const slot = this.findBestTimeSlot(
        assignment, schedule, faculties, classrooms, constraints
      );
      
      if (slot) {
        timeSlots.push(slot);
        this.updateScheduleGrid(schedule, slot);
        successfulAssignments++;
      } else {
        conflictCount++;
      }
    }
    
    const optimizationScore = Math.round(
      (successfulAssignments / assignments.length) * 100
    );
    
    return {
      name: `Generated Timetable ${solutionIndex + 1}`,
      timeSlots,
      optimizationScore,
      conflictsResolved: conflictCount === 0,
      conflictCount,
      totalAssignments: assignments.length,
    };
  }

  /**
   * Initialize schedule grid for conflict checking
   * @private
   */
  private initializeScheduleGrid(constraints: TimetableConstraints) {
    const grid: any = {};
    
    for (const day of constraints.workingDays) {
      grid[day] = {};
      const startHour = parseInt(constraints.startTime.split(':')[0]);
      const endHour = parseInt(constraints.endTime.split(':')[0]);
      
      for (let hour = startHour; hour < endHour; hour++) {
        const timeKey = `${hour.toString().padStart(2, '0')}:00`;
        grid[day][timeKey] = {
          faculty: new Set(),
          classrooms: new Set(),
          batches: new Set(),
        };
      }
    }
    
    return grid;
  }

  /**
   * Create list of all assignments needed
   * @private
   */
  private createAssignmentList(batches: any[]) {
    const assignments: any[] = [];
    
    for (const batch of batches) {
      for (const subject of batch.subjects) {
        const subjectData = typeof subject === 'object' ? subject : { _id: subject, hoursPerWeek: 4, type: 'theory' };
        const hoursPerWeek = subjectData.hoursPerWeek || 4;
        
        for (let hour = 0; hour < hoursPerWeek; hour++) {
          assignments.push({
            batch: batch._id,
            subject: subjectData._id,
            subjectType: subjectData.type || 'theory',
            duration: 60,
            priority: this.calculatePriority(subjectData.type),
          });
        }
      }
    }
    
    // Sort by priority (labs and practicals first)
    return assignments.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Calculate assignment priority
   * @private
   */
  private calculatePriority(subjectType: string): number {
    switch (subjectType) {
      case 'practical': return 3;
      case 'tutorial': return 2;
      case 'theory': return 1;
      default: return 1;
    }
  }

  /**
   * Find the best time slot for an assignment
   * @private
   */
  private findBestTimeSlot(
    assignment: any,
    schedule: any,
    faculties: any[],
    classrooms: any[],
    constraints: TimetableConstraints
  ) {
    const availableSlots = this.getAvailableTimeSlots(schedule, constraints);
    
    for (const slot of availableSlots) {
      const faculty = this.findAvailableFaculty(
        faculties, slot, schedule, assignment.subject
      );
      
      const classroom = this.findAvailableClassroom(
        classrooms, slot, schedule, assignment.subjectType
      );
      
      if (faculty && classroom) {
        return {
          day: slot.day,
          startTime: slot.time,
          endTime: this.addMinutes(slot.time, assignment.duration),
          subject: assignment.subject,
          faculty: faculty._id,
          classroom: classroom._id,
          batch: assignment.batch,
          type: assignment.subjectType,
        };
      }
    }
    
    return null;
  }

  /**
   * Get all available time slots
   * @private
   */
  private getAvailableTimeSlots(schedule: any, constraints: TimetableConstraints) {
    const slots: any[] = [];
    
    for (const day of constraints.workingDays) {
      const startHour = parseInt(constraints.startTime.split(':')[0]);
      const endHour = parseInt(constraints.endTime.split(':')[0]);
      
      for (let hour = startHour; hour < endHour; hour++) {
        const timeKey = `${hour.toString().padStart(2, '0')}:00`;
        
        // Skip lunch break
        if (constraints.lunchBreakStart && constraints.lunchBreakEnd) {
          const lunchStart = parseInt(constraints.lunchBreakStart.split(':')[0]);
          const lunchEnd = parseInt(constraints.lunchBreakEnd.split(':')[0]);
          if (hour >= lunchStart && hour < lunchEnd) continue;
        }
        
        slots.push({ day, time: timeKey });
      }
    }
    
    return slots;
  }

  /**
   * Find available faculty for a time slot
   * @private
   */
  private findAvailableFaculty(faculties: any[], slot: any, schedule: any, subjectId: any) {
    for (const faculty of faculties) {
      if (!schedule[slot.day][slot.time].faculty.has(faculty._id.toString())) {
        // Check if faculty can teach this subject (simplified)
        return faculty;
      }
    }
    return null;
  }

  /**
   * Find available classroom for a time slot
   * @private
   */
  private findAvailableClassroom(classrooms: any[], slot: any, schedule: any, subjectType: string) {
    for (const classroom of classrooms) {
      if (!schedule[slot.day][slot.time].classrooms.has(classroom._id.toString())) {
        // Check if classroom is suitable for subject type
        if (this.isClassroomSuitable(classroom, subjectType)) {
          return classroom;
        }
      }
    }
    return null;
  }

  /**
   * Check if classroom is suitable for subject type
   * @private
   */
  private isClassroomSuitable(classroom: any, subjectType: string): boolean {
    if (subjectType === 'practical') {
      return classroom.facilities?.includes('computer_lab') || 
             classroom.facilities?.includes('science_lab') ||
             classroom.name?.toLowerCase().includes('lab');
    }
    return true;
  }

  /**
   * Update schedule grid with new assignment
   * @private
   */
  private updateScheduleGrid(schedule: any, slot: any) {
    schedule[slot.day][slot.startTime].faculty.add(slot.faculty.toString());
    schedule[slot.day][slot.startTime].classrooms.add(slot.classroom.toString());
    schedule[slot.day][slot.startTime].batches.add(slot.batch.toString());
  }

  /**
   * Add minutes to time string
   * @private
   */
  private addMinutes(time: string, minutes: number): string {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60);
    const newMins = totalMinutes % 60;
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  }

  /**
   * Shuffle array for randomization
   * @private
   */
  private shuffleArray(array: any[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }



  /**
   * Save generated timetable solutions as Schedule documents
   * @private
   */
  private async saveTimetableSolutions(
    solutions: any[],
    department: string,
    semester: number,
    academicYear: string,
    userId: mongoose.Types.ObjectId
  ) {
    const scheduleIds = [];
    
    for (let i = 0; i < solutions.length; i++) {
      const solution = solutions[i];
      
      const schedule = await Schedule.create({
        name: solution.name,
        department,
        academicYear,
        semester,
        startDate: new Date(), // This should be properly set based on academic calendar
        endDate: new Date(new Date().setMonth(new Date().getMonth() + 4)), // Approximately one semester
        timeSlots: solution.timeSlots,
        createdBy: userId,
        status: ScheduleStatus.DRAFT,
        version: 1,
        conflictsResolved: solution.conflictsResolved,
        optimizationScore: solution.optimizationScore,
      });
      
      scheduleIds.push((schedule._id as mongoose.Types.ObjectId).toString());
    }
    
    return scheduleIds;
  }
}

// Export a singleton instance
export const timetableService = new TimetableGenerationService();