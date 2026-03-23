const mongoose = require('mongoose');
const User = require('./backend/models/User');

async function testAuthFlow() {
  try {
    // 1. Register User via API
    console.log('Registering user...');
    const registerRes = await fetch('http://localhost:5001/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Student',
        email: 'teststudent@aeropath.org',
        password: 'password123',
        role: 'student' // newly added feature!
      })
    });
    const registerData = await registerRes.json();
    console.log('Registration Response:', registerData);

    if (registerData.message === 'User already exists') {
      console.log('User exists. Deleting user from DB for a fresh test.');
      await mongoose.connect('mongodb://localhost:27017/aeropath');
      await User.deleteOne({ email: 'teststudent@aeropath.org' });
      await mongoose.disconnect();
      return testAuthFlow();
    }

    if (registerData.requiresOTP) {
      console.log('OTP Required. Fetching OTP directly from DB to simulate email...');
      await mongoose.connect('mongodb://localhost:27017/aeropath');
      const user = await User.findOne({ email: 'teststudent@aeropath.org' }).select('+otp');
      const otp = user.otp;
      console.log('Retrieved OTP:', otp);
      await mongoose.disconnect();

      console.log('Verifying OTP...');
      const verifyRes = await fetch('http://localhost:5001/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, otp })
      });
      const verifyData = await verifyRes.json();
      console.log('Verify Response:', verifyData);

      if (verifyData.success) {
        console.log('✅ OTP Verification Flow Verified!');
        console.log('Token received:', verifyData.token ? 'YES' : 'NO');
      } else {
        console.log('❌ OTP Verification Failed!');
      }
    } else {
      console.log('❌ Unexpected Registration Response. Missing requiresOTP flag.');
    }
  } catch (err) {
    console.error('Test Error:', err);
  }
}

testAuthFlow();
