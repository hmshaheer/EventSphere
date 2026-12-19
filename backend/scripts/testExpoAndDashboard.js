const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const runExpoAndDashboardTests = async () => {
  console.log('--- STARTING EXPO MANAGEMENT & ADMIN DASHBOARD VERIFICATION SUITE ---');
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
    assert(
      adminLoginRes.status === 200 && adminLoginRes.data?.token,
      'Admin logged in successfully',
      JSON.stringify(adminLoginRes.data)
    );
    const adminToken = adminLoginRes.data?.token;

    // Create a temporary attendee for authorization tests
    const attendeeEmail = `attendee_expo_test_${Date.now()}@test.com`;
    const attendeeRegRes = await request('POST', '/api/auth/register', {
      name: 'Expo Test Attendee',
      email: attendeeEmail,
      password: 'Password123!',
      role: 'attendee',
    });
    const attendeeToken = attendeeRegRes.data?.token;

    // 2. Admin Dashboard Analytics Endpoint
    console.log('\n--- 2. GET /api/analytics/dashboard ---');
    const dashRes = await request('GET', '/api/analytics/dashboard', null, adminToken);
    assert(
      dashRes.status === 200 && dashRes.data?.success && dashRes.data?.stats,
      'GET /api/analytics/dashboard returns 200 and stats object',
      JSON.stringify(dashRes.data)
    );

    const stats = dashRes.data?.stats || {};
    assert(
      typeof stats.totalUsers === 'number' &&
      typeof stats.totalExpos === 'number' &&
      typeof stats.totalExhibitors === 'number' &&
      typeof stats.totalBooths === 'number' &&
      typeof stats.occupiedBooths === 'number' &&
      typeof stats.totalRegistrations === 'number' &&
      typeof stats.totalSessions === 'number',
      'Dashboard stats contains all 7 required metrics (users, expos, exhibitors, booths, occupied booths, registrations, sessions)',
      JSON.stringify(stats)
    );

    // 3. Attendee blocked from Admin Dashboard
    console.log('\n--- 3. Authorization Check on Dashboard ---');
    const unauthDashRes = await request('GET', '/api/analytics/dashboard', null, attendeeToken);
    assert(
      unauthDashRes.status === 403,
      'Attendee is forbidden (403) from accessing admin analytics dashboard',
      JSON.stringify(unauthDashRes.data)
    );

    // 4. Create Expo (POST /api/expos)
    console.log('\n--- 4. POST /api/expos (Create Expo) ---');
    const expoData = {
      title: 'Global Tech & AI Expo 2026',
      description: 'The premier international conference for enterprise AI and cloud robotics.',
      theme: 'Artificial Intelligence & Robotics',
      date: {
        start: new Date(Date.now() + 86400000 * 10).toISOString(),
        end: new Date(Date.now() + 86400000 * 14).toISOString(),
      },
      location: {
        venue: 'Silicon Valley Convention Center',
        address: '500 Innovation Way',
        city: 'San Jose',
      },
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87',
      status: 'published',
      totalBooths: 120,
    };

    const createExpoRes = await request('POST', '/api/expos', expoData, adminToken);
    assert(
      createExpoRes.status === 201 && createExpoRes.data?.success && createExpoRes.data?.expo?._id,
      'Expo created successfully with nested date and location schemas',
      JSON.stringify(createExpoRes.data)
    );
    const createdExpoId = createExpoRes.data?.expo?._id;

    // 5. Block Non-Admin / Non-Organizer from creating expo
    console.log('\n--- 5. Authorization Check on Expo Creation ---');
    const unauthCreateRes = await request('POST', '/api/expos', expoData, attendeeToken);
    assert(
      unauthCreateRes.status === 403,
      'Attendee cannot create expo (403 Forbidden)',
      JSON.stringify(unauthCreateRes.data)
    );

    // 6. List Expos (GET /api/expos)
    console.log('\n--- 6. GET /api/expos (List Expos) ---');
    const listExposRes = await request('GET', '/api/expos');
    assert(
      listExposRes.status === 200 && Array.isArray(listExposRes.data?.expos) && listExposRes.data.expos.length > 0,
      'Public GET /api/expos returns list of expos from MongoDB',
      `Count: ${listExposRes.data?.count}`
    );

    const foundInList = listExposRes.data.expos.find((e) => e._id === createdExpoId);
    assert(
      !!foundInList && foundInList.title === expoData.title,
      'Newly created expo is present in GET /api/expos results',
      `Found: ${foundInList?.title}`
    );

    // 7. Get Single Expo (GET /api/expos/:id)
    console.log('\n--- 7. GET /api/expos/:id (Expo Details) ---');
    const getSingleRes = await request('GET', `/api/expos/${createdExpoId}`);
    assert(
      getSingleRes.status === 200 && getSingleRes.data?.expo?._id === createdExpoId,
      'GET /api/expos/:id returns full expo document',
      `Venue: ${getSingleRes.data?.expo?.location?.venue}`
    );

    // 8. Update Expo (PUT /api/expos/:id)
    console.log('\n--- 8. PUT /api/expos/:id (Update Expo) ---');
    const updateData = {
      title: 'Global Tech & AI Expo 2026 - Extended Edition',
      totalBooths: 150,
      status: 'ongoing',
    };
    const updateRes = await request('PUT', `/api/expos/${createdExpoId}`, updateData, adminToken);
    assert(
      updateRes.status === 200 &&
      updateRes.data?.expo?.title === updateData.title &&
      updateRes.data?.expo?.totalBooths === 150 &&
      updateRes.data?.expo?.status === 'ongoing',
      'PUT /api/expos/:id updates expo fields in MongoDB',
      JSON.stringify(updateRes.data)
    );

    // 9. Delete Expo (DELETE /api/expos/:id)
    console.log('\n--- 9. DELETE /api/expos/:id (Delete Expo) ---');
    const deleteRes = await request('DELETE', `/api/expos/${createdExpoId}`, null, adminToken);
    assert(
      deleteRes.status === 200 && deleteRes.data?.success,
      'DELETE /api/expos/:id successfully deletes expo and cascades related records',
      JSON.stringify(deleteRes.data)
    );

    // Verify it is gone
    const verifyDeletedRes = await request('GET', `/api/expos/${createdExpoId}`);
    assert(
      verifyDeletedRes.status === 404,
      'GET /api/expos/:id returns 404 after deletion',
      JSON.stringify(verifyDeletedRes.data)
    );

    // Clean up temporary attendee via admin API
    const userListRes = await request('GET', `/api/users?search=${encodeURIComponent(attendeeEmail)}`, null, adminToken);
    if (userListRes.data?.users?.[0]?._id) {
      await request('DELETE', `/api/users/${userListRes.data.users[0]._id}`, null, adminToken);
      console.log('[Cleanup] Cleaned up temporary test user via Admin API');
    }

    console.log(`\n=================================================`);
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=================================================`);

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
};

runExpoAndDashboardTests();
