const axios = require('axios');

async function testLogin() {
  try {
    console.log('Testing login with admin credentials...');
    console.log('Making request to: http://localhost:5000/api/auth/login');
    
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@college.edu',
      password: 'admin123'
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log('Success!');
    console.log('Status:', response.status);
    console.log('Response data:', response.data);
  } catch (error) {
    console.log('Error occurred:');
    console.log('Error message:', error.message);
    console.log('Error code:', error.code);
    console.log('Error status:', error.response?.status);
    console.log('Error data:', error.response?.data);
    console.log('Request data:', error.config?.data);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('Connection refused - server might not be running on port 5000');
    }
  }
}

// Also test if server is reachable
async function testConnection() {
  try {
    console.log('\nTesting basic connection to server...');
    const response = await axios.get('http://localhost:5000', {
      timeout: 5000
    });
    console.log('Server is reachable');
  } catch (error) {
    console.log('Server not reachable:', error.message);
  }
}

testConnection().then(() => testLogin());