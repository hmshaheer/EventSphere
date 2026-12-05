const mongoose = require('mongoose');
const http = require('http');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { app } = require('../server');

const runAuthTests = async () => {
  console.log('--- STARTING AUTHENTICATION VERIFICATION SUITE ---');
  let server;
  let testPort = 5055;

  try {
    // Start temporary test server
    server = app.listen(testPort);
    await new Promise((resolve) => server.once('listening', resolve));
    console.log(`[Test Server] Listening on http://localhost:${testPort}`);

    // Wait a brief moment for MongoDB connection
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const request = async (method, path, body = null, token = null) => {
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`http://127.0.0.1:${testPort}${path}`, {
        method,
        headers,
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

    const uniqueId = Date.now();
    const testEmail = `attendee_${uniqueId}@test.com`;
    const testPassword = 'Password123!';

    // TEST 1: Register standard attendee
    console.log('\n--- 1. User Registration (Attendee) ---');
    const regRes = await request('POST', '/api/auth/register', {
      name: 'Test Attendee',
      email: testEmail,
      password: testPassword,
      role: 'attendee',
      phone: '1234567890',
    });
    assert(
      regRes.status === 201 && regRes.data?.success && regRes.data?.token && regRes.data?.user?.role === 'attendee',
      'Standard user registers successfully as attendee',
      JSON.stringify(regRes.data)
    );
    const attendeeToken = regRes.data?.token;
    const attendeeId = regRes.data?.user?._id;

    // TEST 2: Security check - Public registration cannot create Admin
    console.log('\n--- 2. Security Check (Public Registration Admin Block) ---');
    const hackerEmail = `fakeadmin_${uniqueId}@test.com`;
    const adminRegRes = await request('POST', '/api/auth/register', {
      name: 'Fake Admin Attempt',
      email: hackerEmail,
      password: testPassword,
      role: 'admin', // Attempting privilege escalation
    });
    assert(
      adminRegRes.status === 201 && adminRegRes.data?.user?.role === 'attendee',
      'Public registration rejects "admin" role and safely defaults to "attendee"',
      `Assigned role: ${adminRegRes.data?.user?.role}`
    );

    // TEST 3: Duplicate email prevention
    console.log('\n--- 3. Duplicate Email Validation ---');
    const dupRes = await request('POST', '/api/auth/register', {
      name: 'Duplicate User',
      email: testEmail,
      password: testPassword,
    });
    assert(
      dupRes.status === 400 && dupRes.data?.success === false,
      'Duplicate email is rejected with status 400',
      JSON.stringify(dupRes.data)
    );

    // TEST 4: Login with valid credentials
    console.log('\n--- 4. User Login ---');
    const loginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: testPassword,
    });
    assert(
      loginRes.status === 200 && loginRes.data?.token && loginRes.data?.user?.email === testEmail,
      'Login succeeds with valid email and password, returns JWT and user profile',
      JSON.stringify(loginRes.data)
    );

    // TEST 5: Login with incorrect password
    console.log('\n--- 5. Invalid Login Credentials ---');
    const badLoginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: 'WrongPassword999!',
    });
    assert(
      badLoginRes.status === 401 && badLoginRes.data?.success === false,
      'Login fails with 401 Unauthorized for incorrect password',
      JSON.stringify(badLoginRes.data)
    );

    // TEST 6: GET /api/auth/me with Bearer token
    console.log('\n--- 6. Protected Route: GET /api/auth/me ---');
    const meRes = await request('GET', '/api/auth/me', null, attendeeToken);
    assert(
      meRes.status === 200 && meRes.data?.user?._id === attendeeId && meRes.data?.user?.email === testEmail,
      'GET /api/auth/me returns current user profile using Bearer token',
      JSON.stringify(meRes.data)
    );

    // TEST 7: GET /api/auth/me without token
    console.log('\n--- 7. Token Missing Protection ---');
    const noTokenRes = await request('GET', '/api/auth/me');
    assert(
      noTokenRes.status === 401 && noTokenRes.data?.success === false,
      'Route rejects request with 401 when token is missing',
      JSON.stringify(noTokenRes.data)
    );

    // TEST 8: GET /api/auth/me with invalid token
    console.log('\n--- 8. Invalid Token Protection ---');
    const badTokenRes = await request('GET', '/api/auth/me', null, 'invalid.token.here');
    assert(
      badTokenRes.status === 401 && badTokenRes.data?.success === false,
      'Route rejects request with 401 when token is tampered/invalid',
      JSON.stringify(badTokenRes.data)
    );

    // TEST 9: Admin Login and Role-based authorization
    console.log('\n--- 9. Role-Based Authorization Checks ---');
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@eventsphere.com';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Password123!';
    const adminLoginRes = await request('POST', '/api/auth/login', {
      email: adminEmail,
      password: adminPassword,
    });
    assert(
      adminLoginRes.status === 200 && adminLoginRes.data?.user?.role === 'admin',
      'Admin logs in successfully with seeded credentials',
      JSON.stringify(adminLoginRes.data)
    );
    const adminToken = adminLoginRes.data?.token;

    // Check attendee trying to access admin route (GET /api/users)
    const unauthorizedAccessRes = await request('GET', '/api/users', null, attendeeToken);
    assert(
      unauthorizedAccessRes.status === 403 && unauthorizedAccessRes.data?.success === false,
      'Attendee token is forbidden (403) from accessing admin routes (/api/users)',
      JSON.stringify(unauthorizedAccessRes.data)
    );

    // Check admin accessing admin route (GET /api/users)
    const adminAccessRes = await request('GET', '/api/users', null, adminToken);
    assert(
      adminAccessRes.status === 200 && adminAccessRes.data?.success === true,
      'Admin token is authorized (200) to access admin routes (/api/users)',
      `Total users returned: ${adminAccessRes.data?.count}`
    );

    console.log(`\n=================================================`);
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=================================================`);

    // Clean up test users
    const User = require('../models/User');
    await User.deleteMany({ email: { $in: [testEmail, hackerEmail] } });
    console.log('[Cleanup] Removed test accounts from database.');

    server.close();
    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    if (server) server.close();
    process.exit(1);
  }
};

runAuthTests();
