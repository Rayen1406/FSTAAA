const express = require('express');
const { body } = require('express-validator');
const { createQuiz, getQuizByCourse, submitQuiz, getMyResults } = require('../controllers/quizController');
const { protect, requireTeacher } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  requireTeacher,
  validate([
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('course').notEmpty().withMessage('Course ID is required'),
    body('questions').isArray({ min: 1 }).withMessage('At least one question is required'),
  ]),
  createQuiz
);

router.get('/course/:courseId', protect, getQuizByCourse);
router.post('/:id/submit', protect, submitQuiz);
router.get('/results', protect, getMyResults);

module.exports = router;
