const Course = require('../models/Course');
const Lesson = require('../models/Lesson');

const createCourse = async (courseData, instructorId) => {
  const course = await Course.create({ ...courseData, instructor: instructorId });
  return course;
};

const getAllCourses = async (query = {}) => {
  const { search, category, level, page = 1, limit = 12 } = query;
  const filter = { isPublished: true };

  if (search) {
    filter.$text = { $search: search };
  }
  if (category && category !== 'all') {
    filter.category = category;
  }
  if (level && level !== 'all') {
    filter.level = level;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const courses = await Course.find(filter)
    .populate('instructor', 'name')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  const total = await Course.countDocuments(filter);

  return { courses, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) };
};

const getCourseById = async (courseId) => {
  const course = await Course.findById(courseId).populate('instructor', 'name email');
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }
  const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 });
  return { course, lessons };
};

const updateCourse = async (courseId, updates) => {
  const course = await Course.findByIdAndUpdate(courseId, updates, {
    new: true,
    runValidators: true,
  });
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }
  return course;
};

const deleteCourse = async (courseId) => {
  const course = await Course.findByIdAndDelete(courseId);
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }
  await Lesson.deleteMany({ course: courseId });
  return course;
};

const getAllCoursesAdmin = async () => {
  const courses = await Course.find().populate('instructor', 'name').sort({ createdAt: -1 });
  return courses;
};

module.exports = { createCourse, getAllCourses, getCourseById, updateCourse, deleteCourse, getAllCoursesAdmin };
