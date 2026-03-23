const lessonService = require('../services/lessonService');

const createLesson = async (req, res, next) => {
  try {
    const lesson = await lessonService.createLesson(req.body, req.file);
    res.status(201).json(lesson);
  } catch (error) {
    next(error);
  }
};

const updateLesson = async (req, res, next) => {
  try {
    const lesson = await lessonService.updateLesson(req.params.id, req.body, req.file);
    res.json(lesson);
  } catch (error) {
    next(error);
  }
};

const deleteLesson = async (req, res, next) => {
  try {
    await lessonService.deleteLesson(req.params.id);
    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const completeLesson = async (req, res, next) => {
  try {
    const enrollment = await lessonService.completeLesson(req.params.id, req.user._id);
    res.json({ message: 'Lesson marked as complete', enrollment });
  } catch (error) {
    next(error);
  }
};

module.exports = { createLesson, updateLesson, deleteLesson, completeLesson };
