const express = require('express');
const { generateCertificate, verifyCertificate, getMyCertificates, downloadCertificate } = require('../controllers/certificateController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/generate', protect, generateCertificate);
router.get('/my', protect, getMyCertificates);
router.get('/verify/:certificateId', verifyCertificate); // Public
router.get('/download/:certificateId', protect, downloadCertificate);

module.exports = router;
