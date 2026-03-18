const express = require('express');
const { enrollInCourse, getMyEnrollments, getCourseProgress } = require('../controllers/enrollmentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, enrollInCourse);
router.get('/my', protect, getMyEnrollments);
router.get('/:courseId/progress', protect, getCourseProgress);

module.exports = router;
