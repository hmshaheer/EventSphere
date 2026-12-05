const EventRegistration = require('../models/EventRegistration');
const Expo = require('../models/Expo');
const crypto = require('crypto');

// @desc    Register user for an expo
// @route   POST /api/event-registrations/expo/:id
// @access  Private
const registerForExpo = async (req, res, next) => {
  try {
    const expoId = req.params.id;
    const userId = req.user._id;

    const expo = await Expo.findById(expoId);
    if (!expo) {
      return res.status(404).json({ success: false, message: 'Expo not found' });
    }

    const existingRegistration = await EventRegistration.findOne({ user: userId, expo: expoId });
    if (existingRegistration) {
      return res.status(200).json({
        success: true,
        message: 'You are already registered for this event!',
        registration: existingRegistration,
      });
    }

    const ticketNumber = 'ES-' + crypto.randomBytes(3).toString('hex').toUpperCase();

    const eventRegistration = await EventRegistration.create({
      user: userId,
      expo: expoId,
      ticketNumber,
    });

    res.status(201).json({
      success: true,
      message: 'Event pass generated successfully!',
      registration: eventRegistration,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check registration status
// @route   GET /api/event-registrations/check/:id
// @access  Private
const checkRegistrationStatus = async (req, res, next) => {
  try {
    const expoId = req.params.id;
    const userId = req.user._id;

    const registration = await EventRegistration.findOne({ user: userId, expo: expoId });

    if (registration) {
      return res.status(200).json({
        success: true,
        isRegistered: true,
        ticketNumber: registration.ticketNumber,
      });
    }

    res.status(200).json({
      success: true,
      isRegistered: false,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerForExpo, checkRegistrationStatus };