const Session = require('../models/Session');
const Registration = require('../models/Registration');

// @desc    Get master schedule for an expo (grouped by date/time and location)
// @route   GET /api/schedules/expo/:expoId
// @access  Public
const getScheduleByExpo = async (req, res, next) => {
  try {
    const { expoId } = req.params;

    const sessions = await Session.find({ expo: expoId })
      .sort({ startTime: 1 })
      .populate('registeredAttendees', 'name');

    // Group sessions by day
    const scheduleByDate = {};

    sessions.forEach((session) => {
      const dateKey = session.startTime.toISOString().split('T')[0];
      if (!scheduleByDate[dateKey]) {
        scheduleByDate[dateKey] = [];
      }
      scheduleByDate[dateKey].push(session);
    });

    res.status(200).json({
      success: true,
      totalSessions: sessions.length,
      scheduleByDate,
      sessions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's personalized schedule (registered & bookmarked)
// @route   GET /api/schedules/my
// @access  Private
const getMySchedule = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const query = { user: req.user._id };

    if (expoId) {
      query.expo = expoId;
    }

    const registrations = await Registration.find(query)
      .populate({
        path: 'registeredSessions',
        populate: { path: 'expo', select: 'title location date' },
      })
      .populate({
        path: 'bookmarkedSessions',
        populate: { path: 'expo', select: 'title location date' },
      })
      .populate('expo', 'title location date');

    let allRegisteredSessions = [];
    let allBookmarkedSessions = [];

    registrations.forEach((reg) => {
      if (reg.registeredSessions) {
        allRegisteredSessions.push(...reg.registeredSessions);
      }
      if (reg.bookmarkedSessions) {
        allBookmarkedSessions.push(...reg.bookmarkedSessions);
      }
    });

    res.status(200).json({
      success: true,
      registrations,
      registeredSessions: allRegisteredSessions,
      bookmarkedSessions: allBookmarkedSessions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getScheduleByExpo,
  getMySchedule,
};
