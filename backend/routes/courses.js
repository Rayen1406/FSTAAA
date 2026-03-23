const express = require('express');
const { body } = require('express-validator');
const { createCourse, getAllCourses, getCourseById, updateCourse, deleteCourse } = require('../controllers/courseController');
const { protect, requireTeacher } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.get('/', getAllCourses);
router.get('/:id', getCourseById);

router.post(
  '/',
  protect,
  requireTeacher,
  validate([
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').isIn(['aerodynamics', 'navigation', 'meteorology', 'regulations', 'flight-mechanics', 'safety', 'general']),
  ]),
  createCourse
);

router.put('/:id', protect, requireTeacher, updateCourse);
router.delete('/:id', protect, requireTeacher, deleteCourse);

module.exports = router;
