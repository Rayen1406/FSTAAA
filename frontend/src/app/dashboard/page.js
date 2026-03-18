'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import ProtectedRoute from '../../components/ProtectedRoute';
import { useAuth } from '../../context/AuthContext';
import { enrollmentAPI, quizAPI } from '../../services/api';
import Link from 'next/link';

export default function DashboardPage() {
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
    <ProtectedRoute>
      <Navbar />
      <div className="page-container">
        <div className="page-content">
          <div className="dashboard-welcome animate-in">
            <h2>Welcome back, {user?.name} 👋</h2>
            <p>Continue your aerospace learning journey. You have {enrollments.length} active course{enrollments.length !== 1 ? 's' : ''}.</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card animate-in">
              <div className="stat-icon" style={{ background: 'rgba(249, 115, 22, 0.1)' }}>📚</div>
              <div className="stat-value">{enrollments.length}</div>
              <div className="stat-label">Enrolled Courses</div>
            </div>
            <div className="stat-card animate-in">
              <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)' }}>✅</div>
              <div className="stat-value">{completedCourses}</div>
              <div className="stat-label">Completed</div>
            </div>
            <div className="stat-card animate-in">
              <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)' }}>📊</div>
              <div className="stat-value">{averageProgress}%</div>
              <div className="stat-label">Avg Progress</div>
            </div>
            <div className="stat-card animate-in">
              <div className="stat-icon" style={{ background: 'rgba(168, 85, 247, 0.1)' }}>⚡</div>
              <div className="stat-value">{user?.xp || 0}</div>
              <div className="stat-label">Total XP</div>
            </div>
          </div>

          {user?.badges?.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <div className="section-header">
                <h3 className="section-title">🎖️ Badges</h3>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {user.badges.map((badge, i) => (
                  <div key={i} className="card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.3rem' }}>{badge.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{badge.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{badge.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="section-header">
            <h3 className="section-title">My Courses</h3>
            <Link href="/courses" className="btn btn-secondary btn-sm">Browse More</Link>
          </div>

          {loading ? (
            <div className="loading-spinner"><div className="spinner"></div></div>
          ) : enrollments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🛩️</div>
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
                    <p>{enrollment.course.category} • {enrollment.course.level}</p>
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
                  <tr>
                    <th>Quiz</th>
                    <th>Course</th>
                    <th>Score</th>
                    <th>Status</th>
                  </tr>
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
        </div>
      </div>
    </ProtectedRoute>
  );
}
