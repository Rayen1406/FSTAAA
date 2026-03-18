'use client';

import Link from 'next/link';
import Navbar from '../components/Navbar';

export default function Home() {
  return (
    <>
      <Navbar />
      <div className="hero">
        <div className="hero-content animate-in">
          <div className="hero-badge">🛩️ AEROSPACE EDUCATION PLATFORM</div>
          <h1 className="hero-title">Master the Skies with AeroPath</h1>
          <p className="hero-desc">
            Your complete aerospace learning journey. Enroll in expert-crafted courses,
            track your progress, pass certification quizzes, and earn official certificates
            with QR verification.
          </p>
          <div className="hero-buttons">
            <Link href="/register" className="btn btn-primary btn-lg">
              🚀 Start Learning
            </Link>
            <Link href="/courses" className="btn btn-secondary btn-lg">
              Browse Courses
            </Link>
          </div>
        </div>
      </div>

      <section className="features-section">
        <div className="page-content" style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 className="page-title">Everything You Need to Succeed</h2>
          <p className="page-subtitle">From first lesson to official certification</p>
        </div>
        <div className="features-grid">
          <div className="feature-card animate-in">
            <div className="feature-icon">📚</div>
            <h3 className="feature-title">Expert Courses</h3>
            <p className="feature-desc">
              Comprehensive courses covering aerodynamics, navigation, meteorology, safety, and more.
            </p>
          </div>
          <div className="feature-card animate-in">
            <div className="feature-icon">🎬</div>
            <h3 className="feature-title">Video & Documents</h3>
            <p className="feature-desc">
              Learn at your own pace with high-quality video lessons and detailed documentation.
            </p>
          </div>
          <div className="feature-card animate-in">
            <div className="feature-icon">📝</div>
            <h3 className="feature-title">Practice Quizzes</h3>
            <p className="feature-desc">
              Test your knowledge with MCQ quizzes and get instant scoring and feedback.
            </p>
          </div>
          <div className="feature-card animate-in">
            <div className="feature-icon">🏆</div>
            <h3 className="feature-title">Official Certificates</h3>
            <p className="feature-desc">
              Earn verifiable PDF certificates with unique IDs and QR codes upon course completion.
            </p>
          </div>
          <div className="feature-card animate-in">
            <div className="feature-icon">📊</div>
            <h3 className="feature-title">Progress Tracking</h3>
            <p className="feature-desc">
              Track your learning journey with detailed progress bars and completion statistics.
            </p>
          </div>
          <div className="feature-card animate-in">
            <div className="feature-icon">⚡</div>
            <h3 className="feature-title">Gamification</h3>
            <p className="feature-desc">
              Earn XP points and badges as you complete courses, quizzes, and certifications.
            </p>
          </div>
        </div>
      </section>

      <footer style={{
        padding: '40px 24px',
        textAlign: 'center',
        borderTop: '1px solid var(--border-primary)',
        color: 'var(--text-muted)',
        fontSize: '0.85rem',
      }}>
        <p style={{ fontFamily: 'Orbitron, monospace', color: 'var(--accent-orange)', marginBottom: 8, fontSize: '1rem', letterSpacing: 2 }}>
          AEROPATH
        </p>
        <p>© {new Date().getFullYear()} AeroPath — Aerospace Learning & Certification Platform</p>
      </footer>
    </>
  );
}
