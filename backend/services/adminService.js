const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Certificate = require('../models/Certificate');
const Result = require('../models/Result');

const getStats = async () => {
  const [totalUsers, totalCourses, totalEnrollments, totalCertificates] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
    Enrollment.countDocuments(),
    Certificate.countDocuments(),
  ]);

  const [studentCount, teacherCount, adminCount] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'admin' }),
  ]);

  const completedEnrollments = await Enrollment.countDocuments({ isCompleted: true });
  const completionRate = totalEnrollments > 0
    ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0;

  const recentEnrollments = await Enrollment.find()
    .populate('user', 'name email')
    .populate('course', 'title')
    .sort({ enrolledAt: -1 })
    .limit(5);

  return {
    totalUsers,
    totalCourses,
    totalEnrollments,
    totalCertificates,
    studentCount,
    teacherCount,
    adminCount,
    completionRate,
    recentEnrollments,
  };
};

const getAllUsers = async () => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  return users;
};

const updateUserRole = async (userId, role) => {
  if (!['student', 'teacher', 'admin'].includes(role)) {
    const error = new Error('Invalid role. Must be student, teacher, or admin.');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('-password');
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return user;
};

const deleteUser = async (userId) => {
  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  await Promise.all([
    Enrollment.deleteMany({ user: userId }),
    Result.deleteMany({ user: userId }),
    Certificate.deleteMany({ user: userId }),
  ]);
  return user;
};

const approveUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  
  user.isApproved = true;
  await user.save();
  
  return { message: 'User approved successfully', user: { id: user._id, name: user.name, email: user.email, isApproved: user.isApproved } };
};

const createTeacher = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error('User already exists with this email');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'teacher',
    isVerified: true,  // Auto-verified since admin created them
    isApproved: true,  // Auto-approved
  });

  return { message: 'Teacher account created successfully', user: { id: user._id, name: user.name, email: user.email, role: user.role } };
};

module.exports = { getStats, getAllUsers, updateUserRole, deleteUser, approveUser, createTeacher };
