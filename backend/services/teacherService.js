const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Result = require('../models/Result');
const Quiz = require('../models/Quiz');

const getMyCourses = async (teacherId) => {
  const courses = await Course.find({ instructor: teacherId }).sort({ createdAt: -1 });
  return courses;
};

const getCourseStudents = async (courseId, teacherId) => {
  const course = await Course.findOne({ _id: courseId, instructor: teacherId });
  if (!course) {
    const error = new Error('Course not found or you are not the instructor');
    error.statusCode = 404;
    throw error;
  }

  const enrollments = await Enrollment.find({ course: courseId })
    .populate('user', 'name email')
    .sort({ enrolledAt: -1 });

  return {
    course: { id: course._id, title: course.title },
    students: enrollments.map((e) => ({
      id: e.user._id,
      name: e.user.name,
      email: e.user.email,
      progress: e.progress,
      isCompleted: e.isCompleted,
      enrolledAt: e.enrolledAt,
    })),
  };
};

const getCourseQuizResults = async (courseId, teacherId) => {
  const course = await Course.findOne({ _id: courseId, instructor: teacherId });
  if (!course) {
    const error = new Error('Course not found or you are not the instructor');
    error.statusCode = 404;
    throw error;
  }

  const quiz = await Quiz.findOne({ course: courseId });
  if (!quiz) {
    return { course: { id: course._id, title: course.title }, quiz: null, results: [] };
  }

  const results = await Result.find({ course: courseId })
    .populate('user', 'name email')
    .sort({ completedAt: -1 });

  const totalAttempts = results.length;
  const passedAttempts = results.filter((r) => r.passed).length;
  const averageScore = totalAttempts > 0
    ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / totalAttempts)
    : 0;

  return {
    course: { id: course._id, title: course.title },
    quiz: { id: quiz._id, title: quiz.title },
    stats: { totalAttempts, passedAttempts, averageScore },
    results: results.map((r) => ({
      studentName: r.user.name,
      studentEmail: r.user.email,
      score: r.score,
      passed: r.passed,
      completedAt: r.completedAt,
    })),
  };
};

module.exports = { getMyCourses, getCourseStudents, getCourseQuizResults };
