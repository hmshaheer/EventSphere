const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const runRealtimeTests = async () => {
  console.log('--- STARTING MESSAGING & NOTIFICATIONS VERIFICATION SUITE ---');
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
    const adminToken = adminLoginRes.data?.token;

    // 2. Create User A and User B
    console.log('\n--- 2. Create Test Chat Users ---');
    const userAEmail = `user_a_${Date.now()}@test.com`;
    const userBEmail = `user_b_${Date.now()}@test.com`;

    const regARes = await request('POST', '/api/auth/register', {
      name: 'User Alpha',
      email: userAEmail,
      password: 'Password123!',
      role: 'attendee',
    });
    const tokenA = regARes.data?.token;
    const userAId = regARes.data?.user?._id;

    const regBRes = await request('POST', '/api/auth/register', {
      name: 'User Beta',
      email: userBEmail,
      password: 'Password123!',
      role: 'attendee',
    });
    const tokenB = regBRes.data?.token;
    const userBId = regBRes.data?.user?._id;

    assert(tokenA && tokenB, 'Registered User Alpha and User Beta');

    // 3. User A sends message to User B
    console.log('\n--- 3. Send Message (POST /api/messages) ---');
    const msgText = 'Hello Beta, do you want to meet at Booth B-101?';
    const sendRes = await request('POST', '/api/messages', {
      receiverId: userBId,
      message: msgText,
    }, tokenA);
    assert(
      sendRes.status === 201 && sendRes.data?.message?.message === msgText,
      'User Alpha successfully sent message to User Beta',
      JSON.stringify(sendRes.data)
    );
    const msgId = sendRes.data.message._id;

    // 4. User B gets conversation with User A
    console.log('\n--- 4. Conversation History (GET /api/messages/:userId) ---');
    const convRes = await request('GET', `/api/messages/${userAId}`, null, tokenB);
    assert(
      convRes.status === 200 &&
      Array.isArray(convRes.data?.messages) &&
      convRes.data.messages.length > 0 &&
      convRes.data.messages[0]._id === msgId,
      'User Beta retrieved conversation containing the message',
      `Messages count: ${convRes.data?.count}`
    );

    // 5. User B gets conversations overview
    console.log('\n--- 5. Conversations Overview (GET /api/messages) ---');
    const listConvRes = await request('GET', '/api/messages', null, tokenB);
    assert(
      listConvRes.status === 200 &&
      Array.isArray(listConvRes.data?.conversations) &&
      listConvRes.data.conversations.length > 0,
      'User Beta retrieved conversations list with contact details',
      `Conversations count: ${listConvRes.data?.count}`
    );

    // 6. Notifications: Create Notification
    console.log('\n--- 6. Create Notification (POST /api/notifications) ---');
    const notifRes = await request('POST', '/api/notifications', {
      recipient: userBId,
      title: 'Booth Allocation Approved',
      message: 'Your booth reservation has been confirmed by event staff.',
      type: 'booth',
    }, adminToken);
    assert(
      notifRes.status === 201 && notifRes.data?.notification?._id,
      'Created notification for User Beta',
      JSON.stringify(notifRes.data)
    );
    const notifId = notifRes.data.notification._id;

    // 7. User B gets notifications
    console.log('\n--- 7. Get Notifications (GET /api/notifications) ---');
    const getNotifRes = await request('GET', '/api/notifications', null, tokenB);
    assert(
      getNotifRes.status === 200 &&
      getNotifRes.data?.unreadCount >= 1 &&
      getNotifRes.data?.notifications?.some((n) => n._id === notifId),
      'User Beta retrieved notifications with unread count',
      `Unread count: ${getNotifRes.data?.unreadCount}`
    );

    // 8. User B marks single notification as read
    console.log('\n--- 8. Mark Notification as Read (PUT /api/notifications/:id/read) ---');
    const markReadRes = await request('PUT', `/api/notifications/${notifId}/read`, {}, tokenB);
    assert(
      markReadRes.status === 200 && markReadRes.data?.notification?.isRead === true,
      'Notification marked as read',
      JSON.stringify(markReadRes.data)
    );

    // 9. User B marks all notifications as read
    console.log('\n--- 9. Mark All Notifications as Read (PUT /api/notifications/read-all) ---');
    const markAllRes = await request('PUT', '/api/notifications/read-all', {}, tokenB);
    assert(
      markAllRes.status === 200 && markAllRes.data?.success === true,
      'All notifications marked as read',
      JSON.stringify(markAllRes.data)
    );

    // Clean up temporary messages, notifications, and users
    const mongoose = require('mongoose');
    await mongoose.connect(process.env.MONGO_URI, { tls: true });
    const Message = require('../models/Message');
    const Notification = require('../models/Notification');
    await Message.deleteMany({ $or: [{ sender: userAId }, { receiver: userAId }] });
    await Notification.deleteMany({ recipient: { $in: [userAId, userBId] } });

    const userSearchA = await request('GET', `/api/users?search=${encodeURIComponent(userAEmail)}`, null, adminToken);
    if (userSearchA.data?.users?.[0]?._id) {
      await request('DELETE', `/api/users/${userSearchA.data.users[0]._id}`, null, adminToken);
    }
    const userSearchB = await request('GET', `/api/users?search=${encodeURIComponent(userBEmail)}`, null, adminToken);
    if (userSearchB.data?.users?.[0]?._id) {
      await request('DELETE', `/api/users/${userSearchB.data.users[0]._id}`, null, adminToken);
    }
    await mongoose.disconnect();
    console.log('[Cleanup] Removed test chat messages, notifications, and user accounts');

    console.log(`\n=================================================`);
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=================================================`);

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
};

runRealtimeTests();
