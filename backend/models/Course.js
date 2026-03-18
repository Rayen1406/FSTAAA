const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: 120,
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    maxlength: 2000,
  },
  category: {
    type: String,
    required: true,
    enum: ['aerodynamics', 'navigation', 'meteorology', 'regulations', 'flight-mechanics', 'safety', 'general'],
    default: 'general',
  },
  thumbnail: {
    type: String,
    default: '',
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  },
  duration: {
    type: String,
    default: '0h',
  },
  totalLessons: {
    type: Number,
    default: 0,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

courseSchema.index({ title: 'text', description: 'text', category: 1 });

module.exports = mongoose.model('Course', courseSchema);
