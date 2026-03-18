const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const Certificate = require('../models/Certificate');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const Course = require('../models/Course');

const generateCertificate = async (userId, courseId) => {
  // Check enrollment completion
  const enrollment = await Enrollment.findOne({ user: userId, course: courseId });
  if (!enrollment || !enrollment.isCompleted) {
    const error = new Error('Course must be completed before certificate generation');
    error.statusCode = 400;
    throw error;
  }

  // Check if certificate already exists
  const existing = await Certificate.findOne({ user: userId, course: courseId });
  if (existing) {
    return existing;
  }

  const certificateId = uuidv4();

  const certificate = await Certificate.create({
    user: userId,
    course: courseId,
    certificateId,
  });

  // Gamification: XP + badge for certification
  await User.findByIdAndUpdate(userId, {
    $inc: { xp: 100 },
    $push: {
      badges: {
        name: 'Certified',
        description: 'Earned a course certificate',
        icon: '🏆',
      },
    },
  });

  return certificate;
};

const verifyCertificate = async (certificateId) => {
  const certificate = await Certificate.findOne({ certificateId })
    .populate('user', 'name email')
    .populate('course', 'title category level');

  if (!certificate) {
    const error = new Error('Certificate not found');
    error.statusCode = 404;
    throw error;
  }

  return certificate;
};

const getMyCertificates = async (userId) => {
  const certificates = await Certificate.find({ user: userId })
    .populate('course', 'title category level thumbnail')
    .sort({ issuedAt: -1 });
  return certificates;
};

const generateCertificatePDF = async (certificateId, res) => {
  const certificate = await Certificate.findOne({ certificateId })
    .populate('user', 'name email')
    .populate('course', 'title category level');

  if (!certificate) {
    const error = new Error('Certificate not found');
    error.statusCode = 404;
    throw error;
  }

  const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify/${certificateId}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 120 });
  const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margins: { top: 50, bottom: 50, left: 60, right: 60 },
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=certificate-${certificateId}.pdf`);
  doc.pipe(res);

  // Background
  doc.rect(0, 0, doc.page.width, doc.page.height).fill('#0a1628');

  // Border decoration
  doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40)
    .lineWidth(2)
    .stroke('#f97316');

  doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60)
    .lineWidth(1)
    .stroke('#1e3a5f');

  // Header
  doc.fillColor('#f97316')
    .fontSize(14)
    .text('AEROPATH', 0, 55, { align: 'center' });

  doc.fillColor('#ffffff')
    .fontSize(32)
    .text('Certificate of Completion', 0, 80, { align: 'center' });

  doc.fillColor('#94a3b8')
    .fontSize(12)
    .text('This is to certify that', 0, 140, { align: 'center' });

  // Student name
  doc.fillColor('#f97316')
    .fontSize(28)
    .text(certificate.user.name, 0, 170, { align: 'center' });

  doc.fillColor('#94a3b8')
    .fontSize(12)
    .text('has successfully completed the course', 0, 215, { align: 'center' });

  // Course title
  doc.fillColor('#ffffff')
    .fontSize(22)
    .text(certificate.course.title, 0, 240, { align: 'center' });

  // Level & Category
  doc.fillColor('#94a3b8')
    .fontSize(11)
    .text(`Level: ${certificate.course.level} | Category: ${certificate.course.category}`, 0, 275, { align: 'center' });

  // Date
  doc.fillColor('#94a3b8')
    .fontSize(11)
    .text(`Issued: ${new Date(certificate.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 0, 300, { align: 'center' });

  // Certificate ID
  doc.fillColor('#64748b')
    .fontSize(9)
    .text(`Certificate ID: ${certificate.certificateId}`, 0, 325, { align: 'center' });

  // QR Code
  doc.image(qrBuffer, doc.page.width / 2 - 50, 350, { width: 100, height: 100 });

  doc.fillColor('#64748b')
    .fontSize(8)
    .text('Scan to verify', 0, 455, { align: 'center' });

  // Signature line
  doc.moveTo(doc.page.width / 2 - 100, 490)
    .lineTo(doc.page.width / 2 + 100, 490)
    .lineWidth(1)
    .stroke('#94a3b8');

  doc.fillColor('#94a3b8')
    .fontSize(10)
    .text('Federation Administrator', 0, 497, { align: 'center' });

  doc.end();
};

module.exports = { generateCertificate, verifyCertificate, getMyCertificates, generateCertificatePDF };
