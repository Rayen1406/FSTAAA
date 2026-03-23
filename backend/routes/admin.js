const express = require('express');
const { getStats, getAllUsers, updateUserRole, deleteUser, approveUser, createTeacher } = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, requireAdmin);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUserRole);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/approve', approveUser);
router.post('/teachers', createTeacher);

module.exports = router;
