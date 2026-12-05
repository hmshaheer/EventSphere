const mongoose = require('mongoose');

const expoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an expo title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide an expo description'],
    },
    theme: {
      type: String,
      trim: true,
      default: 'General Exhibition',
    },
    date: {
      start: {
        type: Date,
        required: [true, 'Please provide a start date'],
      },
      end: {
        type: Date,
        required: [true, 'Please provide an end date'],
      },
    },
    location: {
      venue: {
        type: String,
        required: [true, 'Please provide a venue name'],
      },
      address: {
        type: String,
        default: '',
      },
      city: {
        type: String,
        required: [true, 'Please provide a city'],
      },
    },
    image: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'ongoing', 'completed'],
      default: 'draft',
    },
    totalBooths: {
      type: Number,
      default: 0,
      min: [0, 'Total booths cannot be negative'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Expo', expoSchema);
