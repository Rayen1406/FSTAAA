const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const User = require('../models/User');

const enrollInCourse = async (userId, courseId) => {
  const course = await Course.findById(courseId);
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  const existing = await Enrollment.findOne({ user: userId, course: courseId });
  if (existing) {
    const error = new Error('Already enrolled in this course');
    error.statusCode = 400;
    throw error;
  }

  const enrollment = await Enrollment.create({ user: userId, course: courseId });

  // Gamification: grant XP for enrolling
  await User.findByIdAndUpdate(userId, { $inc: { xp: 10 } });

  return enrollment;
};

const getMyEnrollments = async (userId) => {
  const enrollments = await Enrollment.find({ user: userId })
    .populate('course', 'title description thumbnail category level totalLessons')
    .sort({ enrolledAt: -1 });
  return enrollments;
};

const getCourseProgress = async (userId, courseId) => {
  const enrollment = await Enrollment.findOne({ user: userId, course: courseId })
    .populate('completedLessons', 'title order');
  if (!enrollment) {
    const error = new Error('Not enrolled in this course');
    error.statusCode = 404;
    throw error;
  }
  return enrollment;
};

module.exports = { enrollInCourse, getMyEnrollments, getCourseProgress };
