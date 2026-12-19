const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Session = require('../models/Session');
const Registration = require('../models/Registration');


// @desc    Create a new expo
// @route   POST /api/expos
// @access  Private (Admin, Organizer)
const createExpo = async (req, res, next) => {
  try {
    const { title, description, theme, date, location, image, status, totalBooths } = req.body;

    if (date && date.start && date.end) {
      if (new Date(date.end) < new Date(date.start)) {
        return res.status(400).json({
          success: false,
          message: 'End date must be on or after start date',
        });
      }
    }

    const expo = await Expo.create({
      title,
      description,
      theme,
      date,
      location,
      image,
      status: status || 'draft',
      totalBooths: totalBooths || 0,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Expo created successfully',
      expo,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all expos
// @route   GET /api/expos
// @access  Public
const getExpos = async (req, res, next) => {
  try {
    const { status, city, search } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    if (city) {
      query['location.city'] = { $regex: city, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { theme: { $regex: search, $options: 'i' } },
        { 'location.venue': { $regex: search, $options: 'i' } },
      ];
    }

    const expos = await Expo.find(query)
      .populate('createdBy', 'name email')
      .sort({ 'date.start': 1 });

    res.status(200).json({
      success: true,
      count: expos.length,
      expos,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single expo by ID
// @route   GET /api/expos/:id
// @access  Public
const getExpoById = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id).populate('createdBy', 'name email');

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found',
      });
    }

    res.status(200).json({
      success: true,
      expo,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an expo
// @route   PUT /api/expos/:id
// @access  Private (Admin, Organizer)
const updateExpo = async (req, res, next) => {
  try {
    let expo = await Expo.findById(req.params.id);

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found',
      });
    }

    // Ensure only admin or creator can update
    if (req.user.role !== 'admin' && expo.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this expo',
      });
    }

    const { date } = req.body;
    if (date) {
      const startDate = date.start || expo.date?.start;
      const endDate = date.end || expo.date?.end;
      if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
        return res.status(400).json({
          success: false,
          message: 'End date must be on or after start date',
        });
      }
    }

    expo = await Expo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Expo updated successfully',
      expo,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an expo
// @route   DELETE /api/expos/:id
// @access  Private (Admin, Organizer)
const deleteExpo = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id);

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: 'Expo not found',
      });
    }

    if (req.user.role !== 'admin' && expo.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this expo',
      });
    }

    // Cascade delete related booths, sessions, registrations, and feedback
    await Booth.deleteMany({ expo: expo._id });
    await Session.deleteMany({ expo: expo._id });
    await Registration.deleteMany({ expo: expo._id });
    await expo.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Expo and associated data deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExpo,
  getExpos,
  getExpoById,
  updateExpo,
  deleteExpo,
};
