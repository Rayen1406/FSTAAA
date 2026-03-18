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

  const completedEnrollments = await Enrollment.countDocuments({ isCompleted: true });
  const completionRate = totalEnrollments > 0
    ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0;

  // Recent enrollments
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
    completionRate,
    recentEnrollments,
  };
};

const getAllUsers = async () => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  return users;
};

const updateUserRole = async (userId, role) => {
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
  // Clean up user data
  await Promise.all([
    Enrollment.deleteMany({ user: userId }),
    Result.deleteMany({ user: userId }),
    Certificate.deleteMany({ user: userId }),
  ]);
  return user;
};

module.exports = { getStats, getAllUsers, updateUserRole, deleteUser };
