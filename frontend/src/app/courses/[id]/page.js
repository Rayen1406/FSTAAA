'use client';

import { useState, useEffect, use } from 'react';
import Navbar from '../../../components/Navbar';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { useAuth } from '../../../context/AuthContext';
import { courseAPI, enrollmentAPI, lessonAPI, quizAPI } from '../../../services/api';
import Link from 'next/link';

export default function CourseDetailPage({ params }) {
  const resolvedParams = use(params);
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [hasQuiz, setHasQuiz] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await courseAPI.getById(resolvedParams.id);
        setCourse(data.course);
        setLessons(data.lessons || []);
        if (data.lessons?.length > 0) setActiveLesson(data.lessons[0]);

        if (user) {
          try {
            const progress = await enrollmentAPI.getProgress(resolvedParams.id);
            setEnrollment(progress);
          } catch {}
        }

        try {
          await quizAPI.getByCourse(resolvedParams.id);
          setHasQuiz(true);
        } catch {}
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [resolvedParams.id, user]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const data = await enrollmentAPI.enroll(resolvedParams.id);
      setEnrollment(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setEnrolling(false);
    }
  };

  const handleCompleteLesson = async (lessonId) => {
    try {
      const data = await lessonAPI.complete(lessonId);
      setEnrollment(data.enrollment);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="loading-spinner"><div className="spinner"></div></div>
        </div>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="page-content">
            <div className="empty-state"><h3>Course not found</h3></div>
          </div>
        </div>
      </>
    );
  }

  const completedLessonIds = enrollment?.completedLessons?.map(l => l._id || l) || [];

  return (
    <>
      <Navbar />
      <div className="page-container">
        {enrollment ? (
          <div className="lesson-viewer">
            <div className="lesson-sidebar">
              <div className="lesson-sidebar-title">{course.title}</div>
              {enrollment && (
                <div style={{ padding: '0 20px', marginBottom: 16 }}>
                  <div className="enrollment-progress-label">
                    <span>Progress</span>
                    <span style={{ fontWeight: 600, color: 'var(--accent-orange)' }}>{enrollment.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${enrollment.progress}%` }}></div>
                  </div>
                </div>
              )}
              {lessons.map((lesson) => (
                <div
                  key={lesson._id}
                  className={`lesson-item ${activeLesson?._id === lesson._id ? 'active' : ''} ${completedLessonIds.includes(lesson._id) ? 'completed' : ''}`}
                  onClick={() => setActiveLesson(lesson)}
                >
                  <div className="lesson-check">
                    {completedLessonIds.includes(lesson._id) ? (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                    ) : lesson.order}
                  </div>
                  <span>{lesson.title}</span>
                </div>
              ))}
              {hasQuiz && (
                <Link href={`/quiz/${resolvedParams.id}`} className="lesson-item" style={{ marginTop: 12, borderTop: '1px solid var(--border-primary)', paddingTop: 16 }}>
                  <div className="lesson-check" style={{ background: 'var(--accent-orange)', color: 'white', borderColor: 'var(--accent-orange)' }}>?</div>
                  <span>Take Quiz</span>
                </Link>
              )}
            </div>

            <div className="lesson-content-area">
              {activeLesson ? (
                <>
                  <h1>{activeLesson.title}</h1>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24 }}>
                    {activeLesson.type === 'video' ? 'Video Lesson' : 'Document'} 
                    {activeLesson.duration && ` | ${activeLesson.duration}`}
                  </p>

                  {activeLesson.type === 'video' ? (
                    <div className="video-player">
                      {activeLesson.content.includes('youtube') || activeLesson.content.includes('youtu.be') ? (
                        <iframe
                          src={activeLesson.content.replace('watch?v=', 'embed/')}
                          allowFullScreen
                          title={activeLesson.title}
                        />
                      ) : activeLesson.content.match(/\.(mp4|webm|ogg)/) ? (
                        <video controls src={activeLesson.content} />
                      ) : (
                        <span>Video: {activeLesson.content}</span>
                      )}
                    </div>
                  ) : activeLesson.content?.startsWith('/uploads/') ? (
                    <div className="document-content">
                      <a href={activeLesson.content} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                        Download Document
                      </a>
                    </div>
                  ) : (
                    <div className="document-content">
                      {activeLesson.content}
                    </div>
                  )}

                  {activeLesson.description && (
                    <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 24, marginTop: 16 }}>
                      {activeLesson.description}
                    </div>
                  )}

                  {enrollment && !completedLessonIds.includes(activeLesson._id) && (
                    <button
                      className="btn btn-primary"
                      onClick={() => handleCompleteLesson(activeLesson._id)}
                    >
                      Mark as Complete
                    </button>
                  )}

                  {completedLessonIds.includes(activeLesson._id) && (
                    <div style={{ color: 'var(--accent-green)', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                      Completed
                    </div>
                  )}
                </>
              ) : (
                <div className="empty-state"><h3>Select a lesson to begin</h3></div>
              )}
            </div>
          </div>
        ) : (
          <div className="page-content">
            <div className="card animate-in" style={{ maxWidth: 700, margin: '0 auto', padding: 40 }}>
              <span className="course-card-category">{course.category}</span>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '12px 0' }}>{course.title}</h1>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 24 }}>{course.description}</p>

              <div style={{ display: 'flex', gap: 20, marginBottom: 24, flexWrap: 'wrap' }}>
                <div className="card" style={{ flex: 1, minWidth: 120, textAlign: 'center', padding: 16 }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{lessons.length}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Lessons</div>
                </div>
                <div className="card" style={{ flex: 1, minWidth: 120, textAlign: 'center', padding: 16 }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, textTransform: 'capitalize' }}>{course.level}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Level</div>
                </div>
                <div className="card" style={{ flex: 1, minWidth: 120, textAlign: 'center', padding: 16 }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{course.duration || 'Flexible'}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Duration</div>
                </div>
              </div>

              {user ? (
                <button className="btn btn-primary btn-lg" onClick={handleEnroll} disabled={enrolling} style={{ width: '100%' }}>
                  {enrolling ? 'Enrolling...' : 'Enroll Now — Start Learning'}
                </button>
              ) : (
                <Link href="/login" className="btn btn-primary btn-lg" style={{ width: '100%', display: 'block', textAlign: 'center' }}>
                  Login to Enroll
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
