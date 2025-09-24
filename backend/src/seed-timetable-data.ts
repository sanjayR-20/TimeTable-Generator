import mongoose from 'mongoose';
import Subject from './models/Subject';
import Faculty from './models/Faculty';
import Classroom from './models/Classroom';
import Batch from './models/Batch';
import User from './models/User';
import { connectDB } from './config/database';

const seedTimetableData = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting timetable data seeding...');

    // Clear existing data
    await Subject.deleteMany({});
    await Faculty.deleteMany({});
    await Classroom.deleteMany({});
    await Batch.deleteMany({});

    // Create subjects
    const subjects = await Subject.insertMany([
      {
        code: 'CS301',
        name: 'Data Structures and Algorithms',
        shortName: 'DSA',
        type: 'theory',
        credits: 4,
        hoursPerWeek: 4,
        department: 'Computer Science',
        semester: 3,
      },
      {
        code: 'CS302',
        name: 'Database Management Systems',
        shortName: 'DBMS',
        type: 'theory',
        credits: 4,
        hoursPerWeek: 4,
        department: 'Computer Science',
        semester: 3,
      },
      {
        code: 'CS303',
        name: 'Operating Systems',
        shortName: 'OS',
        type: 'theory',
        credits: 3,
        hoursPerWeek: 3,
        department: 'Computer Science',
        semester: 3,
      },
      {
        code: 'CS304',
        name: 'Computer Networks',
        shortName: 'CN',
        type: 'theory',
        credits: 3,
        hoursPerWeek: 3,
        department: 'Computer Science',
        semester: 3,
      },
      {
        code: 'CS305',
        name: 'DSA Lab',
        shortName: 'DSA-L',
        type: 'practical',
        credits: 2,
        hoursPerWeek: 3,
        department: 'Computer Science',
        semester: 3,
      },
      {
        code: 'CS306',
        name: 'DBMS Lab',
        shortName: 'DBMS-L',
        type: 'practical',
        credits: 2,
        hoursPerWeek: 3,
        department: 'Computer Science',
        semester: 3,
      },
    ]);

    // Create faculty
    const faculties = await Faculty.insertMany([
      {
        name: 'Dr. John Smith',
        email: 'john.smith@college.edu',
        employeeId: 'FAC001',
        department: 'Computer Science',
        designation: 'Professor',
        specializations: ['Data Structures', 'Algorithms'],
        maxWeeklyHours: 20,
        preferredSubjects: [subjects[0]._id, subjects[4]._id],
      },
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@college.edu',
        employeeId: 'FAC002',
        department: 'Computer Science',
        designation: 'Associate Professor',
        specializations: ['Database Systems', 'Data Mining'],
        maxWeeklyHours: 18,
        preferredSubjects: [subjects[1]._id, subjects[5]._id],
      },
      {
        name: 'Dr. Michael Brown',
        email: 'michael.brown@college.edu',
        employeeId: 'FAC003',
        department: 'Computer Science',
        designation: 'Assistant Professor',
        specializations: ['Operating Systems', 'System Programming'],
        maxWeeklyHours: 16,
        preferredSubjects: [subjects[2]._id],
      },
      {
        name: 'Dr. Emily Davis',
        email: 'emily.davis@college.edu',
        employeeId: 'FAC004',
        department: 'Computer Science',
        designation: 'Assistant Professor',
        specializations: ['Computer Networks', 'Network Security'],
        maxWeeklyHours: 16,
        preferredSubjects: [subjects[3]._id],
      },
    ]);

    // Create classrooms
    const classrooms = await Classroom.insertMany([
      {
        name: 'CS-101',
        building: 'Computer Science Block',
        floor: 1,
        roomNumber: '101',
        capacity: 60,
        facilities: ['projector', 'smart_board'],
        department: 'Computer Science',
      },
      {
        name: 'CS-102',
        building: 'Computer Science Block',
        floor: 1,
        roomNumber: '102',
        capacity: 50,
        facilities: ['projector'],
        department: 'Computer Science',
      },
      {
        name: 'CS-Lab1',
        building: 'Computer Science Block',
        floor: 2,
        roomNumber: '201',
        capacity: 30,
        facilities: ['computer_lab', 'projector'],
        department: 'Computer Science',
      },
      {
        name: 'CS-Lab2',
        building: 'Computer Science Block',
        floor: 2,
        roomNumber: '202',
        capacity: 30,
        facilities: ['computer_lab', 'projector'],
        department: 'Computer Science',
      },
    ]);

    // Create batches
    const batches = await Batch.insertMany([
      {
        name: 'CSE-3A',
        department: 'Computer Science',
        academicYear: '2024-2025',
        semester: 3,
        division: 'A',
        strength: 45,
        subjects: subjects.map(s => s._id),
        classTeacher: faculties[0]._id,
      },
      {
        name: 'CSE-3B',
        department: 'Computer Science',
        academicYear: '2024-2025',
        semester: 3,
        division: 'B',
        strength: 42,
        subjects: subjects.map(s => s._id),
        classTeacher: faculties[1]._id,
      },
    ]);

    console.log('✅ Timetable data seeded successfully!');
    console.log(`📚 Created ${subjects.length} subjects`);
    console.log(`👨‍🏫 Created ${faculties.length} faculty members`);
    console.log(`🏫 Created ${classrooms.length} classrooms`);
    console.log(`🎓 Created ${batches.length} batches`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding timetable data:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedTimetableData();
}

export default seedTimetableData;