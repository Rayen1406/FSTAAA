const teacherService = require('../services/teacherService');

const getMyCourses = async (req, res, next) => {
  try {
    const courses = await teacherService.getMyCourses(req.user._id);
    res.json(courses);
  } catch (error) {
    next(error);
  }
};

const getCourseStudents = async (req, res, next) => {
  try {
    const data = await teacherService.getCourseStudents(req.params.id, req.user._id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

const getCourseQuizResults = async (req, res, next) => {
  try {
    const data = await teacherService.getCourseQuizResults(req.params.id, req.user._id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyCourses, getCourseStudents, getCourseQuizResults };
