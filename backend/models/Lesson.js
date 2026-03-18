const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Lesson title is required'],
    trim: true,
    maxlength: 150,
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  type: {
    type: String,
    enum: ['video', 'document'],
    required: true,
  },
  content: {
    type: String,
    required: [true, 'Content URL or text is required'],
  },
  description: {
    type: String,
    default: '',
    maxlength: 500,
  },
  order: {
    type: Number,
    required: true,
  },
  duration: {
    type: String,
    default: '',
  },
}, { timestamps: true });

lessonSchema.index({ course: 1, order: 1 });

module.exports = mongoose.model('Lesson', lessonSchema);
