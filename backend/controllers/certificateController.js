const certificateService = require('../services/certificateService');

const generateCertificate = async (req, res, next) => {
  try {
    const certificate = await certificateService.generateCertificate(req.user._id, req.body.courseId);
    res.status(201).json(certificate);
  } catch (error) {
    next(error);
  }
};

const verifyCertificate = async (req, res, next) => {
  try {
    const certificate = await certificateService.verifyCertificate(req.params.certificateId);
    res.json(certificate);
  } catch (error) {
    next(error);
  }
};

const getMyCertificates = async (req, res, next) => {
  try {
    const certificates = await certificateService.getMyCertificates(req.user._id);
    res.json(certificates);
  } catch (error) {
    next(error);
  }
};

const downloadCertificate = async (req, res, next) => {
  try {
    await certificateService.generateCertificatePDF(req.params.certificateId, res);
  } catch (error) {
    next(error);
  }
};

module.exports = { generateCertificate, verifyCertificate, getMyCertificates, downloadCertificate };
