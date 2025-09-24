const axios = require('axios');

async function testTimetableGeneration() {
  try {
    console.log('Testing timetable generation...');
    
    // First login to get a token
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@college.edu',
      password: 'admin123'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    const token = loginResponse.data.token;
    console.log('Login successful, got token');
    
    // Now test timetable generation
    const generationData = {
      department: 'Computer Science',
      semester: 1,
      academicYear: '2024-2025',
      numberOfSolutions: 3,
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
    };
    
    const response = await axios.post('http://localhost:5000/api/schedules/generate', generationData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Success!');
    console.log('Status:', response.status);
    console.log('Response data:', response.data);
  } catch (error) {
    console.log('Error occurred:');
    console.log('Error status:', error.response?.status);
    console.log('Error data:', error.response?.data);
    console.log('Request data:', JSON.stringify(error.config?.data, null, 2));
  }
}

testTimetableGeneration();