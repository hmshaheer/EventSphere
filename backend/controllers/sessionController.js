const Session = require('../models/Session');
const Registration = require('../models/Registration');
const { emitSocketEvent } = require('../socket/socketHandler');

// @desc    Create a new session
// @route   POST /api/sessions
// @access  Private (Admin, Organizer)
const createSession = async (req, res, next) => {
  try {
    const {
      expo,
      title,
      topic,
      speaker,
      location,
      startTime,
      endTime,
      capacity,
    } = req.body;

    const session = await Session.create({
      expo,
      title,
      topic: topic || '',
      speaker,
      location,
      startTime,
      endTime,
      capacity: capacity || 100,
      registeredAttendees: [],
    });

    emitSocketEvent('scheduleUpdated', { session, action: 'created', expoId: expo }, `expo_${expo}`);

    res.status(201).json({
      success: true,
      message: 'Session created successfully',
      session,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all sessions for an expo
// @route   GET /api/sessions/expo/:expoId
// @access  Public
const getSessionsByExpo = async (req, res, next) => {
  try {
    const sessions = await Session.find({ expo: req.params.expoId }).sort({
      startTime: 1,
    });

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single session by ID
// @route   GET /api/sessions/:id
// @access  Public
const getSessionById = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('expo', 'title date location')
      .populate('registeredAttendees', 'name email');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a session
// @route   PUT /api/sessions/:id
// @access  Private (Admin, Organizer)
const updateSession = async (req, res, next) => {
  try {
    let session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    session = await Session.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    emitSocketEvent('scheduleUpdated', { session, action: 'updated', expoId: session.expo }, `expo_${session.expo}`);

    res.status(200).json({
      success: true,
      message: 'Session updated successfully',
      session,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a session
// @route   DELETE /api/sessions/:id
// @access  Private (Admin, Organizer)
const deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    const expoId = session.expo;
    await session.deleteOne();

    emitSocketEvent('scheduleUpdated', { sessionId: req.params.id, action: 'deleted', expoId }, `expo_${expoId}`);

    res.status(200).json({
      success: true,
      message: 'Session deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register attendee for a session
// @route   POST /api/sessions/:id/register
// @access  Private (Attendee)
const registerForSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    if (req.user.role !== 'attendee') return res.status(403).json({success:false,message:'Only attendees can register for sessions.'});
    const expoRegistration=await Registration.findOne({user:req.user._id,expo:session.expo,type:'attendee',status:{$ne:'rejected'}});
    if(!expoRegistration)return res.status(403).json({success:false,message:'Register for this expo before registering for its sessions.'});
    // Check capacity
    if (session.registeredAttendees.length >= session.capacity) {
      return res.status(400).json({
        success: false,
        message: 'This session has reached its full capacity',
      });
    }

    // Check if already registered
    const alreadyRegistered = session.registeredAttendees.some(
      (userId) => userId.toString() === req.user._id.toString()
    );

    if (alreadyRegistered) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this session',
      });
    }

    session.registeredAttendees.push(req.user._id);
    await session.save();

    // Also link to user's expo registration record if exists
    await Registration.findOneAndUpdate(
      { user: req.user._id, expo: session.expo },
      { $addToSet: { registeredSessions: session._id } }
    );

    res.status(200).json({
      success: true,
      message: 'Successfully registered for session',
      session,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bookmark a session
// @route   POST /api/sessions/:id/bookmark
// @access  Private
const bookmarkSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Find or create registration for tracking bookmarks
    let registration = await Registration.findOne({
      user: req.user._id,
      expo: session.expo,
    });

    if (!registration) {
      registration = await Registration.create({
        user: req.user._id,
        expo: session.expo,
        type: 'attendee',
        status: 'approved',
        bookmarkedSessions: [session._id],
      });
    } else {
      await Registration.updateOne(
        { _id: registration._id },
        { $addToSet: { bookmarkedSessions: session._id } }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Session bookmarked successfully',
      sessionId: session._id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a bookmarked session
// @route   DELETE /api/sessions/:id/bookmark
// @access  Private
const removeBookmark = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    await Registration.findOneAndUpdate(
      { user: req.user._id, expo: session.expo },
      { $pull: { bookmarkedSessions: session._id } }
    );

    res.status(200).json({
      success: true,
      message: 'Bookmark removed successfully',
      sessionId: session._id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSession,
  getSessionsByExpo,
  getSessionById,
  updateSession,
  deleteSession,
  registerForSession,
  bookmarkSession,
  removeBookmark,
};
