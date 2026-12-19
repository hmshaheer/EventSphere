const mongoose = require('mongoose');

// "exhibitor" points to the exhibitor's Company profile (the profile created on the Company Profile page).
const schema = new mongoose.Schema(
  {
    exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);
schema.index({ exhibitor: 1, expo: 1 }, { unique: true });

module.exports = mongoose.model('ExhibitorApplication', schema);
