const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: true,
    },
    type: {
      type: String,
      enum: ['attendee', 'exhibitor'],
      default: 'attendee',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
    registeredSessions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Session',
      },
    ],
    bookmarkedSessions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Session',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure single registration per user per expo
registrationSchema.index({ user: 1, expo: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
