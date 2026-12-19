const Registration = require('../models/Registration');
const Expo = require('../models/Expo');

// @desc    Register for an expo
// @route   POST /api/registrations/expo/:expoId
// @access  Private
const registerForExpo = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const { type } = req.body;

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found',
      });
    }

    const existingRegistration = await Registration.findOne({
      user: req.user._id,
      expo: expoId,
    });

    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this expo',
        registration: existingRegistration,
      });
    }

    const registration = await Registration.create({
      user: req.user._id,
      expo: expoId,
      type: type || (req.user.role === 'exhibitor' ? 'exhibitor' : 'attendee'),
      status: 'approved',
    });

    const populated = await Registration.findById(registration._id).populate(
      'expo',
      'title description date location image'
    );

    res.status(201).json({
      success: true,
      message: 'Successfully registered for expo',
      registration: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's expo registrations
// @route   GET /api/registrations/my
// @access  Private
const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('expo', 'title description date location image status')
      .populate('registeredSessions', 'title speaker location startTime endTime')
      .populate('bookmarkedSessions', 'title speaker location startTime endTime')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: registrations.length,
      registrations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations for an expo (Admin/Organizer)
// @route   GET /api/registrations/expo/:expoId
// @access  Private (Admin, Organizer)
const getRegistrationsByExpo = async (req, res, next) => {
  try {
    const { expoId } = req.params;
    const { status, type } = req.query;
    const query = { expo: expoId };

    if (status) query.status = status;
    if (type) query.type = type;

    const registrations = await Registration.find(query)
      .populate('user', 'name email phone profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: registrations.length,
      registrations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update registration status
// @route   PUT /api/registrations/:id/status
// @access  Private (Admin, Organizer)
const updateRegistrationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration record not found',
      });
    }

    registration.status = status;
    await registration.save();

    res.status(200).json({
      success: true,
      message: `Registration status updated to ${status}`,
      registration,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an expo registration
// @route   DELETE /api/registrations/:id
// @access  Private
const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration record not found',
      });
    }

    if (
      req.user.role !== 'admin' &&
      registration.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this registration',
      });
    }

    await registration.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerForExpo,
  getMyRegistrations,
  getRegistrationsByExpo,
  updateRegistrationStatus,
  cancelRegistration,
};
