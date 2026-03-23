'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <div className="hero-section">
        <div className="hero-content animate-in">
          <div className="hero-badge">AEROSPACE EDUCATION</div>
          <h1 className="hero-title">
            Launch Your<br />
            <span className="hero-highlight">Aviation Career</span>
          </h1>
          <p className="hero-subtitle">
            Professional aerospace training platform. Master aerodynamics, navigation,
            meteorology, and flight mechanics with expert-led courses and certification.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link href="/dashboard" className="btn btn-primary btn-lg">Go to Dashboard</Link>
            ) : (
              <>
                <Link href="/register" className="btn btn-primary btn-lg">Get Started</Link>
                <Link href="/login" className="btn btn-secondary btn-lg">Sign In</Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-features">
          <div className="hero-feature animate-in">
            <div className="hero-feature-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <h3>Expert Courses</h3>
            <p>Comprehensive aerospace training modules designed by industry professionals.</p>
          </div>

          <div className="hero-feature animate-in">
            <div className="hero-feature-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>
              </svg>
            </div>
            <h3>Certifications</h3>
            <p>Earn verifiable certificates upon successful course and assessment completion.</p>
          </div>

          <div className="hero-feature animate-in">
            <div className="hero-feature-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
              </svg>
            </div>
            <h3>Track Progress</h3>
            <p>Monitor your learning journey with detailed performance analytics.</p>
          </div>
        </div>
      </div>
    </>
  );
}
