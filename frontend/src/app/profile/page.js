'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '' });
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', bio: user.bio || '' });
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await authAPI.updateProfile(form);
      await refreshProfile();
      setSuccess('Profile updated successfully');
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await authAPI.changePassword({ oldPassword: pwForm.oldPassword, newPassword: pwForm.newPassword });
      setSuccess('Password changed successfully');
      setChangingPassword(false);
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="page-header animate-in">
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your account information</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
          <div className="card animate-in" style={{ padding: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
              <div className="profile-avatar-lg">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 4 }}>{user?.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 6 }}>{user?.email}</p>
                <span className={`badge badge-${user?.role}`}>{user?.role?.toUpperCase()}</span>
              </div>
            </div>

            {user?.bio && (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 16 }}>{user.bio}</p>
            )}

            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
            </div>
          </div>

          <div className="card animate-in" style={{ padding: 32 }}>
            <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Statistics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="profile-stat-row">
                <span style={{ color: 'var(--text-secondary)' }}>Courses Enrolled</span>
                <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{user?.stats?.enrolledCourses || 0}</span>
              </div>
              <div className="profile-stat-row">
                <span style={{ color: 'var(--text-secondary)' }}>Courses Completed</span>
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-green)' }}>{user?.stats?.completedCourses || 0}</span>
              </div>
              <div className="profile-stat-row">
                <span style={{ color: 'var(--text-secondary)' }}>Certificates Earned</span>
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-orange)' }}>{user?.stats?.certificates || 0}</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          <button className={`btn ${editing ? 'btn-danger' : 'btn-secondary'}`} onClick={() => { setEditing(!editing); setChangingPassword(false); setError(''); setSuccess(''); }}>
            {editing ? 'Cancel Edit' : 'Edit Profile'}
          </button>
          <button className={`btn ${changingPassword ? 'btn-danger' : 'btn-secondary'}`} onClick={() => { setChangingPassword(!changingPassword); setEditing(false); setError(''); setSuccess(''); }}>
            {changingPassword ? 'Cancel' : 'Change Password'}
          </button>
        </div>

        {editing && (
          <form onSubmit={handleSaveProfile} className="card animate-in" style={{ padding: 24, maxWidth: 500 }}>
            <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Edit Profile</h3>
            <div className="form-group">
              <label>Full Name</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea className="form-textarea" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell us about yourself..." style={{ minHeight: 80 }} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}

        {changingPassword && (
          <form onSubmit={handleChangePassword} className="card animate-in" style={{ padding: 24, maxWidth: 500 }}>
            <h3 style={{ marginBottom: 20, fontWeight: 700 }}>Change Password</h3>
            <div className="form-group">
              <label>Current Password</label>
              <input type="password" className="form-input" value={pwForm.oldPassword} onChange={(e) => setPwForm({ ...pwForm, oldPassword: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" className="form-input" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" className="form-input" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}
