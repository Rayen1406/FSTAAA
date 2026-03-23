const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

const getAuthHeader = () => {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('aeropath_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const request = async (endpoint, options = {}) => {
  const { method = 'GET', body, isFormData = false } = options;

  const headers = {
    ...getAuthHeader(),
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
  };

  const config = { method, headers };
  if (body) config.body = isFormData ? body : JSON.stringify(body);

  const res = await fetch(`${API_URL}${endpoint}`, config);
  const data = await res.json();

  if (!res.ok) {
    const error = new Error(data.message || 'Something went wrong');
    error.code = data.code;
    throw error;
  }

  return data;
};

// Auth
export const authAPI = {
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  verifyOtp: (data) => request('/auth/verify-otp', { method: 'POST', body: data }),
  resendOtp: (data) => request('/auth/resend-otp', { method: 'POST', body: data }),
  login: (data) => request('/auth/login', { method: 'POST', body: data }),
  getProfile: () => request('/auth/profile'),
  updateProfile: (data) => request('/auth/profile', { method: 'PUT', body: data }),
  changePassword: (data) => request('/auth/change-password', { method: 'PUT', body: data }),
};

// Courses
export const courseAPI = {
  getAll: (params = '') => request(`/courses?${params}`),
  getById: (id) => request(`/courses/${id}`),
  create: (data) => request('/courses', { method: 'POST', body: data }),
  update: (id, data) => request(`/courses/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/courses/${id}`, { method: 'DELETE' }),
};

// Lessons
export const lessonAPI = {
  create: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    return request('/lessons', { method: 'POST', body: formData, isFormData: true });
  },
  update: (id, data) => request(`/lessons/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/lessons/${id}`, { method: 'DELETE' }),
  complete: (id) => request(`/lessons/${id}/complete`, { method: 'PUT' }),
};

// Enrollments
export const enrollmentAPI = {
  enroll: (courseId) => request('/enrollments', { method: 'POST', body: { courseId } }),
  getMy: () => request('/enrollments/my'),
  getProgress: (courseId) => request(`/enrollments/${courseId}/progress`),
};

// Quizzes
export const quizAPI = {
  create: (data) => request('/quizzes', { method: 'POST', body: data }),
  getByCourse: (courseId) => request(`/quizzes/course/${courseId}`),
  submit: (id, answers) => request(`/quizzes/${id}/submit`, { method: 'POST', body: { answers } }),
  getResults: () => request('/quizzes/results'),
};

// Certificates
export const certificateAPI = {
  generate: (courseId) => request('/certificates/generate', { method: 'POST', body: { courseId } }),
  verify: (certId) => request(`/certificates/verify/${certId}`),
  getMy: () => request('/certificates/my'),
  downloadUrl: (certId) => `${API_URL}/certificates/download/${certId}`,
};

// Admin
export const adminAPI = {
  getStats: () => request('/admin/stats'),
  getUsers: () => request('/admin/users'),
  updateUserRole: (id, role) => request(`/admin/users/${id}`, { method: 'PUT', body: { role } }),
  deleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  approveUser: (id) => request(`/admin/users/${id}/approve`, { method: 'PUT' }),
  createTeacher: (data) => request('/admin/teachers', { method: 'POST', body: data }),
};

// Teacher
export const teacherAPI = {
  getMyCourses: () => request('/teacher/courses'),
  getCourseStudents: (id) => request(`/teacher/courses/${id}/students`),
  getCourseQuizResults: (id) => request(`/teacher/courses/${id}/quiz-results`),
};
