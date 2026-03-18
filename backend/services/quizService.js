const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const User = require('../models/User');

const createQuiz = async (quizData) => {
  const quiz = await Quiz.create(quizData);
  return quiz;
};

const getQuizByCourse = async (courseId) => {
  const quiz = await Quiz.findOne({ course: courseId });
  if (!quiz) {
    const error = new Error('No quiz found for this course');
    error.statusCode = 404;
    throw error;
  }
  return quiz;
};

const submitQuiz = async (quizId, userId, userAnswers) => {
  const quiz = await Quiz.findById(quizId);
  if (!quiz) {
    const error = new Error('Quiz not found');
    error.statusCode = 404;
    throw error;
  }

  // Score the quiz
  let correctCount = 0;
  const answers = quiz.questions.map((q, index) => {
    const isCorrect = userAnswers[index] === q.correctAnswer;
    if (isCorrect) correctCount++;
    return {
      questionIndex: index,
      selectedAnswer: userAnswers[index],
      isCorrect,
    };
  });

  const score = Math.round((correctCount / quiz.questions.length) * 100);
  const passed = score >= quiz.passingScore;

  const result = await Result.create({
    user: userId,
    quiz: quizId,
    course: quiz.course,
    score,
    passed,
    answers,
  });

  // Gamification: XP for quiz completion
  const xpEarned = passed ? 50 : 10;
  const update = { $inc: { xp: xpEarned } };

  // Badge for perfect score
  if (score === 100) {
    update.$push = {
      badges: {
        name: 'Perfect Score',
        description: `Achieved 100% on ${quiz.title}`,
        icon: '🎯',
      },
    };
  }

  await User.findByIdAndUpdate(userId, update);

  return { result, score, passed, correctCount, totalQuestions: quiz.questions.length };
};

const getResultsByUser = async (userId) => {
  const results = await Result.find({ user: userId })
    .populate('quiz', 'title')
    .populate('course', 'title')
    .sort({ completedAt: -1 });
  return results;
};

module.exports = { createQuiz, getQuizByCourse, submitQuiz, getResultsByUser };
