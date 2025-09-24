// MongoDB initialization script for College Timetable Pro
print('Starting database initialization...');

// Switch to the application database
db = db.getSiblingDB('college-timetable-pro');

// Create collections with initial data
print('Creating collections...');

// Users collection
db.users.insertMany([
  {
    _id: ObjectId(),
    name: "Admin User",
    email: "admin@college.edu",
    password: "$2b$12$LQv3c1yqBw2uOuV7a6GzJeJJJ1YBL9xVZ7XxJ8Q5J9Z6k7F5j8k9l0", // password: admin123
    role: "admin",
    department: "Administration",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId(),
    name: "Scheduler User",
    email: "scheduler@college.edu",
    password: "$2b$12$LQv3c1yqBw2uOuV7a6GzJeJJJ1YBL9xVZ7XxJ8Q5J9Z6k7F5j8k9l0", // password: admin123
    role: "scheduler",
    department: "Academic Affairs",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId(),
    name: "Faculty User",
    email: "faculty@college.edu",
    password: "$2b$12$LQv3c1yqBw2uOuV7a6GzJeJJJ1YBL9xVZ7XxJ8Q5J9Z6k7F5j8k9l0", // password: admin123
    role: "faculty",
    department: "Computer Science",
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Classrooms collection
db.classrooms.insertMany([
  {
    _id: ObjectId(),
    name: "CS-101",
    building: "Computer Science Building",
    floor: 1,
    capacity: 60,
    type: "lecture",
    equipment: ["projector", "computer", "whiteboard", "ac"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId(),
    name: "CS-Lab-A",
    building: "Computer Science Building",
    floor: 2,
    capacity: 30,
    type: "lab",
    equipment: ["computers", "projector", "whiteboard", "ac"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId(),
    name: "Math-201",
    building: "Mathematics Building",
    floor: 2,
    capacity: 50,
    type: "lecture",
    equipment: ["projector", "whiteboard", "ac"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Subjects collection
db.subjects.insertMany([
  {
    _id: ObjectId(),
    name: "Data Structures and Algorithms",
    code: "CS301",
    department: "Computer Science",
    credits: 4,
    type: "core",
    semester: 3,
    prerequisites: ["CS201"],
    description: "Fundamental data structures and algorithms",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId(),
    name: "Database Management Systems",
    code: "CS401",
    department: "Computer Science",
    credits: 3,
    type: "core",
    semester: 4,
    prerequisites: ["CS301"],
    description: "Database design and management",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId(),
    name: "Mathematics III",
    code: "MATH301",
    department: "Mathematics",
    credits: 3,
    type: "core",
    semester: 3,
    prerequisites: ["MATH201"],
    description: "Advanced mathematical concepts",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Faculty collection
db.faculties.insertMany([
  {
    _id: ObjectId(),
    name: "Dr. John Smith",
    email: "john.smith@college.edu",
    employeeId: "EMP001",
    department: "Computer Science",
    designation: "Professor",
    experience: 15,
    qualifications: ["Ph.D. Computer Science", "M.Tech Computer Science"],
    specializations: ["Algorithms", "Data Structures", "Machine Learning"],
    subjects: ["CS301", "CS401"],
    availability: {
      monday: ["09:00-11:00", "14:00-16:00"],
      tuesday: ["10:00-12:00", "15:00-17:00"],
      wednesday: ["09:00-11:00", "14:00-16:00"],
      thursday: ["10:00-12:00", "15:00-17:00"],
      friday: ["09:00-11:00", "14:00-16:00"]
    },
    maxHoursPerWeek: 20,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId(),
    name: "Dr. Emily Johnson",
    email: "emily.johnson@college.edu",
    employeeId: "EMP002",
    department: "Mathematics",
    designation: "Associate Professor",
    experience: 10,
    qualifications: ["Ph.D. Mathematics", "M.Sc. Mathematics"],
    specializations: ["Calculus", "Linear Algebra", "Statistics"],
    subjects: ["MATH301"],
    availability: {
      monday: ["09:00-12:00", "14:00-17:00"],
      tuesday: ["10:00-13:00", "15:00-18:00"],
      wednesday: ["09:00-12:00", "14:00-17:00"],
      thursday: ["10:00-13:00", "15:00-18:00"],
      friday: ["09:00-12:00", "14:00-17:00"]
    },
    maxHoursPerWeek: 18,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Batches collection
db.batches.insertMany([
  {
    _id: ObjectId(),
    name: "CS-2024-A",
    department: "Computer Science",
    year: 2024,
    semester: 3,
    section: "A",
    studentCount: 55,
    coordinator: "Dr. John Smith",
    subjects: ["CS301", "CS401", "MATH301"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: ObjectId(),
    name: "CS-2024-B",
    department: "Computer Science",
    year: 2024,
    semester: 3,
    section: "B",
    studentCount: 52,
    coordinator: "Dr. John Smith",
    subjects: ["CS301", "CS401", "MATH301"],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Create indexes for better performance
print('Creating indexes...');

db.users.createIndex({ email: 1 }, { unique: true });
db.classrooms.createIndex({ name: 1 }, { unique: true });
db.subjects.createIndex({ code: 1 }, { unique: true });
db.faculties.createIndex({ employeeId: 1 }, { unique: true });
db.faculties.createIndex({ email: 1 }, { unique: true });
db.batches.createIndex({ name: 1 }, { unique: true });

print('Database initialization completed successfully!');