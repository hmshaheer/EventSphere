const express = require('express');
const User = require('../models/User');
const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Session = require('../models/Session');
const Product = require('../models/Product');
const Company = require('../models/Company');
const Registration = require('../models/Registration');
const EventRegistration = require('../models/EventRegistration');

const router = express.Router();

// Tiny in-memory cache so the landing page cannot hammer the database.
let cache = { at: 0, stats: null };
const TTL_MS = 5 * 1000;

// GET /api/public/stats : live counts straight from MongoDB. Counts only, no personal data.
router.get('/stats', async (req, res) => {
  try {
    if (cache.stats && Date.now() - cache.at < TTL_MS) {
      return res.json({ success: true, stats: cache.stats, cached: true });
    }

    const [
      expos, liveExpos, exhibitors, attendees, regA, regB, sessions, products, companies,
      boothsTotal, boothsAvailable, boothsPending, boothsAssigned,
    ] = await Promise.all([
      Expo.countDocuments({ status: { $ne: 'draft' } }),
      Expo.countDocuments({ status: { $in: ['published', 'ongoing'] } }),
      User.countDocuments({ role: 'exhibitor' }),
      User.countDocuments({ role: 'attendee' }),
      Registration.countDocuments({}),
      EventRegistration.countDocuments({}),
      Session.countDocuments({}),
      Product.countDocuments({ status: 'approved' }),
      Company.countDocuments({ status: 'approved' }),
      Booth.countDocuments({}),
      Booth.countDocuments({ status: 'available' }),
      Booth.countDocuments({ status: 'pending' }),
      Booth.countDocuments({ status: 'assigned' }),
    ]);

    const stats = {
      expos,
      liveExpos,
      exhibitors,
      attendees,
      registrations: regA + regB,
      sessions,
      products,
      companies,
      booths: { total: boothsTotal, available: boothsAvailable, pending: boothsPending, assigned: boothsAssigned },
      updatedAt: new Date().toISOString(),
    };
    cache = { at: Date.now(), stats };
    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load stats' });
  }
});

// GET /api/public/featured : real upcoming/ongoing expos and approved company names for the landing page.
router.get('/featured', async (req, res) => {
  try {
    const [expos, companies] = await Promise.all([
      Expo.find({ status: { $in: ['published', 'ongoing'] } })
        .select('title theme status date location totalBooths')
        .sort({ 'date.start': 1 })
        .limit(6)
        .lean(),
      Company.find({ status: 'approved' }).select('companyName category').sort({ createdAt: -1 }).limit(12).lean(),
    ]);
    res.json({ success: true, expos, companies });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load featured data' });
  }
});

module.exports = router;
