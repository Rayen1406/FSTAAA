'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import { adminAPI } from '../../services/api';

function AdminSidebar({ active, setActive }) {
  const items = [
    { key: 'dashboard', label: 'Overview' },
    { key: 'users', label: 'Users' },
  ];

  return (
    <div className="admin-tabs">
      {items.map((item) => (
        <button
          key={item.key}
          className={`btn ${active === item.key ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => setActive(item.key)}
        >
          {item.label}
        </button>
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
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-label">Total Users</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
            {stats.studentCount} students / {stats.teacherCount} teachers / {stats.adminCount} admins
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(249, 115, 22, 0.1)', color: '#f97316' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </div>
          <div className="stat-value">{stats.totalCourses}</div>
          <div className="stat-label">Courses</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div className="stat-value">{stats.totalEnrollments}</div>
          <div className="stat-label">Enrollments</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
          </div>
          <div className="stat-value">{stats.totalCertificates}</div>
          <div className="stat-label">Certificates</div>
        </div>
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <h3 style={{ marginBottom: 8 }}>Course Completion Rate</h3>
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
  const [showTeacherForm, setShowTeacherForm] = useState(false);
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', password: '' });

  const fetchUsers = () => {
    adminAPI.getUsers().then(setUsers).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (id, currentRole) => {
    const roles = ['student', 'teacher', 'admin'];
    const nextIndex = (roles.indexOf(currentRole) + 1) % roles.length;
    const newRole = roles[nextIndex];
    try {
      await adminAPI.updateUserRole(id, newRole);
      setUsers(users.map((u) => (u._id === id ? { ...u, role: newRole } : u)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleApprove = async (id) => {
    try {
      const res = await adminAPI.approveUser(id);
      setUsers(users.map((u) => (u._id === id ? { ...u, isApproved: true } : u)));
      alert(res.message);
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

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createTeacher(teacherForm);
      alert('Teacher created successfully!');
      setShowTeacherForm(false);
      setTeacherForm({ name: '', email: '', password: '' });
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <h2 className="page-title">Manage Users</h2>
        <button className="btn btn-primary" onClick={() => setShowTeacherForm(!showTeacherForm)}>
          {showTeacherForm ? 'Cancel' : '+ Create Teacher'}
        </button>
      </div>

      {showTeacherForm && (
        <form onSubmit={handleCreateTeacher} className="card" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Create New Teacher</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)', gap: 16 }}>
            <div className="form-group">
              <label>Name</label>
              <input className="form-input" value={teacherForm.name} onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" className="form-input" value={teacherForm.email} onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" className="form-input" value={teacherForm.password} onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })} required minLength={6} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Create Account</button>
        </form>
      )}

      <table className="data-table">
        <thead>
          <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td style={{ fontWeight: 600 }}>{u.name}</td>
              <td>{u.email}</td>
              <td>
                <span className={`badge badge-${u.role}`}>
                  {u.role.toUpperCase()}
                </span>
              </td>
              <td>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span className={`badge ${u.isVerified ? 'badge-admin' : 'badge-student'}`} style={{ width: 'max-content' }}>
                    Email: {u.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                  </span>
                  <span className={`badge ${u.isApproved ? 'badge-admin' : 'badge-teacher'}`} style={{ width: 'max-content' }}>
                    Apprv: {u.isApproved ? 'YES' : 'PENDING'}
                  </span>
                </div>
              </td>
              <td>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {!u.isApproved && u.role === 'student' && (
                    <button className="btn btn-primary btn-sm" onClick={() => handleApprove(u._id)}>
                      Approve
                    </button>
                  )}
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleRoleChange(u._id, u.role)}
                  >
                    Cycle Role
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

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout>
        <div className="page-header animate-in">
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-subtitle">System management and analytics</p>
        </div>
        <AdminSidebar active={activeTab} setActive={setActiveTab} />
        <div style={{ marginTop: 24 }}>
          {activeTab === 'dashboard' && <DashboardTab />}
          {activeTab === 'users' && <UsersTab />}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
