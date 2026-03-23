'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import { teacherAPI, courseAPI, lessonAPI, quizAPI } from '../../services/api';

function MyCourses({ onSelectCourse }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', category: 'general', level: 'beginner', isPublished: true });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const data = await teacherAPI.getMyCourses();
      setCourses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await courseAPI.create(form);
      setShowForm(false);
      setForm({ title: '', description: '', category: 'general', level: 'beginner', isPublished: true });
      fetchCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <h2 className="page-title">My Courses</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Create Course'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card" style={{ marginBottom: 24, padding: 24 }}>
          <div className="form-group">
            <label>Title</label>
            <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label>Category</label>
              <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="aerodynamics">Aerodynamics</option>
                <option value="navigation">Navigation</option>
                <option value="meteorology">Meteorology</option>
                <option value="regulations">Regulations</option>
                <option value="flight-mechanics">Flight Mechanics</option>
                <option value="safety">Safety</option>
                <option value="general">General</option>
              </select>
            </div>
            <div className="form-group">
              <label>Level</label>
              <select className="form-select" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Create Course</button>
        </form>
      )}

      {courses.length === 0 ? (
        <div className="empty-state">
          <h3>No courses yet</h3>
          <p>Create your first course to start teaching.</p>
        </div>
      ) : (
        <div className="course-grid">
          {courses.map((course) => (
            <div key={course._id} className="course-card" onClick={() => onSelectCourse(course)}>
              <div className="course-card-thumb">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                </svg>
              </div>
              <div className="course-card-body">
                <span className="course-card-category">{course.category}</span>
                <h3 className="course-card-title">{course.title}</h3>
                <div className="course-card-meta">
                  <span>{course.totalLessons || 0} lessons</span>
                  <span className={`course-card-level level-${course.level}`}>{course.level}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function CourseDetail({ course, onBack }) {
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [lessonForm, setLessonForm] = useState({ title: '', type: 'document', content: '', description: '' });
  const [file, setFile] = useState(null);
  const [students, setStudents] = useState(null);
  const [quizResults, setQuizResults] = useState(null);
  const [activeTab, setActiveTab] = useState('lessons');
  const [quizForm, setQuizForm] = useState({ title: '', passingScore: 70, questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }] });
  const [lessons, setLessons] = useState(null);

  const fetchLessons = async () => {
    try {
      const data = await courseAPI.getById(course._id);
      setLessons(data.lessons || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStudents = async () => {
    try {
      const data = await teacherAPI.getCourseStudents(course._id);
      setStudents(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchQuizResults = async () => {
    try {
      const data = await teacherAPI.getCourseQuizResults(course._id);
      setQuizResults(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'lessons') fetchLessons();
    if (activeTab === 'students') fetchStudents();
    if (activeTab === 'quizResults') fetchQuizResults();
  }, [activeTab]);

  const handleAddLesson = async (e) => {
    e.preventDefault();
    try {
      const data = { ...lessonForm, course: course._id };
      if (file) data.file = file;
      await lessonAPI.create(data);
      setShowLessonForm(false);
      setLessonForm({ title: '', type: 'document', content: '', description: '' });
      setFile(null);
      alert('Lesson added successfully');
      fetchLessons();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteLesson = async (id) => {
    if (!confirm('Are you sure you want to delete this lesson?')) return;
    try {
      await lessonAPI.delete(id);
      fetchLessons();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      await quizAPI.create({ ...quizForm, course: course._id });
      setShowQuizForm(false);
      alert('Quiz created successfully');
    } catch (err) {
      alert(err.message);
    }
  };

  const addQuestion = () => {
    setQuizForm({ ...quizForm, questions: [...quizForm.questions, { question: '', options: ['', '', '', ''], correctAnswer: 0 }] });
  };

  const updateQuestion = (idx, field, value) => {
    const q = [...quizForm.questions];
    q[idx][field] = value;
    setQuizForm({ ...quizForm, questions: q });
  };

  const updateOption = (qIdx, oIdx, value) => {
    const q = [...quizForm.questions];
    q[qIdx].options[oIdx] = value;
    setQuizForm({ ...quizForm, questions: q });
  };

  return (
    <>
      <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: 16 }}>
        &larr; Back to Courses
      </button>

      <div className="page-header">
        <h1 className="page-title">{course.title}</h1>
        <p className="page-subtitle">{course.category} | {course.level}</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['lessons', 'students', 'quizResults'].map((tab) => (
          <button key={tab} className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setActiveTab(tab)}>
            {tab === 'lessons' ? 'Lessons' : tab === 'students' ? 'Students' : 'Quiz Results'}
          </button>
        ))}
      </div>

      {activeTab === 'lessons' && (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <button className="btn btn-primary btn-sm" onClick={() => { setShowLessonForm(!showLessonForm); setShowQuizForm(false); }}>
              {showLessonForm ? 'Cancel' : '+ Add Lesson'}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => { setShowQuizForm(!showQuizForm); setShowLessonForm(false); }}>
              {showQuizForm ? 'Cancel' : '+ Create Quiz'}
            </button>
          </div>

          {showLessonForm && (
            <form onSubmit={handleAddLesson} className="card" style={{ padding: 24, marginBottom: 16 }}>
              <div className="form-group">
                <label>Title</label>
                <input className="form-input" value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select className="form-select" value={lessonForm.type} onChange={(e) => setLessonForm({ ...lessonForm, type: e.target.value })}>
                  <option value="video">Video</option>
                  <option value="document">Document</option>
                </select>
              </div>
              {lessonForm.type === 'video' ? (
                <div className="form-group">
                  <label>Video URL</label>
                  <input className="form-input" value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} placeholder="YouTube or direct video URL" required />
                </div>
              ) : (
                <div className="form-group">
                  <label>Upload Document (PDF, DOC, etc.)</label>
                  <input type="file" className="form-input" onChange={(e) => setFile(e.target.files[0])} accept=".pdf,.doc,.docx,.ppt,.pptx,.txt" />
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Or enter text content below:</p>
                  <textarea className="form-textarea" value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} style={{ marginTop: 8 }} />
                </div>
              )}
              <div className="form-group">
                <label>Description (optional)</label>
                <textarea className="form-textarea" value={lessonForm.description} onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })} style={{ minHeight: 60 }} />
              </div>
              <button type="submit" className="btn btn-primary">Add Lesson</button>
            </form>
          )}

          {showQuizForm && (
            <form onSubmit={handleCreateQuiz} className="card" style={{ padding: 24, marginBottom: 16 }}>
              <h3 style={{ marginBottom: 16 }}>Create Quiz for This Course</h3>
              <div className="form-group">
                <label>Quiz Title</label>
                <input className="form-input" value={quizForm.title} onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Passing Score (%)</label>
                <input type="number" className="form-input" value={quizForm.passingScore} onChange={(e) => setQuizForm({ ...quizForm, passingScore: parseInt(e.target.value) })} min={0} max={100} style={{ width: 120 }} />
              </div>
              <h4 style={{ marginTop: 16, marginBottom: 12 }}>Questions</h4>
              {quizForm.questions.map((q, qIdx) => (
                <div key={qIdx} className="card" style={{ marginBottom: 16, padding: 20, background: 'var(--bg-secondary)' }}>
                  <div className="question-number">Question {qIdx + 1}</div>
                  <div className="form-group">
                    <input className="form-input" value={q.question} onChange={(e) => updateQuestion(qIdx, 'question', e.target.value)} placeholder="Enter question" required />
                  </div>
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="form-group" style={{ marginBottom: 8 }}>
                      <label style={{ fontSize: '0.75rem' }}>Option {String.fromCharCode(65 + oIdx)}</label>
                      <input className="form-input" value={opt} onChange={(e) => updateOption(qIdx, oIdx, e.target.value)} required />
                    </div>
                  ))}
                  <div className="form-group">
                    <label>Correct Answer</label>
                    <select className="form-select" value={q.correctAnswer} onChange={(e) => updateQuestion(qIdx, 'correctAnswer', parseInt(e.target.value))}>
                      {q.options.map((_, i) => (
                        <option key={i} value={i}>Option {String.fromCharCode(65 + i)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addQuestion}>+ Add Question</button>
                <button type="submit" className="btn btn-primary btn-sm">Create Quiz</button>
              </div>
            </form>
          )}

          <div style={{ marginTop: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Course Lessons</h3>
            {lessons ? (
              lessons.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {lessons.map((lesson, idx) => (
                    <div key={lesson._id} className="card" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="badge badge-admin">{idx + 1}</div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1rem' }}>{lesson.title}</h4>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>Type: {lesson.type}</span>
                        </div>
                      </div>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteLesson(lesson._id)}>
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>No lessons added yet. Click "+ Add Lesson" to start.</p>
                </div>
              )
            ) : (
              <div className="loading-spinner"><div className="spinner"></div></div>
            )}
          </div>
        </>
      )}

      {activeTab === 'students' && (
        students ? (
          students.students.length > 0 ? (
            <table className="data-table">
              <thead><tr><th>Student</th><th>Email</th><th>Progress</th><th>Status</th><th>Enrolled</th></tr></thead>
              <tbody>
                {students.students.map((s, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td>{s.email}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 80 }}>
                          <div className="progress-bar-fill" style={{ width: `${s.progress}%` }}></div>
                        </div>
                        <span style={{ fontSize: '0.8rem' }}>{s.progress}%</span>
                      </div>
                    </td>
                    <td><span className={`badge ${s.isCompleted ? 'badge-admin' : 'badge-student'}`}>{s.isCompleted ? 'COMPLETED' : 'IN PROGRESS'}</span></td>
                    <td>{new Date(s.enrolledAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="empty-state"><h3>No students enrolled yet</h3></div>
        ) : <div className="loading-spinner"><div className="spinner"></div></div>
      )}

      {activeTab === 'quizResults' && (
        quizResults ? (
          quizResults.quiz ? (
            <>
              <div className="stats-grid" style={{ marginBottom: 24 }}>
                <div className="stat-card"><div className="stat-value">{quizResults.stats.totalAttempts}</div><div className="stat-label">Total Attempts</div></div>
                <div className="stat-card"><div className="stat-value">{quizResults.stats.passedAttempts}</div><div className="stat-label">Passed</div></div>
                <div className="stat-card"><div className="stat-value">{quizResults.stats.averageScore}%</div><div className="stat-label">Average Score</div></div>
              </div>
              {quizResults.results.length > 0 && (
                <table className="data-table">
                  <thead><tr><th>Student</th><th>Score</th><th>Status</th><th>Date</th></tr></thead>
                  <tbody>
                    {quizResults.results.map((r, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{r.studentName}</td>
                        <td>{r.score}%</td>
                        <td><span className={`badge ${r.passed ? 'badge-admin' : 'badge-student'}`}>{r.passed ? 'PASSED' : 'FAILED'}</span></td>
                        <td>{new Date(r.completedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          ) : <div className="empty-state"><h3>No quiz created for this course</h3><p>Create a quiz from the Lessons tab.</p></div>
        ) : <div className="loading-spinner"><div className="spinner"></div></div>
      )}
    </>
  );
}

export default function TeacherPage() {
  const [selectedCourse, setSelectedCourse] = useState(null);

  return (
    <ProtectedRoute allowedRoles={['teacher', 'admin']}>
      <DashboardLayout>
        {selectedCourse ? (
          <CourseDetail course={selectedCourse} onBack={() => setSelectedCourse(null)} />
        ) : (
          <MyCourses onSelectCourse={setSelectedCourse} />
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}
