'use client';

import { useState, useEffect, use } from 'react';
import { certificateAPI } from '../../../services/api';

export default function VerifyPage({ params }) {
  const resolvedParams = use(params);
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verify = async () => {
      try {
        const data = await certificateAPI.verify(resolvedParams.id);
        setCertificate(data);
      } catch (err) {
        setError(err.message || 'Certificate not found');
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [resolvedParams.id]);

  if (loading) {
    return (
      <div className="verify-page">
        <div className="loading-spinner"><div className="spinner"></div></div>
      </div>
    );
  }

  return (
    <div className="verify-page">
      <div className="verify-card animate-in">
        {error ? (
          <>
            <div className="verify-icon" style={{ color: 'var(--accent-red)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <h2 style={{ color: 'var(--accent-red)', marginBottom: 8 }}>Invalid Certificate</h2>
            <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          </>
        ) : certificate ? (
          <>
            <div className="verify-icon" style={{ color: 'var(--accent-green)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
            <h2 style={{ color: 'var(--accent-green)', marginBottom: 8 }}>Verified Certificate</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
              This certificate is authentic and valid.
            </p>

            <div style={{ textAlign: 'left', padding: '20px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', marginBottom: 16 }}>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Student</div>
                <div style={{ fontWeight: 600 }}>{certificate.user?.name}</div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Course</div>
                <div style={{ fontWeight: 600 }}>{certificate.course?.title}</div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Level / Category</div>
                <div style={{ fontWeight: 600 }}>{certificate.course?.level} | {certificate.course?.category}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Issued</div>
                <div style={{ fontWeight: 600 }}>{new Date(certificate.issuedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
            </div>

            <p style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>
              Certificate ID: {certificate.certificateId}
            </p>

            <div style={{ marginTop: 20 }}>
              <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', color: 'var(--accent-orange)', letterSpacing: 2 }}>
                AEROPATH
              </span>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
