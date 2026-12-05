/**
 * EventSphere Seed Script
 * 
 * Creates or updates demo accounts for all 4 roles:
 * - Admin:     admin@eventsphere.com     / Password123!
 * - Organizer: organizer@eventsphere.com / Password123!
 * - Exhibitor: exhibitor@eventsphere.com / Password123!
 * - Attendee:  attendee@eventsphere.com  / Password123!
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Exhibitor = require('../models/Exhibitor');

const isLocal = !process.env.MONGO_URI || /localhost|127\.0\.0\.1/.test(process.env.MONGO_URI);
if (!isLocal && (!process.env.SEED_PASSWORD || !process.env.SEED_ADMIN_PASSWORD)) {
  console.error('[Seed] Set SEED_PASSWORD and SEED_ADMIN_PASSWORD before seeding an online database.');
  process.exit(1);
}
const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'Password123!';

const DEMO_USERS = [
  {
    name: 'EventSphere Admin',
    email: 'admin@eventsphere.com',
    password: process.env.SEED_ADMIN_PASSWORD || DEMO_PASSWORD,
    role: 'admin',
    phone: '+1 (555) 010-0001',
  },
  {
    name: 'Event Organizer',
    email: 'organizer@eventsphere.com',
    password: DEMO_PASSWORD,
    role: 'organizer',
    phone: '+1 (555) 010-0002',
  },
  {
    name: 'Premier Exhibitor',
    email: 'exhibitor@eventsphere.com',
    password: DEMO_PASSWORD,
    role: 'exhibitor',
    phone: '+1 (555) 010-0003',
  },
  {
    name: 'Alex Attendee',
    email: 'attendee@eventsphere.com',
    password: DEMO_PASSWORD,
    role: 'attendee',
    phone: '+1 (555) 010-0004',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere');
    console.log('[Seed] Connected to MongoDB');

    let exhibitorUser = null;

    for (const userData of DEMO_USERS) {
      let user = await User.findOne({ email: userData.email.toLowerCase() });

      if (user) {
        user.name = userData.name;
        user.role = userData.role;
        user.password = userData.password; // Triggers bcrypt pre-save
        user.isActive = true;
        await user.save();
        console.log(`[Seed] Updated demo user "${userData.email}" (${userData.role})`);
      } else {
        user = await User.create(userData);
        console.log(`[Seed] Created demo user "${userData.email}" (${userData.role})`);
      }

      if (user.role === 'exhibitor') {
        exhibitorUser = user;
      }
    }

    // Ensure Exhibitor profile exists for exhibitor user
    if (exhibitorUser) {
      let exhibitorProfile = await Exhibitor.findOne({ user: exhibitorUser._id });
      if (!exhibitorProfile) {
        exhibitorProfile = await Exhibitor.create({
          user: exhibitorUser._id,
          companyName: 'Apex Innovations Ltd',
          description: 'Leading provider of smart interactive displays, robotics, and next-gen event hardware.',
          website: 'https://apexinnovations.example.com',
          contactEmail: exhibitorUser.email,
          phone: exhibitorUser.phone,
          category: 'Hardware & Robotics',
          status: 'approved',
          products: [
            {
              name: 'HoloDisplay Pro 3D',
              description: 'Next-generation holographic 3D display for trade show booths.',
              price: 4999,
              image: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
            },
            {
              name: 'SmartBadge Scanner',
              description: 'High-speed NFC/RFID attendee badge scanner and lead collector.',
              price: 899,
              image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5',
            },
          ],
        });
        console.log('[Seed] Created default approved exhibitor profile for Apex Innovations Ltd');
      } else {
        exhibitorProfile.status = 'approved';
        await exhibitorProfile.save();
        console.log('[Seed] Ensured exhibitor profile is approved');
      }
    }

    await mongoose.disconnect();
    console.log('[Seed] Done. Disconnected from MongoDB.');
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Error:', err.message);
    process.exit(1);
  }
};

seed();
