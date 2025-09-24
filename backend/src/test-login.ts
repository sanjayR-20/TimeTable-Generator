import mongoose from 'mongoose';
import { config } from './config/config';
import { connectDB } from './config/database';
import User from './models/User';
import bcrypt from 'bcryptjs';

async function testLogin() {
  try {
    console.log('🔍 Testing login functionality...\n');

    // Connect to database
    await connectDB();
    console.log('✅ Connected to MongoDB\n');

    // Find admin user
    const adminUser = await User.findOne({ email: 'admin@college.edu' }).select('+password');
    
    if (!adminUser) {
      console.log('❌ Admin user not found in database');
      return;
    }

    console.log('👤 Admin user found:');
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Name: ${adminUser.name}`);
    console.log(`   Role: ${adminUser.role}`);
    console.log(`   Password Hash: ${adminUser.password.substring(0, 20)}...`);

    // Test password matching
    const testPassword = 'admin123';
    console.log(`\n🔐 Testing password: "${testPassword}"`);
    
    const isMatch = await adminUser.matchPassword(testPassword);
    console.log(`   Password match result: ${isMatch ? '✅ CORRECT' : '❌ INCORRECT'}`);

    // Also test bcrypt directly
    const directMatch = await bcrypt.compare(testPassword, adminUser.password);
    console.log(`   Direct bcrypt result: ${directMatch ? '✅ CORRECT' : '❌ INCORRECT'}`);

    // Test with wrong password
    const wrongMatch = await adminUser.matchPassword('wrongpassword');
    console.log(`   Wrong password test: ${wrongMatch ? '❌ SHOULD BE FALSE' : '✅ CORRECTLY FALSE'}`);

    console.log('\n🎯 Login Test Summary:');
    if (isMatch && directMatch && !wrongMatch) {
      console.log('✅ Password authentication is working correctly!');
      console.log('\n🔑 Login should work with:');
      console.log('   Email: admin@college.edu');
      console.log('   Password: admin123');
    } else {
      console.log('❌ Password authentication has issues');
      if (!isMatch) console.log('   - matchPassword method failed');
      if (!directMatch) console.log('   - Direct bcrypt comparison failed');
      if (wrongMatch) console.log('   - Wrong password returned true (security issue)');
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    // Close connection
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('\n🔒 Connection closed');
    }
    process.exit(0);
  }
}

// Run test
testLogin();