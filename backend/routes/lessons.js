const express = require('express');
const { body } = require('express-validator');
const { createLesson, updateLesson, deleteLesson, completeLesson } = require('../controllers/lessonController');
const { protect, requireAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  requireAdmin,
  validate([
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('course').notEmpty().withMessage('Course ID is required'),
    body('type').isIn(['video', 'document']).withMessage('Type must be video or document'),
    body('content').notEmpty().withMessage('Content is required'),
  ]),
  createLesson
);

router.put('/:id', protect, requireAdmin, updateLesson);
router.delete('/:id', protect, requireAdmin, deleteLesson);
router.put('/:id/complete', protect, completeLesson);

module.exports = router;
