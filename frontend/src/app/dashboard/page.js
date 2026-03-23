'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { enrollmentAPI, quizAPI, certificateAPI } from '../../services/api';
import Link from 'next/link';

function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enrollData, resultsData] = await Promise.all([
          enrollmentAPI.getMy(),
          quizAPI.getResults(),
        ]);
        setEnrollments(enrollData);
        setResults(resultsData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const completedCourses = enrollments.filter((e) => e.isCompleted).length;
  const averageProgress = enrollments.length > 0
    ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
    : 0;

  return (
    <>
      <div className="page-header animate-in">
        <h1 className="page-title">Student Dashboard</h1>
        <p className="page-subtitle">Track your aerospace learning progress</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card animate-in">
          <div className="stat-icon" style={{ background: 'rgba(249, 115, 22, 0.1)', color: 'var(--accent-orange)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </div>
          <div className="stat-value">{enrollments.length}</div>
          <div className="stat-label">Enrolled Courses</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: 'var(--accent-green)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <div className="stat-value">{completedCourses}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-blue)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>
          </div>
          <div className="stat-value">{averageProgress}%</div>
          <div className="stat-label">Avg Progress</div>
        </div>
        <div className="stat-card animate-in">
          <div className="stat-icon" style={{ background: 'rgba(168, 85, 247, 0.1)', color: 'var(--accent-purple)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
          </div>
          <div className="stat-value">{user?.stats?.certificates || 0}</div>
          <div className="stat-label">Certificates</div>
        </div>
      </div>

      <div className="section-header">
        <h3 className="section-title">My Courses</h3>
        <Link href="/courses" className="btn btn-secondary btn-sm">Browse More</Link>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner"></div></div>
      ) : enrollments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
          </div>
          <h3>No courses yet</h3>
          <p style={{ marginBottom: 16 }}>Start your aerospace journey by enrolling in a course.</p>
          <Link href="/courses" className="btn btn-primary">Browse Courses</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {enrollments.map((enrollment) => (
            <Link href={`/courses/${enrollment.course._id}`} key={enrollment._id} className="enrollment-card">
              <div className="enrollment-info">
                <h3>{enrollment.course.title}</h3>
                <p>{enrollment.course.category} | {enrollment.course.level}</p>
                <div className="enrollment-progress-label">
                  <span>Progress</span>
                  <span style={{ fontWeight: 600, color: enrollment.progress >= 100 ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                    {enrollment.progress}%
                  </span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${enrollment.progress}%` }}></div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {results.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <div className="section-header">
            <h3 className="section-title">Recent Quiz Results</h3>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Quiz</th><th>Course</th><th>Score</th><th>Status</th></tr>
            </thead>
            <tbody>
              {results.slice(0, 5).map((r) => (
                <tr key={r._id}>
                  <td>{r.quiz?.title}</td>
                  <td>{r.course?.title}</td>
                  <td style={{ fontWeight: 600 }}>{r.score}%</td>
                  <td>
                    <span className={`badge ${r.passed ? 'badge-admin' : 'badge-student'}`}>
                      {r.passed ? 'PASSED' : 'FAILED'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <StudentDashboard />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
