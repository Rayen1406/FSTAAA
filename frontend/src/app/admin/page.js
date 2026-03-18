'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import ProtectedRoute from '../../components/ProtectedRoute';
import { adminAPI, courseAPI, quizAPI, lessonAPI } from '../../services/api';

function AdminSidebar({ active, setActive }) {
  const items = [
    { key: 'dashboard', label: 'Dashboard', icon: '📊' },
    { key: 'users', label: 'Users', icon: '👥' },
    { key: 'courses', label: 'Courses', icon: '📚' },
    { key: 'quizzes', label: 'Quizzes', icon: '📝' },
  ];

  return (
    <div className="admin-sidebar">
      <div className="admin-sidebar-title">Admin Panel</div>
      {items.map((item) => (
        <div
          key={item.key}
          className={`admin-nav-item ${active === item.key ? 'active' : ''}`}
          onClick={() => setActive(item.key)}
        >
          <span>{item.icon}</span>
          {item.label}
        </div>
      ))}
    </div>
  );
}

function DashboardTab() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats().then(setStats).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;
  if (!stats) return null;

  return (
    <>
      <h2 className="page-title" style={{ marginBottom: 24 }}>Admin Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>👥</div>
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(249, 115, 22, 0.1)' }}>📚</div>
          <div className="stat-value">{stats.totalCourses}</div>
          <div className="stat-label">Courses</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)' }}>📋</div>
          <div className="stat-value">{stats.totalEnrollments}</div>
          <div className="stat-label">Enrollments</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(168, 85, 247, 0.1)' }}>🏆</div>
          <div className="stat-value">{stats.totalCertificates}</div>
          <div className="stat-label">Certificates</div>
        </div>
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <h3 style={{ marginBottom: 8 }}>Completion Rate</h3>
        <div className="progress-bar" style={{ height: 12 }}>
          <div className="progress-bar-fill" style={{ width: `${stats.completionRate}%` }}></div>
        </div>
        <p style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{stats.completionRate}% of enrolled students completed their courses</p>
      </div>

      {stats.recentEnrollments?.length > 0 && (
        <>
          <h3 className="section-title" style={{ marginBottom: 16 }}>Recent Enrollments</h3>
          <table className="data-table">
            <thead><tr><th>Student</th><th>Course</th><th>Date</th></tr></thead>
            <tbody>
              {stats.recentEnrollments.map((e) => (
                <tr key={e._id}>
                  <td>{e.user?.name}</td>
                  <td>{e.course?.title}</td>
                  <td>{new Date(e.enrolledAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getUsers().then(setUsers).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (id, role) => {
    try {
      await adminAPI.updateUserRole(id, role);
      setUsers(users.map((u) => (u._id === id ? { ...u, role } : u)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers(users.filter((u) => u._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <>
      <h2 className="page-title" style={{ marginBottom: 24 }}>Manage Users</h2>
      <table className="data-table">
        <thead>
          <tr><th>Name</th><th>Email</th><th>Role</th><th>XP</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td style={{ fontWeight: 600 }}>{u.name}</td>
              <td>{u.email}</td>
              <td>
                <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-student'}`}>
                  {u.role}
                </span>
              </td>
              <td>{u.xp || 0}</td>
              <td>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleRoleChange(u._id, u.role === 'admin' ? 'student' : 'admin')}
                  >
                    Toggle
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function CoursesTab() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showLessonForm, setShowLessonForm] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: 'general', level: 'beginner', isPublished: true });
  const [lessonForm, setLessonForm] = useState({ title: '', type: 'document', content: '', description: '' });

  const fetchCourses = async () => {
    try {
      const data = await courseAPI.getAll('');
      setCourses(data.courses || []);
    } catch {
      // Also try admin endpoint
      try {
        const data = await courseAPI.getAll('');
        setCourses(data.courses || []);
      } catch {}
    }
    setLoading(false);
  };

  useEffect(() => { fetchCourses(); }, []);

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

  const handleAddLesson = async (e) => {
    e.preventDefault();
    try {
      await lessonAPI.create({ ...lessonForm, course: showLessonForm });
      setShowLessonForm(null);
      setLessonForm({ title: '', type: 'document', content: '', description: '' });
      fetchCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this course and all its lessons?')) return;
    try {
      await courseAPI.delete(id);
      fetchCourses();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <h2 className="page-title">Manage Courses</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Create Course'}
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

      <table className="data-table">
        <thead>
          <tr><th>Title</th><th>Category</th><th>Level</th><th>Lessons</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {courses.map((c) => (
            <tr key={c._id}>
              <td style={{ fontWeight: 600 }}>{c.title}</td>
              <td>{c.category}</td>
              <td>
                <span className={`course-card-level level-${c.level}`}>{c.level}</span>
              </td>
              <td>{c.totalLessons || 0}</td>
              <td>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => setShowLessonForm(showLessonForm === c._id ? null : c._id)}>
                    + Lesson
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showLessonForm && (
        <div className="modal-overlay" onClick={() => setShowLessonForm(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Lesson</h3>
              <button className="modal-close" onClick={() => setShowLessonForm(null)}>×</button>
            </div>
            <form onSubmit={handleAddLesson}>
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
              <div className="form-group">
                <label>Content (URL for video, or text for document)</label>
                <textarea className="form-textarea" value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Description (optional)</label>
                <textarea className="form-textarea" value={lessonForm.description} onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })} style={{ minHeight: 60 }} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Add Lesson</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function QuizzesTab() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', course: '', passingScore: 70, questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }] });

  const addQuestion = () => {
    setForm({ ...form, questions: [...form.questions, { question: '', options: ['', '', '', ''], correctAnswer: 0 }] });
  };

  const updateQuestion = (idx, field, value) => {
    const q = [...form.questions];
    q[idx][field] = value;
    setForm({ ...form, questions: q });
  };

  const updateOption = (qIdx, oIdx, value) => {
    const q = [...form.questions];
    q[qIdx].options[oIdx] = value;
    setForm({ ...form, questions: q });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await quizAPI.create(form);
      alert('Quiz created successfully!');
      setShowForm(false);
      setForm({ title: '', course: '', passingScore: 70, questions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }] });
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <h2 className="page-title">Manage Quizzes</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Create Quiz'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label>Quiz Title</label>
              <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Course ID</label>
              <input className="form-input" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} required placeholder="Paste course ID" />
            </div>
          </div>
          <div className="form-group">
            <label>Passing Score (%)</label>
            <input type="number" className="form-input" value={form.passingScore} onChange={(e) => setForm({ ...form, passingScore: parseInt(e.target.value) })} min={0} max={100} style={{ width: 120 }} />
          </div>

          <h3 style={{ marginTop: 20, marginBottom: 16 }}>Questions</h3>
          {form.questions.map((q, qIdx) => (
            <div key={qIdx} className="card" style={{ marginBottom: 16, padding: 20, background: 'var(--bg-secondary)' }}>
              <div className="question-number">Question {qIdx + 1}</div>
              <div className="form-group">
                <label>Question</label>
                <input className="form-input" value={q.question} onChange={(e) => updateQuestion(qIdx, 'question', e.target.value)} required />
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
            <button type="button" className="btn btn-secondary" onClick={addQuestion}>+ Add Question</button>
            <button type="submit" className="btn btn-primary">Create Quiz</button>
          </div>
        </form>
      )}

      {!showForm && (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <h3>Create quizzes for your courses</h3>
          <p>Click &quot;Create Quiz&quot; to add a new quiz with MCQ questions.</p>
        </div>
      )}
    </>
  );
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <ProtectedRoute adminOnly>
      <Navbar />
      <div className="page-container">
        <div className="admin-layout">
          <AdminSidebar active={activeTab} setActive={setActiveTab} />
          <div className="admin-content">
            {activeTab === 'dashboard' && <DashboardTab />}
            {activeTab === 'users' && <UsersTab />}
            {activeTab === 'courses' && <CoursesTab />}
            {activeTab === 'quizzes' && <QuizzesTab />}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
