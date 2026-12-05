const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    expo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expo',
      required: [true, 'Session must belong to an Expo'],
    },
    title: {
      type: String,
      required: [true, 'Please provide a session title'],
      trim: true,
    },
    topic: {
      type: String,
      trim: true,
      default: '',
    },
    speaker: {
      name: {
        type: String,
        required: [true, 'Please provide the speaker name'],
      },
      designation: {
        type: String,
        default: '',
      },
      organization: {
        type: String,
        default: '',
      },
    },
    location: {
      type: String,
      required: [true, 'Please provide a room/stage location'],
    },
    startTime: {
      type: Date,
      required: [true, 'Please provide a session start time'],
    },
    endTime: {
      type: Date,
      required: [true, 'Please provide a session end time'],
    },
    capacity: {
      type: Number,
      default: 100,
      min: [1, 'Capacity must be at least 1'],
    },
    registeredAttendees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Session', sessionSchema);
