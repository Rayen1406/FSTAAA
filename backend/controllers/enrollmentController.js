const enrollmentService = require('../services/enrollmentService');

const enrollInCourse = async (req, res, next) => {
  try {
    const enrollment = await enrollmentService.enrollInCourse(req.user._id, req.body.courseId);
    res.status(201).json(enrollment);
  } catch (error) {
    next(error);
  }
};

const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await enrollmentService.getMyEnrollments(req.user._id);
    res.json(enrollments);
  } catch (error) {
    next(error);
  }
};

const getCourseProgress = async (req, res, next) => {
  try {
    const progress = await enrollmentService.getCourseProgress(req.user._id, req.params.courseId);
    res.json(progress);
  } catch (error) {
    next(error);
  }
};

module.exports = { enrollInCourse, getMyEnrollments, getCourseProgress };
