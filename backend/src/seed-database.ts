import mongoose from 'mongoose';
import { config } from './config/config';
import { connectDB } from './config/database';
import Classroom from './models/Classroom';
import Faculty from './models/Faculty';
import Subject from './models/Subject';
import Batch from './models/Batch';
import User from './models/User';
import bcrypt from 'bcryptjs';

// Sample data
const sampleClassrooms = [
  {
    name: 'Room A-101',
    building: 'Academic Block A',
    floor: 1,
    roomNumber: 'A-101',
    capacity: 60,
    facilities: ['projector', 'smart_board'],
    isActive: true,
    department: 'Computer Science'
  },
  {
    name: 'Room A-102',
    building: 'Academic Block A', 
    floor: 1,
    roomNumber: 'A-102',
    capacity: 40,
    facilities: ['projector'],
    isActive: true,
    department: 'Computer Science'
  },
  {
    name: 'Lab B-201',
    building: 'Academic Block B',
    floor: 2,
    roomNumber: 'B-201',
    capacity: 30,
    facilities: ['computer_lab', 'projector'],
    isActive: true,
    department: 'Computer Science'
  }
];

const sampleFaculties = [
  {
    name: 'Dr. John Smith',
    email: 'john.smith@college.edu',
    employeeId: 'FAC001',
    department: 'Computer Science',
    designation: 'Professor',
    specializations: ['Software Engineering', 'Web Development'],
    maxWeeklyHours: 18,
    contactNumber: '+1234567890',
    isActive: true,
    preferences: {
      preferredDays: ['Monday', 'Tuesday', 'Wednesday'],
      preferredTimeSlots: ['09:00-10:00', '10:00-11:00']
    }
  },
  {
    name: 'Prof. Sarah Johnson',
    email: 'sarah.johnson@college.edu',
    employeeId: 'FAC002',
    department: 'Computer Science',
    designation: 'Associate Professor',
    specializations: ['Data Structures', 'Algorithms'],
    maxWeeklyHours: 20,
    contactNumber: '+1234567891',
    isActive: true,
    preferences: {
      preferredDays: ['Tuesday', 'Wednesday', 'Thursday'],
      preferredTimeSlots: ['11:00-12:00', '12:00-13:00']
    }
  },
  {
    name: 'Dr. Michael Brown',
    email: 'michael.brown@college.edu',
    employeeId: 'FAC003',
    department: 'Computer Science',
    designation: 'Professor',
    specializations: ['Database Management', 'Data Mining'],
    maxWeeklyHours: 16,
    contactNumber: '+1234567892',
    isActive: true,
    preferences: {
      preferredDays: ['Monday', 'Wednesday', 'Friday'],
      preferredTimeSlots: ['14:00-15:00', '15:00-16:00']
    }
  }
];

const sampleSubjects = [
  {
    code: 'CS201',
    name: 'Data Structures and Algorithms',
    shortName: 'DSA',
    type: 'theory',
    credits: 4,
    hoursPerWeek: 4,
    department: 'Computer Science',
    semester: 3,
    description: 'Introduction to data structures and algorithm design',
    isElective: false,
    isActive: true
  },
  {
    code: 'CS301',
    name: 'Database Management Systems',
    shortName: 'DBMS',
    type: 'theory',
    credits: 4,
    hoursPerWeek: 4,
    department: 'Computer Science',
    semester: 5,
    description: 'Fundamentals of database design and management',
    isElective: false,
    isActive: true
  },
  {
    code: 'CS202',
    name: 'Programming Lab',
    shortName: 'PROG-LAB',
    type: 'practical',
    credits: 2,
    hoursPerWeek: 3,
    department: 'Computer Science',
    semester: 3,
    description: 'Hands-on programming exercises',
    continuousBlocks: 2,
    specialRequirements: ['computer_lab'],
    isElective: false,
    isActive: true
  }
];

const sampleBatches = [
  {
    name: 'CSE-2022-A',
    course: 'Computer Science Engineering',
    year: 3,
    semester: 5,
    section: 'A',
    strength: 60,
    classRepresentative: 'John Doe',
    isActive: true,
    department: 'Computer Science',
    academicYear: '2024-2025'
  },
  {
    name: 'CSE-2022-B',
    course: 'Computer Science Engineering',
    year: 3,
    semester: 5,
    section: 'B',
    strength: 55,
    classRepresentative: 'Jane Smith',
    isActive: true,
    department: 'Computer Science',
    academicYear: '2024-2025'
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Connect to database
    await connectDB();
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await Promise.all([
      Classroom.deleteMany({}),
      Faculty.deleteMany({}),
      Subject.deleteMany({}),
      Batch.deleteMany({}),
      User.deleteMany({})
    ]);
    console.log('✅ Existing data cleared\n');

    // Create admin user
    console.log('👤 Creating admin user...');
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@college.edu',
      password: 'admin123', // Let the pre-save middleware handle hashing
      role: 'admin',
      isActive: true
    });
    console.log(`✅ Created admin user: ${adminUser.email}\n`);

    // Seed classrooms
    console.log('🏛️  Seeding classrooms...');
    const createdClassrooms = await Classroom.insertMany(sampleClassrooms);
    console.log(`✅ Created ${createdClassrooms.length} classrooms\n`);

    // Seed faculties
    console.log('👨‍🏫 Seeding faculties...');
    const createdFaculties = await Faculty.insertMany(sampleFaculties);
    console.log(`✅ Created ${createdFaculties.length} faculties\n`);

    // Seed subjects
    console.log('📚 Seeding subjects...');
    const createdSubjects = await Subject.insertMany(sampleSubjects);
    console.log(`✅ Created ${createdSubjects.length} subjects\n`);

    // Seed batches
    console.log('👥 Seeding batches...');
    const createdBatches = await Batch.insertMany(sampleBatches);
    console.log(`✅ Created ${createdBatches.length} batches\n`);

    // Display summary
    console.log('📊 Database Seeding Summary:');
    console.log(`   👤 Users: ${1}`);
    console.log(`   🏛️  Classrooms: ${createdClassrooms.length}`);
    console.log(`   👨‍🏫 Faculties: ${createdFaculties.length}`);
    console.log(`   📚 Subjects: ${createdSubjects.length}`);
    console.log(`   👥 Batches: ${createdBatches.length}`);
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n🔑 Admin Login Credentials:');
    console.log('   Email: admin@college.edu');
    console.log('   Password: admin123');

  } catch (error) {
    console.error('❌ Database seeding failed:', error);
  } finally {
    // Close connection
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('\n🔒 Database connection closed');
    }
    process.exit(0);
  }
}

// Run seeding
seedDatabase();