const mongoose = require('mongoose');
const Application = require('../models/ExhibitorApplication');
const Company = require('../models/Company');
const Expo = require('../models/Expo');

const isId = (v) => typeof v === 'string' && mongoose.Types.ObjectId.isValid(v);

// GET /api/exhibitors/applications
// exhibitor -> own applications | admin/organizer -> all (optional ?expo=)
const list = async (req, res, next) => {
  try {
    const q = {};
    if (req.user.role === 'exhibitor') {
      const company = await Company.findOne({ user: req.user._id });
      if (!company) return res.json({ success: true, count: 0, applications: [] });
      q.exhibitor = company._id;
    } else if (['admin', 'organizer'].includes(req.user.role)) {
      if (req.query.expo) {
        if (!isId(req.query.expo)) return res.json({ success: true, count: 0, applications: [] });
        q.expo = req.query.expo;
      }
      if (req.query.status) q.status = req.query.status;
    } else {
      return res.status(403).json({ success: false, message: 'Not allowed.' });
    }

    const applications = await Application.find(q)
      .populate('exhibitor', 'companyName category status contactEmail phone website')
      .populate('expo', 'title date location')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: applications.length, applications });
  } catch (e) {
    next(e);
  }
};

// POST /api/exhibitors/applications/:expoId
const apply = async (req, res, next) => {
  try {
    if (req.user.role !== 'exhibitor') {
      return res.status(403).json({ success: false, message: 'Only exhibitors can apply.' });
    }
    if (!isId(req.params.expoId)) {
      return res.status(404).json({ success: false, message: 'Expo not found.' });
    }

    const company = await Company.findOne({ user: req.user._id });
    if (!company) {
      return res.status(400).json({
        success: false,
        code: 'NO_COMPANY_PROFILE',
        message: 'Pehle "Company Profile" page par apni company ka profile banao, phir apply karo.',
      });
    }
    if (company.status !== 'approved') {
      return res.status(403).json({
        success: false,
        code: 'COMPANY_NOT_APPROVED',
        message:
          company.status === 'rejected'
            ? 'Aapka company profile reject ho gaya hai. Profile update karke dobara bhejo.'
            : 'Aapka company profile abhi admin approval ka wait kar raha hai. Approve hone ke baad apply kar sakte ho.',
      });
    }

    const expo = await Expo.findById(req.params.expoId);
    if (!expo) return res.status(404).json({ success: false, message: 'Expo not found.' });
    if (expo.status === 'draft' || expo.status === 'completed') {
      return res.status(400).json({ success: false, message: `Applications are closed for a ${expo.status} expo.` });
    }

    const old = await Application.findOne({ exhibitor: company._id, expo: expo._id });
    if (old) {
      return res.status(409).json({ success: false, message: `Application already ${old.status}.`, application: old });
    }

    const application = await Application.create({ exhibitor: company._id, expo: expo._id });
    res.status(201).json({ success: true, message: 'Application submitted successfully.', application });
  } catch (e) {
    next(e);
  }
};

// PUT /api/exhibitors/applications/:id/review  (admin/organizer)
const review = async (req, res, next) => {
  try {
    if (!['approved', 'rejected'].includes(req.body.status)) {
      return res.status(400).json({ success: false, message: 'Invalid review status.' });
    }
    if (!isId(req.params.id)) return res.status(404).json({ success: false, message: 'Application not found.' });
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    application.status = req.body.status;
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    await application.save();
    res.json({ success: true, message: `Application ${req.body.status}.`, application });
  } catch (e) {
    next(e);
  }
};

module.exports = { list, apply, review };
