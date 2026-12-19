/**
 * Create (or promote) ONE real admin account. No demo data.
 *
 * Put these in backend/.env (or set them in the terminal), run the script, then remove the password line:
 *   MONGO_URI=...            database to use (local or Atlas)
 *   ADMIN_NAME=Your Name
 *   ADMIN_EMAIL=you@example.com
 *   ADMIN_PHONE=03001234567
 *   ADMIN_PASSWORD=YourStrongPass1   (8+ chars, upper, lower, number)
 *
 *   npm run create:admin
 *
 * If a user with that email already exists, that user is promoted to admin and the password is left unchanged.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD } = process.env;

const fail = (msg) => { console.error(`[Admin] ${msg}`); process.exit(1); };

(async () => {
  if (!process.env.MONGO_URI) fail('MONGO_URI is not set in backend/.env');
  if (!ADMIN_EMAIL) fail('ADMIN_EMAIL is not set');
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = ADMIN_EMAIL.trim().toLowerCase();
    const existing = await User.findOne({ email });

    if (existing) {
      existing.role = 'admin';
      await existing.save({ validateBeforeSave: false });
      console.log(`[Admin] ${email} already existed and is now an admin (password unchanged).`);
    } else {
      if (!ADMIN_NAME || !ADMIN_PHONE || !ADMIN_PASSWORD) fail('Set ADMIN_NAME, ADMIN_PHONE and ADMIN_PASSWORD for a new admin');
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(ADMIN_PASSWORD)) fail('ADMIN_PASSWORD needs 8+ characters with upper, lower and a number');
      await User.create({ name: ADMIN_NAME, email, phone: ADMIN_PHONE, password: ADMIN_PASSWORD, role: 'admin' });
      console.log(`[Admin] Created admin ${email}. Log in on the site, then delete ADMIN_PASSWORD from .env.`);
    }
  } catch (err) {
    console.error('[Admin] Failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
