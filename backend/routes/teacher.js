const express = require('express');
const { getMyCourses, getCourseStudents, getCourseQuizResults } = require('../controllers/teacherController');
const { protect, requireTeacher } = require('../middleware/auth');

const router = express.Router();

router.use(protect, requireTeacher);

router.get('/courses', getMyCourses);
router.get('/courses/:id/students', getCourseStudents);
router.get('/courses/:id/quiz-results', getCourseQuizResults);

module.exports = router;
