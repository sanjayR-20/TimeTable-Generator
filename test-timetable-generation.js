const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testTimetableGeneration() {
  try {
    console.log('🧪 Testing Timetable Generation...');
    
    // First, login to get token
    console.log('1. Logging in...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@college.edu',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Login successful');
    
    // Test timetable generation
    console.log('2. Generating timetables...');
    const generationResponse = await axios.post(`${API_BASE}/schedules/generate`, {
      department: 'Computer Science',
      semester: 3,
      academicYear: '2024-2025',
      numberOfSolutions: 2,
      constraints: {
        maxHoursPerDay: 8,
        maxConsecutiveHours: 4,
        startTime: '09:00',
        endTime: '17:00',
        workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        breakDuration: 60,
        roomCapacityLimits: true,
        conflictResolution: 'flexible',
        facultyAvailability: {}
      }
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Timetables generated successfully!');
    console.log(`📊 Generated ${generationResponse.data.count} solutions`);
    
    // Test fetching a specific schedule
    if (generationResponse.data.data.length > 0) {
      const scheduleId = generationResponse.data.data[0]._id;
      console.log('3. Fetching generated schedule...');
      
      const scheduleResponse = await axios.get(`${API_BASE}/schedules/${scheduleId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log('✅ Schedule fetched successfully!');
      console.log(`📅 Schedule: ${scheduleResponse.data.data.name}`);
      console.log(`🎯 Time slots: ${scheduleResponse.data.data.timeSlots.length}`);
    }
    
    console.log('🎉 All tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testTimetableGeneration();