const mongoose = require('mongoose');
const crypto = require('crypto');
const EventRegistration = require('../models/EventRegistration');
const Registration = require('../models/Registration');
const Expo = require('../models/Expo');

const isId = (v) => typeof v === 'string' && mongoose.Types.ObjectId.isValid(v);

const newTicketNumber = () => 'ES-' + crypto.randomBytes(4).toString('hex').toUpperCase();

// POST /api/event-registrations/expo/:id   (attendee registers and gets a ticket)
const registerForExpo = async (req, res, next) => {
  try {
    if (req.user.role !== 'attendee') {
      return res.status(403).json({ success: false, message: 'Only attendees can register for an expo pass.' });
    }
    const expoId = req.params.id;
    if (!isId(expoId)) return res.status(404).json({ success: false, message: 'Expo not found' });

    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ success: false, message: 'Expo not found' });
    if (expo.status === 'draft' || expo.status === 'completed') {
      return res.status(400).json({ success: false, message: `Registration is closed for a ${expo.status} expo.` });
    }

    const existing = await EventRegistration.findOne({ user: req.user._id, expo: expoId });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'You are already registered for this event!',
        registration: existing,
      });
    }

    let registration = null;
    for (let i = 0; i < 5 && !registration; i += 1) {
      try {
        registration = await EventRegistration.create({
          user: req.user._id,
          expo: expoId,
          ticketNumber: newTicketNumber(),
        });
      } catch (err) {
        if (err.code === 11000) {
          // Same user registered at the same time, or ticket number clash
          const again = await EventRegistration.findOne({ user: req.user._id, expo: expoId });
          if (again) registration = again;
          else continue;
        } else {
          throw err;
        }
      }
    }
    if (!registration) return res.status(500).json({ success: false, message: 'Could not generate a ticket. Try again.' });

    res.status(201).json({ success: true, message: 'Event pass generated successfully!', registration });
  } catch (error) {
    next(error);
  }
};

// GET /api/event-registrations/check/:id
const checkRegistrationStatus = async (req, res, next) => {
  try {
    if (!isId(req.params.id)) return res.status(200).json({ success: true, isRegistered: false });
    const registration = await EventRegistration.findOne({ user: req.user._id, expo: req.params.id });
    if (registration) {
      return res.status(200).json({
        success: true,
        isRegistered: true,
        ticketNumber: registration.ticketNumber,
        registeredAt: registration.createdAt,
      });
    }
    res.status(200).json({ success: true, isRegistered: false });
  } catch (error) {
    next(error);
  }
};

// GET /api/event-registrations/my   (attendee: all own tickets)
const getMyTickets = async (req, res, next) => {
  try {
    const registrations = await EventRegistration.find({ user: req.user._id })
      .populate('expo', 'title theme date location status')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: registrations.length, registrations });
  } catch (error) {
    next(error);
  }
};

// GET /api/event-registrations?expo=<id>   (admin/organizer)
// Lists every attendee registration. Without ?expo it lists all expos.
const listRegistrations = async (req, res, next) => {
  try {
    const q = {};
    if (req.query.expo && req.query.expo !== 'all') {
      if (!isId(req.query.expo)) return res.json({ success: true, count: 0, registrations: [] });
      q.expo = req.query.expo;
    }

    const rows = await EventRegistration.find(q)
      .populate('user', 'name email phone role')
      .populate('expo', 'title theme date location status')
      .sort({ createdAt: -1 });

    // Attendees who registered through the older "Registration" flow but have no ticket
    const legacy = await Registration.find({ ...q, type: 'attendee' })
      .populate('user', 'name email phone role')
      .populate('expo', 'title theme date location status')
      .sort({ createdAt: -1 });

    const seen = new Set(rows.map((r) => `${r.user?._id}|${r.expo?._id}`));
    const registrations = [
      ...rows.map((r) => ({
        _id: r._id,
        ticketNumber: r.ticketNumber,
        user: r.user,
        expo: r.expo,
        registeredAt: r.createdAt,
      })),
      ...legacy
        .filter((r) => !seen.has(`${r.user?._id}|${r.expo?._id}`))
        .map((r) => ({ _id: r._id, ticketNumber: null, user: r.user, expo: r.expo, registeredAt: r.createdAt })),
    ].filter((r) => r.user && r.expo);

    registrations.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));
    res.json({ success: true, count: registrations.length, registrations });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/event-registrations/:id   (admin/organizer can remove a registration)
const removeRegistration = async (req, res, next) => {
  try {
    if (!isId(req.params.id)) return res.status(404).json({ success: false, message: 'Registration not found' });
    const doc = await EventRegistration.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Registration not found' });
    res.json({ success: true, message: 'Registration removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerForExpo, checkRegistrationStatus, getMyTickets, listRegistrations, removeRegistration };
