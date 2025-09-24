import mongoose from 'mongoose';
import { config } from './config/config';
import { connectDB } from './config/database';

// Test MongoDB integration
async function testMongoDBIntegration() {
  console.log('🔍 Testing MongoDB Integration...\n');
  
  // 1. Configuration Check
  console.log('📋 Configuration:');
  console.log(`   MONGO_URI: ${config.mongoURI}`);
  console.log(`   NODE_ENV: ${config.nodeEnv}`);
  
  // 2. Connection Test
  console.log('\n🔌 Connection Test:');
  try {
    await connectDB();
    
    const connectionState = mongoose.connection.readyState;
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    
    console.log(`   Status: ${states[connectionState]} (${connectionState})`);
    
    if (connectionState === 1) {
      console.log(`   ✅ Connected to: ${mongoose.connection.host}`);
      console.log(`   📁 Database: ${mongoose.connection.name}`);
      
      // 3. Test basic operations
      console.log('\n🧪 Testing Basic Operations:');
      
      // Import a model for testing
      const Classroom = (await import('./models/Classroom')).default;
      
      // Test count operation
      try {
        const count = await Classroom.countDocuments();
        console.log(`   📊 Classroom collection count: ${count}`);
        
        // Test create operation
        const testClassroom = new Classroom({
          name: 'Test Room ' + Date.now(),
          building: 'Test Building',
          floor: 1,
          roomNumber: 'T-001',
          capacity: 30,
          facilities: ['projector'],
          isActive: true
        });
        
        const saved = await testClassroom.save();
        console.log(`   ✅ Created test classroom: ${saved._id}`);
        
        // Test read operation
        const found = await Classroom.findById(saved._id);
        console.log(`   ✅ Retrieved classroom: ${found?.name}`);
        
        // Test delete operation (cleanup)
        await Classroom.findByIdAndDelete(saved._id);
        console.log(`   🧹 Cleaned up test classroom`);
        
        console.log('\n🎉 MongoDB Integration: FULLY WORKING ✅');
        
      } catch (opError) {
        console.log(`   ❌ Database operations failed: ${opError instanceof Error ? opError.message : opError}`);
        console.log('\n⚠️  MongoDB Integration: CONNECTED BUT OPERATIONS FAILING');
      }
      
    } else {
      console.log(`   ❌ Connection failed or incomplete`);
      console.log('\n❌ MongoDB Integration: CONNECTION ISSUES');
    }
    
  } catch (connectError) {
    console.log(`   ❌ Connection failed: ${connectError instanceof Error ? connectError.message : connectError}`);
    console.log('\n❌ MongoDB Integration: NOT CONNECTED');
    console.log('\n🔧 Setup Options:');
    console.log('   1. Install Docker Desktop and run: docker compose up -d mongodb');
    console.log('   2. Install MongoDB locally and ensure it\'s running');
    console.log('   3. Update MONGO_URI in .env file if using remote MongoDB');
  }
  
  // 4. Close connection
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
    console.log('\n🔒 Connection closed');
  }
}

// Run the test
testMongoDBIntegration()
  .then(() => {
    console.log('\n✨ MongoDB Integration Test Complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Test failed:', error);
    process.exit(1);
  });