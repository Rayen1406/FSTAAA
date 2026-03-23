const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { sendOtpEmail } = require('./emailService');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });
};

const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};

const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error('User already exists with this email');
    error.statusCode = 400;
    throw error;
  }

  const otp = generateOtp();
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  const user = await User.create({
    name,
    email,
    password,
    role: 'student',
    otp,
    otpExpires,
    isVerified: false,
  });

  try {
    await sendOtpEmail(email, otp);
  } catch (err) {
    console.error('Failed to send OTP email:', err.message);
  }

  return {
    message: 'Account created. Please verify your email with the OTP sent.',
    email: user.email,
  };
};

const verifyOtp = async ({ email, otp }) => {
  const user = await User.findOne({ email }).select('+otp +otpExpires');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (user.isVerified) {
    const error = new Error('Account is already verified');
    error.statusCode = 400;
    throw error;
  }

  if (!user.otp || !user.otpExpires) {
    const error = new Error('No OTP found. Please request a new one.');
    error.statusCode = 400;
    throw error;
  }

  if (new Date() > user.otpExpires) {
    const error = new Error('OTP has expired. Please request a new one.');
    error.statusCode = 400;
    throw error;
  }

  if (user.otp !== otp) {
    const error = new Error('Invalid OTP code');
    error.statusCode = 400;
    throw error;
  }

  user.isVerified = true;
  user.otp = undefined;
  user.otpExpires = undefined;
  await user.save();

  const token = generateToken(user._id);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

const resendOtp = async ({ email }) => {
  const user = await User.findOne({ email }).select('+otp +otpExpires');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  if (user.isVerified) {
    const error = new Error('Account is already verified');
    error.statusCode = 400;
    throw error;
  }

  const otp = generateOtp();
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

  user.otp = otp;
  user.otpExpires = otpExpires;
  await user.save();

  try {
    await sendOtpEmail(email, otp);
  } catch (err) {
    console.error('Failed to send OTP email:', err.message);
  }

  return { message: 'A new OTP has been sent to your email.' };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  if (!user.isVerified) {
    const error = new Error('Please verify your email before logging in');
    error.statusCode = 403;
    error.code = 'NOT_VERIFIED';
    throw error;
  }

  if (user.role === 'student' && !user.isApproved) {
    const error = new Error('Your account is pending admin approval.');
    error.statusCode = 403;
    error.code = 'NOT_APPROVED';
    throw error;
  }

  const token = generateToken(user._id);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const Enrollment = require('../models/Enrollment');
  const Certificate = require('../models/Certificate');

  const [enrolledCount, completedCount, certificateCount] = await Promise.all([
    Enrollment.countDocuments({ user: userId }),
    Enrollment.countDocuments({ user: userId, isCompleted: true }),
    Certificate.countDocuments({ user: userId }),
  ]);

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    bio: user.bio,
    createdAt: user.createdAt,
    stats: {
      enrolledCourses: enrolledCount,
      completedCourses: completedCount,
      certificates: certificateCount,
    },
  };
};

const updateProfile = async (userId, updates) => {
  const allowedUpdates = ['name', 'avatar', 'bio'];
  const filteredUpdates = {};
  for (const key of allowedUpdates) {
    if (updates[key] !== undefined) filteredUpdates[key] = updates[key];
  }

  const user = await User.findByIdAndUpdate(userId, filteredUpdates, {
    new: true,
    runValidators: true,
  });
  return user;
};

const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }

  const isMatch = await user.comparePassword(oldPassword);
  if (!isMatch) {
    const error = new Error('Current password is incorrect');
    error.statusCode = 400;
    throw error;
  }

  user.password = newPassword;
  await user.save();

  return { message: 'Password changed successfully' };
};

module.exports = { registerUser, verifyOtp, resendOtp, loginUser, getProfile, updateProfile, changePassword };
