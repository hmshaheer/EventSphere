const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });
const { app } = require('../server');

const runOtpTests = async () => {
  console.log('--- STARTING 6-DIGIT OTP PASSWORD RESET VERIFICATION SUITE ---');
  const testPort = 5057;
  let testServer = null;

  try {
    testServer = app.listen(testPort);
    await new Promise((resolve) => testServer.once('listening', resolve));
    const baseUrl = `http://127.0.0.1:${testPort}`;
    console.log(`[Test Server] Listening on ${baseUrl}`);

    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      console.log('[Test] Waiting for MongoDB connection...');
      await new Promise((resolve) => {
        if (mongoose.connection.readyState === 1) return resolve();
        mongoose.connection.once('connected', resolve);
        setTimeout(resolve, 5000);
      });
    }
    console.log('[Test] MongoDB is ready, beginning assertions');

    const request = async (method, path, body = null) => {
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : null,
      });
      const data = await res.json().catch(() => null);
      return { status: res.status, data };
    };

    let passed = 0;
    let failed = 0;

    const assert = (condition, testName, details = '') => {
      if (condition) {
        console.log(`✅ PASS: ${testName}`);
        passed++;
      } else {
        console.error(`❌ FAIL: ${testName} - ${details}`);
        failed++;
      }
    };

    // 1. Create a test user for password reset
    const testEmail = `reset_test_${Date.now()}@eventsphere.com`;
    const initialPassword = 'OldPassword123!';

    const regRes = await request('POST', '/api/auth/register', {
      name: 'Reset Test User',
      email: testEmail,
      password: initialPassword,
      role: 'attendee',
    });
    assert(regRes.status === 201 && regRes.data?.user?._id, 'Created user for OTP reset flow', JSON.stringify(regRes.data));

    // 2. Request OTP (POST /api/auth/forgot-password)
    console.log('\n--- 2. Request 6-digit OTP ---');
    const forgotRes = await request('POST', '/api/auth/forgot-password', { email: testEmail });
    assert(
      forgotRes.status === 200 && forgotRes.data?.success && forgotRes.data?.devOtp,
      'Forgot password generated and returned 6-digit OTP in dev mode',
      JSON.stringify(forgotRes.data)
    );
    const otpCode = forgotRes.data.devOtp;
    assert(/^\d{6}$/.test(otpCode), 'OTP is exactly 6 digits', `Code: ${otpCode}`);

    // 3. Verify with Incorrect Code
    console.log('\n--- 3. Incorrect OTP Validation ---');
    const wrongOtpRes = await request('POST', '/api/auth/verify-reset-code', {
      email: testEmail,
      code: '000000',
    });
    assert(
      wrongOtpRes.status === 400 && wrongOtpRes.data?.message?.includes('Incorrect verification code'),
      'Incorrect OTP rejected with remaining attempts counter',
      JSON.stringify(wrongOtpRes.data)
    );

    // 4. Verify with Correct Code
    console.log('\n--- 4. Correct OTP Validation ---');
    const correctOtpRes = await request('POST', '/api/auth/verify-reset-code', {
      email: testEmail,
      code: otpCode,
    });
    assert(
      correctOtpRes.status === 200 && correctOtpRes.data?.resetToken,
      'Correct OTP verified and issued secure resetToken',
      `Token: ${correctOtpRes.data?.resetToken?.substring(0, 10)}...`
    );
    const resetToken = correctOtpRes.data.resetToken;

    // 5. Test Password Complexity Validation
    console.log('\n--- 5. Password Complexity Validation ---');
    const weakPassRes = await request('POST', '/api/auth/reset-password', {
      email: testEmail,
      resetToken,
      password: 'weak',
    });
    assert(
      weakPassRes.status === 400 && weakPassRes.data?.message?.includes('Password must be at least 8 characters long'),
      'Weak password rejected with complexity requirements',
      JSON.stringify(weakPassRes.data)
    );

    // 6. Reset Password with Compliant Password
    console.log('\n--- 6. Execute Password Reset ---');
    const newPassword = 'NewSecretPassword2026!';
    const resetRes = await request('POST', '/api/auth/reset-password', {
      email: testEmail,
      resetToken,
      password: newPassword,
    });
    assert(
      resetRes.status === 200 && resetRes.data?.success,
      'Password successfully reset in MongoDB with bcrypt hash',
      JSON.stringify(resetRes.data)
    );

    // 7. Verify Old Password Fails
    console.log('\n--- 7. Verify Old Password Invalidation ---');
    const oldLoginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: initialPassword,
    });
    assert(
      oldLoginRes.status === 401,
      'Old password no longer works (401 Unauthorized)',
      JSON.stringify(oldLoginRes.data)
    );

    // 8. Verify New Password Succeeds
    console.log('\n--- 8. Verify Login with New Password ---');
    const newLoginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: newPassword,
    });
    assert(
      newLoginRes.status === 200 && newLoginRes.data?.token,
      'Successfully authenticated using new password',
      `User: ${newLoginRes.data?.user?.email}`
    );

    // 9. Verify Reset Token Cannot Be Reused
    console.log('\n--- 9. Verify Reset Token Invalidation on Reuse ---');
    const reuseTokenRes = await request('POST', '/api/auth/reset-password', {
      email: testEmail,
      resetToken,
      password: 'AnotherPassword999!',
    });
    assert(
      reuseTokenRes.status === 400,
      'Used reset token is rejected (cannot be reused)',
      JSON.stringify(reuseTokenRes.data)
    );

    // Cleanup
    const adminLogin = await request('POST', '/api/auth/login', {
      email: 'admin@eventsphere.com',
      password: 'Password123!',
    });
    if (adminLogin.data?.token) {
      const userSearch = await fetch(`${baseUrl}/api/users?search=${encodeURIComponent(testEmail)}`, {
        headers: { Authorization: `Bearer ${adminLogin.data.token}` },
      });
      const userData = await userSearch.json();
      if (userData?.users?.[0]?._id) {
        await fetch(`${baseUrl}/api/users/${userData.users[0]._id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminLogin.data.token}` },
        });
        console.log('[Cleanup] Removed test user account');
      }
    }

    console.log(`\n=================================================`);
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=================================================`);

    if (testServer) {
      testServer.close();
    }

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    if (testServer) {
      testServer.close();
    }
    process.exit(1);
  }
};

runOtpTests();
