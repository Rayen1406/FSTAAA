const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  options: [{
    type: String,
    required: true,
  }],
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
  },
});

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Quiz title is required'],
    trim: true,
    maxlength: 150,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  questions: {
    type: [questionSchema],
    validate: {
      validator: function (v) { return v.length >= 1; },
      message: 'Quiz must have at least one question',
    },
  },
  passingScore: {
    type: Number,
    default: 70,
    min: 0,
    max: 100,
  },
  timeLimit: {
    type: Number,
    default: 30,
  },
}, { timestamps: true });

quizSchema.index({ course: 1 });

module.exports = mongoose.model('Quiz', quizSchema);
