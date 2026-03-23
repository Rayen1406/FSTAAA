const express = require('express');
const { body } = require('express-validator');
const { createLesson, updateLesson, deleteLesson, completeLesson } = require('../controllers/lessonController');
const { protect, requireTeacher } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const upload = require('../middleware/upload');

const router = express.Router();

router.post(
  '/',
  protect,
  requireTeacher,
  upload.single('file'),
  validate([
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('course').notEmpty().withMessage('Course ID is required'),
    body('type').isIn(['video', 'document']).withMessage('Type must be video or document'),
  ]),
  createLesson
);

router.put('/:id', protect, requireTeacher, upload.single('file'), updateLesson);
router.delete('/:id', protect, requireTeacher, deleteLesson);
router.put('/:id/complete', protect, completeLesson);

module.exports = router;
