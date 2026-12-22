const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['admin', 'organizer', 'exhibitor', 'attendee'],
        message: '{VALUE} is not a supported role',
      },
      default: 'attendee',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    profileImage: {
      type: String,
      default: '',
    },
    preferences: {
      notifications: { type: Boolean, default: true },
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // OTP fields for Forgot Password
    resetOtp: {
      type: String,
      default: undefined,
    },
    resetOtpExpireAt: {
      type: Date,
      default: undefined,
    },
    resetCodeHash: {
      type: String,
      default: undefined,
    },
    resetCodeExpires: {
      type: Date,
      default: undefined,
    },
    resetCodeAttempts: {
      type: Number,
      default: 0,
    },
    resetTokenHash: {
      type: String,
      default: undefined,
    },
    resetTokenExpires: {
      type: Date,
      default: undefined,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.password;
        delete ret.resetOtp;
        delete ret.resetOtpExpireAt;
        delete ret.resetCodeHash;
        delete ret.resetCodeExpires;
        delete ret.resetCodeAttempts;
        delete ret.resetTokenHash;
        delete ret.resetTokenExpires;
        return ret;
      },
    },
  }
);

// Encrypt password using bcryptjs before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare user entered password with hashed password in database
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Helper method to clear all reset password / OTP fields safely
userSchema.methods.clearResetFields = function () {
  this.resetOtp = undefined;
  this.resetOtpExpireAt = undefined;
  this.resetCodeHash = undefined;
  this.resetCodeExpires = undefined;
  this.resetCodeAttempts = 0;
  this.resetTokenHash = undefined;
  this.resetTokenExpires = undefined;
};

module.exports = mongoose.model('User', userSchema);