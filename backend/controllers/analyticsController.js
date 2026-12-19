const mongoose = require('mongoose');
const Expo = require('../models/Expo');
const EventRegistration = require('../models/EventRegistration');
const User = require('../models/User');
const Booth = require('../models/Booth');
const Session = require('../models/Session');
const Registration = require('../models/Registration');
const Product = require('../models/Product');
const Company = require('../models/Company');
const ExhibitorApplication = require('../models/ExhibitorApplication');

// @desc    Get global dashboard analytics (Admin)
// @route   GET /api/analytics/dashboard
// @access  Private (Admin, Organizer)
const getDashboardAnalytics = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalExpos,
      totalExhibitors,
      approvedExhibitors,
      totalAttendees,
      totalBooths,
      occupiedBooths,
      availableBooths,
      totalRegistrations,
      totalSessions,
      pendingBooths,
      pendingProducts,
      pendingCompanies,
      pendingApplications,
      myExpos,
    ] = await Promise.all([
      User.countDocuments(),
      Expo.countDocuments(),
      Company.countDocuments(),
      Company.countDocuments({ status: 'approved' }),
      User.countDocuments({ role: 'attendee' }),
      Booth.countDocuments(),
      Booth.countDocuments({ status: 'assigned' }),
      Booth.countDocuments({ status: 'available' }),
      Promise.all([Registration.countDocuments(), EventRegistration.countDocuments()]).then(([a, b]) => a + b),
      Session.countDocuments(),
      Booth.countDocuments({ status: 'pending' }),
      Product.countDocuments({ status: 'pending' }),
      Company.countDocuments({ status: 'pending' }),
      ExhibitorApplication.countDocuments({ status: 'pending' }),
      Expo.countDocuments({ createdBy: req.user._id }),
    ]);

    // Aggregate expos by status
    const exposByStatus = await Expo.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Aggregate most popular sessions across the system
    const mostPopularSessions = await Session.aggregate([
      {
        $project: {
          title: 1,
          topic: 1,
          location: 1,
          capacity: 1,
          attendeeCount: { $size: { $ifNull: ['$registeredAttendees', []] } },
        },
      },
      { $sort: { attendeeCount: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalExpos,
        totalExhibitors,
        approvedExhibitors,
        totalAttendees,
        totalBooths,
        occupiedBooths,
        availableBooths,
        totalRegistrations,
        totalSessions,
        pendingBooths,
        pendingProducts,
        pendingCompanies,
        pendingApplications,
        myExpos,
      },
      exposByStatus,
      mostPopularSessions,
      // The Analytics page reads these under `analytics`, so send them there too.
      analytics: { exposByStatus, mostPopularSessions },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed analytics for a specific expo
// @route   GET /api/analytics/expo/:expoId
// @access  Private (Admin, Organizer)
const getExpoAnalytics = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const expoObjectId = new mongoose.Types.ObjectId(expoId);

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found',
      });
    }

    const [
      totalBooths,
      occupiedBooths,
      availableBooths,
      totalRegistrations,
      totalSessions,
    ] = await Promise.all([
      Booth.countDocuments({ expo: expoId }),
      Booth.countDocuments({ expo: expoId, status: 'assigned' }),
      Booth.countDocuments({ expo: expoId, status: 'available' }),
      Promise.all([Registration.countDocuments({ expo: expoId }), EventRegistration.countDocuments({ expo: expoId })]).then(([a, b]) => a + b),
      Session.countDocuments({ expo: expoId }),
    ]);

    // Popular sessions in this expo
    const popularSessions = await Session.aggregate([
      { $match: { expo: expoObjectId } },
      {
        $project: {
          title: 1,
          speaker: '$speaker.name',
          capacity: 1,
          attendeeCount: { $size: { $ifNull: ['$registeredAttendees', []] } },
        },
      },
      { $sort: { attendeeCount: -1 } },
    ]);

    res.status(200).json({
      success: true,
      expo: {
        _id: expo._id,
        title: expo.title,
        status: expo.status,
      },
      stats: {
        totalBooths,
        occupiedBooths,
        availableBooths,
        boothOccupancyRate: totalBooths > 0 ? ((occupiedBooths / totalBooths) * 100).toFixed(1) : 0,
        totalRegistrations,
        totalSessions,
      },
      popularSessions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendee analytics for an expo
// @route   GET /api/analytics/attendees/:expoId
// @access  Private (Admin, Organizer)
const getAttendeeAnalytics = async (req, res, next) => {
  try {
    const { expoId } = req.params;

    const registrations = await Registration.find({ expo: expoId, type: 'attendee' })
      .populate('user', 'name email createdAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalAttendees: registrations.length,
      registrations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get exhibitor analytics for an expo
// @route   GET /api/analytics/exhibitors/:expoId
// @access  Private (Admin, Organizer)
const getExhibitorAnalytics = async (req, res, next) => {
  try {
    const { expoId } = req.params;

    // Exhibitors holding booths in this expo
    const booths = await Booth.find({ expo: expoId, exhibitor: { $ne: null } })
      .populate({
        path: 'exhibitor',
        populate: { path: 'user', select: 'name email' },
      });

    const exhibitors = booths.map((b) => ({
      boothNumber: b.boothNumber,
      size: b.size,
      status: b.status,
      exhibitor: b.exhibitor,
    }));

    res.status(200).json({
      success: true,
      totalExhibitors: exhibitors.length,
      exhibitors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get session attendance analytics for an expo
// @route   GET /api/analytics/sessions/:expoId
// @access  Private (Admin, Organizer)
const getSessionAnalytics = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const expoObjectId = new mongoose.Types.ObjectId(expoId);

    const sessions = await Session.aggregate([
      { $match: { expo: expoObjectId } },
      {
        $project: {
          title: 1,
          speaker: 1,
          location: 1,
          startTime: 1,
          capacity: 1,
          attendeeCount: { $size: { $ifNull: ['$registeredAttendees', []] } },
          occupancyPercentage: {
            $multiply: [
              {
                $divide: [
                  { $size: { $ifNull: ['$registeredAttendees', []] } },
                  { $max: ['$capacity', 1] },
                ],
              },
              100,
            ],
          },
        },
      },
      { $sort: { attendeeCount: -1 } },
    ]);

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booth analytics for an expo
// @route   GET /api/analytics/booths/:expoId
// @access  Private (Admin, Organizer)
const getBoothAnalytics = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const expoObjectId = new mongoose.Types.ObjectId(expoId);

    const breakdownBySize = await Booth.aggregate([
      { $match: { expo: expoObjectId } },
      {
        $group: {
          _id: '$size',
          total: { $sum: 1 },
          occupied: {
            $sum: {
              $cond: [{ $in: ['$status', ['assigned']] }, 1, 0],
            },
          },
          available: {
            $sum: {
              $cond: [{ $eq: ['$status', 'available'] }, 1, 0],
            },
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      breakdownBySize,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardAnalytics,
  getExpoAnalytics,
  getAttendeeAnalytics,
  getExhibitorAnalytics,
  getSessionAnalytics,
  getBoothAnalytics,
};
