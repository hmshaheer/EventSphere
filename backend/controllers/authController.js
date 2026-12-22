const crypto = require('crypto');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

// @desc    Register a new user (Public)
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with that email already exists',
      });
    }

    // SECURITY: Public registration cannot assign admin or organizer roles.
    const ALLOWED_PUBLIC_ROLES = ['attendee', 'exhibitor'];
    const requestedRole = role ? role.toLowerCase().trim() : 'attendee';
    const assignedRole = ALLOWED_PUBLIC_ROLES.includes(requestedRole) ? requestedRole : 'attendee';

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: assignedRole,
      phone: phone || '',
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password credentials',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact support.',
      });
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request 6-digit OTP verification code for password reset
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email address',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists for this email, a 6-digit verification code has been sent.',
      });
    }

    // Generate 6-Digit Plain & Hashed OTP
    const rawOtp = crypto.randomInt(100000, 999999).toString();
    const codeHash = crypto.createHash('sha256').update(rawOtp).digest('hex');

    user.resetOtp = undefined; // the plain code is never stored, only its hash
    user.resetOtpExpireAt = undefined;
    user.resetCodeHash = codeHash;
    user.resetCodeExpires = Date.now() + 10 * 60 * 1000;
    user.resetCodeAttempts = 0;
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;

    await user.save({ validateBeforeSave: false });

    // Try sending email securely via Nodemailer
    try {
      await sendEmail({
        email: user.email,
        subject: 'Your EventSphere Password Reset Code',
        code: rawOtp,
        message: `Your EventSphere password reset code is: ${rawOtp}. It will expire in 10 minutes.`,
      });

      return res.status(200).json({
        success: true,
        message: '6-digit verification code sent successfully to your email.',
      });
    } catch (emailError) {
      user.resetOtp = undefined;
      user.resetOtpExpireAt = undefined;
      user.resetCodeHash = undefined;
      user.resetCodeExpires = undefined;
      await user.save({ validateBeforeSave: false });

      console.error('[forgot-password] email failed:', emailError.reason || '', emailError.message);
      return res.status(500).json({
        success: false,
        reason: emailError.reason || 'EMAIL_FAILED',
        message: emailError.reason ? emailError.message : 'Email could not be sent. Please check the email configuration.',
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Verify 6-digit OTP and return short-lived reset token
// @route   POST /api/auth/verify-reset-code
// @access  Public
const verifyResetCode = async (req, res, next) => {
  try {
    const { email, code, otp } = req.body;
    const inputCode = (code || otp || '').toString().trim();

    if (!email || !inputCode) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email address and verification code',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code',
      });
    }

    // Check expiration
    const expiryTime = user.resetOtpExpireAt || user.resetCodeExpires;
    if (!expiryTime || expiryTime < Date.now()) {
      if (user.clearResetFields) user.clearResetFields();
      await user.save({ validateBeforeSave: false });

      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new code.',
      });
    }

    if (user.resetCodeAttempts >= 5) {
      if (user.clearResetFields) user.clearResetFields();
      await user.save({ validateBeforeSave: false });

      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. Code invalidated. Please request a new one.',
      });
    }

    const enteredCodeHash = crypto.createHash('sha256').update(inputCode).digest('hex');
    const isCodeValid = (user.resetOtp === inputCode) || (enteredCodeHash === user.resetCodeHash);

    if (!isCodeValid) {
      user.resetCodeAttempts = (user.resetCodeAttempts || 0) + 1;
      await user.save({ validateBeforeSave: false });

      const remainingAttempts = 5 - user.resetCodeAttempts;
      return res.status(400).json({
        success: false,
        message: `Incorrect verification code. ${remainingAttempts} attempt(s) remaining.`,
      });
    }

    // Generate short-lived session reset token
    const rawResetToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');

    user.resetTokenHash = tokenHash;
    user.resetTokenExpires = Date.now() + 15 * 60 * 1000;
    user.resetOtp = undefined;
    user.resetOtpExpireAt = undefined;
    user.resetCodeHash = undefined;
    user.resetCodeExpires = undefined;
    user.resetCodeAttempts = 0;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Verification code validated successfully.',
      resetToken: rawResetToken,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using validated resetToken or Direct OTP
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const { email, resetToken, otp, code, password, newPassword } = req.body;
    const finalPassword = password || newPassword;
    const token = resetToken || req.params.token;
    const inputCode = (otp || code || '').toString().trim();

    if (!finalPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a new password',
      });
    }

    if (finalPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    let user;

    // Case 1: Verification with resetToken
    if (token) {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      let query = {
        $or: [
          { resetTokenHash: tokenHash, resetTokenExpires: { $gt: Date.now() } },
          { resetPasswordToken: tokenHash, resetPasswordExpires: { $gt: Date.now() } },
        ],
      };

      if (email) query.email = email.toLowerCase();
      user = await User.findOne(query);
    } 
    // Case 2: Verification directly with OTP + Email
    else if (email && inputCode) {
      const codeHash = crypto.createHash('sha256').update(inputCode).digest('hex');
      user = await User.findOne({
        email: email.toLowerCase(),
        $or: [
          { resetOtp: inputCode, resetOtpExpireAt: { $gt: Date.now() } },
          { resetCodeHash: codeHash, resetCodeExpires: { $gt: Date.now() } },
        ],
      });
    }

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset request. Please request a new OTP.',
      });
    }

    user.password = finalPassword;
    if (user.clearResetFields) {
      user.clearResetFields();
    } else {
      user.resetOtp = undefined;
      user.resetOtpExpireAt = undefined;
      user.resetTokenHash = undefined;
      user.resetTokenExpires = undefined;
      user.resetCodeHash = undefined;
      user.resetCodeExpires = undefined;
      user.resetCodeAttempts = 0;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful. Please log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a user with any role — Admin only
// @route   POST /api/auth/create-admin
// @access  Private (Admin)
const createPrivilegedUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, password, and role',
      });
    }

    const validRoles = ['admin', 'organizer', 'exhibitor', 'attendee'];
    const formattedRole = role.toLowerCase().trim();

    if (!validRoles.includes(formattedRole)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}`,
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with that email already exists',
      });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: formattedRole,
      phone: phone || '',
    });

    res.status(201).json({
      success: true,
      message: `User created successfully with role: ${formattedRole}`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password for logged in user
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current and new password are required.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (e) {
    next(e);
  }
};

// @desc    Get all users — Admin only
// @route   GET /api/auth/users
// @access  Private (Admin)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user by ID — Admin only
// @route   DELETE /api/auth/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account',
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role — Admin only
// @route   PUT /api/auth/users/:id/role
// @access  Private (Admin)
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const validRoles = ['admin', 'organizer', 'exhibitor', 'attendee'];

    if (!role || !validRoles.includes(role.toLowerCase().trim())) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}`,
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.role = role.toLowerCase().trim();
    await user.save();

    res.status(200).json({
      success: true,
      message: `User role updated to ${user.role} successfully`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  verifyResetCode,
  resetPassword,
  createPrivilegedUser,
  changePassword,
  getAllUsers,
  deleteUser,
  updateUserRole,
};