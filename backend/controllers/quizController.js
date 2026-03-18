const quizService = require('../services/quizService');

const createQuiz = async (req, res, next) => {
  try {
    const quiz = await quizService.createQuiz(req.body);
    res.status(201).json(quiz);
  } catch (error) {
    next(error);
  }
};

const getQuizByCourse = async (req, res, next) => {
  try {
    const quiz = await quizService.getQuizByCourse(req.params.courseId);
    res.json(quiz);
  } catch (error) {
    next(error);
  }
};

const submitQuiz = async (req, res, next) => {
  try {
    const result = await quizService.submitQuiz(req.params.id, req.user._id, req.body.answers);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const getMyResults = async (req, res, next) => {
  try {
    const results = await quizService.getResultsByUser(req.user._id);
    res.json(results);
  } catch (error) {
    next(error);
  }
};

module.exports = { createQuiz, getQuizByCourse, submitQuiz, getMyResults };
