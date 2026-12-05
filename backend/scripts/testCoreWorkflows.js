const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const runCoreWorkflowTests = async () => {
  console.log('--- STARTING EXHIBITOR, BOOTH, SESSION & REGISTRATION VERIFICATION SUITE ---');
  const baseUrl = process.env.TEST_API_URL || 'http://127.0.0.1:5000';
  console.log(`[Target Server] Testing active instance on ${baseUrl}`);

  try {
    const request = async (method, path, body = null, token = null) => {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${baseUrl}${path}`, {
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

    // 1. Authenticate Admin
    console.log('\n--- 1. Authenticate Admin ---');
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@eventsphere.com';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Password123!';
    const adminLoginRes = await request('POST', '/api/auth/login', {
      email: adminEmail,
      password: adminPassword,
    });
    assert(adminLoginRes.status === 200 && adminLoginRes.data?.token, 'Admin logged in');
    const adminToken = adminLoginRes.data.token;

    // 2. Create Test Expo
    console.log('\n--- 2. Create Test Expo ---');
    const expoRes = await request('POST', '/api/expos', {
      title: 'Workflow Integration Expo 2026',
      description: 'Expo used to verify exhibitor and attendee workflows',
      theme: 'Industry & Technology',
      date: {
        start: new Date(Date.now() + 86400000 * 20).toISOString(),
        end: new Date(Date.now() + 86400000 * 25).toISOString(),
      },
      location: {
        venue: 'Grand Met Center',
        address: '100 Metro Ave',
        city: 'Chicago',
      },
      status: 'published',
      totalBooths: 10,
    }, adminToken);
    assert(expoRes.status === 201 && expoRes.data?.expo?._id, 'Created test expo');
    const expoId = expoRes.data.expo._id;

    // 3. Create Booth for this Expo
    console.log('\n--- 3. Create Booth (POST /api/booths) ---');
    const boothRes = await request('POST', '/api/booths', {
      expo: expoId,
      boothNumber: 'B-101',
      size: 'large',
      location: { x: 150, y: 200 },
      price: 1500,
      status: 'available',
    }, adminToken);
    assert(
      boothRes.status === 201 && boothRes.data?.booth?.status === 'available',
      'Created booth B-101 with available status',
      JSON.stringify(boothRes.data)
    );
    const boothId = boothRes.data.booth._id;

    // 4. Create Session for this Expo
    console.log('\n--- 4. Create Session (POST /api/sessions) ---');
    const sessionRes = await request('POST', '/api/sessions', {
      expo: expoId,
      title: 'Keynote: Future of Enterprise Software',
      topic: 'Cloud Computing',
      speaker: {
        name: 'Dr. Jane Smith',
        designation: 'VP of Technology',
        organization: 'Acme Cloud',
      },
      location: 'Auditorium Hall A',
      startTime: new Date(Date.now() + 86400000 * 21).toISOString(),
      endTime: new Date(Date.now() + 86400000 * 21 + 3600000 * 2).toISOString(),
      capacity: 50,
    }, adminToken);
    assert(
      sessionRes.status === 201 && sessionRes.data?.session?._id,
      'Created session in Auditorium Hall A',
      JSON.stringify(sessionRes.data)
    );
    const sessionId = sessionRes.data.session._id;

    // 5. Register Exhibitor User & Profile
    console.log('\n--- 5. Exhibitor Registration & Profile ---');
    const exhibitorEmail = `exhibitor_wf_${Date.now()}@test.com`;
    const exUserRes = await request('POST', '/api/auth/register', {
      name: 'TechCorp Representative',
      email: exhibitorEmail,
      password: 'Password123!',
      role: 'exhibitor',
      phone: '555-0199',
    });
    assert(exUserRes.status === 201 && exUserRes.data?.token, 'Registered exhibitor user account');
    const exToken = exUserRes.data.token;

    const exProfileRes = await request('POST', '/api/exhibitors', {
      companyName: 'TechCorp Robotics',
      description: 'Leading provider of autonomous warehouse robots.',
      website: 'https://techcorp.example.com',
      category: 'Robotics',
      contactEmail: 'contact@techcorp.example.com',
      products: [
        { name: 'Bot-X1', description: 'Autonomous picker', price: 12000 },
      ],
    }, exToken);
    assert(
      exProfileRes.status === 201 && exProfileRes.data?.exhibitor?.status === 'pending',
      'Created exhibitor profile with pending approval status',
      JSON.stringify(exProfileRes.data)
    );
    const exhibitorId = exProfileRes.data.exhibitor._id;

    // 6. Exhibitor Search & Filter
    console.log('\n--- 6. Exhibitor Search & Filtering (GET /api/exhibitors) ---');
    const searchRes = await request('GET', '/api/exhibitors?search=Robotics');
    assert(
      searchRes.status === 200 && Array.isArray(searchRes.data?.exhibitors),
      'Exhibitors query with search keyword returns results from MongoDB'
    );

    // 7. Admin Approves Exhibitor
    console.log('\n--- 7. Admin Approves Exhibitor Application ---');
    const approveRes = await request('PUT', `/api/exhibitors/${exhibitorId}/approve`, null, adminToken);
    assert(
      approveRes.status === 200 && approveRes.data?.exhibitor?.status === 'approved',
      'Admin successfully approves exhibitor application',
      JSON.stringify(approveRes.data)
    );

    // 8. Exhibitor Selects & Reserves Booth
    console.log('\n--- 8. Exhibitor Selects Booth (POST /api/booths/select) ---');
    const selectBoothRes = await request('POST', '/api/booths/select', { boothId }, exToken);
    assert(
      selectBoothRes.status === 200 && selectBoothRes.data?.booth?.status === 'reserved',
      'Exhibitor selects booth B-101 and status changes to reserved',
      JSON.stringify(selectBoothRes.data)
    );

    // 9. Prevent Duplicate Reservation on Same Booth
    console.log('\n--- 9. Prevent Duplicate Booth Reservation ---');
    const duplicateBoothRes = await request('POST', '/api/booths/select', { boothId }, exToken);
    assert(
      duplicateBoothRes.status === 400 && duplicateBoothRes.data?.success === false,
      'Backend prevents second reservation of already reserved booth',
      JSON.stringify(duplicateBoothRes.data)
    );

    // 10. Register Attendee User
    console.log('\n--- 10. Attendee Registration for Expo ---');
    const attendeeEmail = `attendee_wf_${Date.now()}@test.com`;
    const attUserRes = await request('POST', '/api/auth/register', {
      name: 'Alice Attendee',
      email: attendeeEmail,
      password: 'Password123!',
      role: 'attendee',
    });
    const attToken = attUserRes.data.token;

    const regExpoRes = await request('POST', `/api/registrations/expo/${expoId}`, {}, attToken);
    assert(
      regExpoRes.status === 201 && regExpoRes.data?.registration?.expo?._id === expoId,
      'Attendee registered for expo',
      JSON.stringify(regExpoRes.data)
    );

    // 11. Prevent Duplicate Registration
    console.log('\n--- 11. Prevent Duplicate Expo Registration ---');
    const dupExpoRes = await request('POST', `/api/registrations/expo/${expoId}`, {}, attToken);
    assert(
      dupExpoRes.status === 400 && dupExpoRes.data?.success === false,
      'Backend prevents duplicate expo registration for same user',
      JSON.stringify(dupExpoRes.data)
    );

    // 12. Register Attendee for Session
    console.log('\n--- 12. Session Registration (POST /api/sessions/:id/register) ---');
    const regSessionRes = await request('POST', `/api/sessions/${sessionId}/register`, {}, attToken);
    assert(
      regSessionRes.status === 200 && regSessionRes.data?.success,
      'Attendee registered for session',
      JSON.stringify(regSessionRes.data)
    );

    // 13. Bookmark Session
    console.log('\n--- 13. Bookmark Session (POST /api/sessions/:id/bookmark) ---');
    const bookmarkRes = await request('POST', `/api/sessions/${sessionId}/bookmark`, {}, attToken);
    assert(
      bookmarkRes.status === 200 && bookmarkRes.data?.success,
      'Attendee bookmarked session',
      JSON.stringify(bookmarkRes.data)
    );

    // 14. View My Schedule
    console.log('\n--- 14. Personalized Schedule (GET /api/schedules/my) ---');
    const mySchedRes = await request('GET', '/api/schedules/my', null, attToken);
    assert(
      mySchedRes.status === 200 &&
      Array.isArray(mySchedRes.data?.registeredSessions) &&
      mySchedRes.data.registeredSessions.length > 0,
      'GET /api/schedules/my returns registered and bookmarked sessions',
      `Registered count: ${mySchedRes.data?.registeredSessions?.length}`
    );

    // 15. Submit and View Feedback
    console.log('\n--- 15. Feedback Flow (POST & GET /api/feedback) ---');
    const feedbackRes = await request('POST', '/api/feedback', {
      expo: expoId,
      subject: 'Outstanding Exhibition',
      message: 'The booths and keynote were well organized!',
      rating: 5,
    }, attToken);
    assert(
      feedbackRes.status === 201 && feedbackRes.data?.feedback?.rating === 5,
      'Attendee submitted feedback with 5-star rating',
      JSON.stringify(feedbackRes.data)
    );

    const getFeedbackRes = await request('GET', `/api/feedback/expo/${expoId}`, null, adminToken);
    assert(
      getFeedbackRes.status === 200 && getFeedbackRes.data?.averageRating === '5.0',
      'Admin retrieves feedback with computed average rating 5.0',
      `Average Rating: ${getFeedbackRes.data?.averageRating}`
    );

    // Clean up created expo (cascades booths, sessions, registrations, feedback)
    await request('DELETE', `/api/expos/${expoId}`, null, adminToken);
    console.log('[Cleanup] Deleted test expo and cascaded records');

    // Clean up temporary users
    const userSearch1 = await request('GET', `/api/users?search=${encodeURIComponent(exhibitorEmail)}`, null, adminToken);
    if (userSearch1.data?.users?.[0]?._id) {
      await request('DELETE', `/api/users/${userSearch1.data.users[0]._id}`, null, adminToken);
    }
    const userSearch2 = await request('GET', `/api/users?search=${encodeURIComponent(attendeeEmail)}`, null, adminToken);
    if (userSearch2.data?.users?.[0]?._id) {
      await request('DELETE', `/api/users/${userSearch2.data.users[0]._id}`, null, adminToken);
    }
    console.log('[Cleanup] Removed test exhibitor and attendee accounts');

    console.log(`\n=================================================`);
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=================================================`);

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
};

runCoreWorkflowTests();
