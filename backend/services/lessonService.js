const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const createLesson = async (lessonData, file) => {
  const course = await Course.findById(lessonData.course);
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  // If a file was uploaded, use its path as content
  if (file) {
    lessonData.content = `/uploads/${file.filename}`;
  }

  if (!lessonData.content) {
    const error = new Error('Content is required (URL or file upload)');
    error.statusCode = 400;
    throw error;
  }

  const lessonCount = await Lesson.countDocuments({ course: lessonData.course });
  const lesson = await Lesson.create({ ...lessonData, order: lessonData.order || lessonCount + 1 });

  await Course.findByIdAndUpdate(lessonData.course, {
    totalLessons: lessonCount + 1,
  });

  return lesson;
};

const updateLesson = async (lessonId, updates, file) => {
  if (file) {
    updates.content = `/uploads/${file.filename}`;
  }

  const lesson = await Lesson.findByIdAndUpdate(lessonId, updates, {
    new: true,
    runValidators: true,
  });
  if (!lesson) {
    const error = new Error('Lesson not found');
    error.statusCode = 404;
    throw error;
  }
  return lesson;
};

const deleteLesson = async (lessonId) => {
  const lesson = await Lesson.findByIdAndDelete(lessonId);
  if (!lesson) {
    const error = new Error('Lesson not found');
    error.statusCode = 404;
    throw error;
  }

  const count = await Lesson.countDocuments({ course: lesson.course });
  await Course.findByIdAndUpdate(lesson.course, { totalLessons: count });

  return lesson;
};

const completeLesson = async (lessonId, userId) => {
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) {
    const error = new Error('Lesson not found');
    error.statusCode = 404;
    throw error;
  }

  const enrollment = await Enrollment.findOne({ user: userId, course: lesson.course });
  if (!enrollment) {
    const error = new Error('You are not enrolled in this course');
    error.statusCode = 400;
    throw error;
  }

  if (!enrollment.completedLessons.includes(lessonId)) {
    enrollment.completedLessons.push(lessonId);

    const totalLessons = await Lesson.countDocuments({ course: lesson.course });
    enrollment.progress = Math.round((enrollment.completedLessons.length / totalLessons) * 100);

    if (enrollment.progress >= 100) {
      enrollment.isCompleted = true;
      enrollment.completedAt = new Date();
    }

    await enrollment.save();
  }

  return enrollment;
};

module.exports = { createLesson, updateLesson, deleteLesson, completeLesson };
