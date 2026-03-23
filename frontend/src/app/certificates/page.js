'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import ProtectedRoute from '../../components/ProtectedRoute';
import { certificateAPI } from '../../services/api';

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        const data = await certificateAPI.getMy();
        setCertificates(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCerts();
  }, []);

  return (
    <ProtectedRoute>
      <Navbar />
      <div className="page-container">
        <div className="page-content">
          <div className="page-header animate-in">
            <h1 className="page-title">My Certificates</h1>
            <p className="page-subtitle">Your earned aerospace certifications</p>
          </div>

          {loading ? (
            <div className="loading-spinner"><div className="spinner"></div></div>
          ) : certificates.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                  <circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>
                </svg>
              </div>
              <h3>No certificates yet</h3>
              <p>Complete a course and its quiz to earn your first certificate.</p>
            </div>
          ) : (
            <div className="course-grid">
              {certificates.map((cert) => (
                <div key={cert._id} className="certificate-card animate-in">
                  <div style={{ marginBottom: 16, color: 'var(--accent-orange)' }}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>
                    </svg>
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>
                    {cert.course?.title}
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 4 }}>
                    {cert.course?.category} | {cert.course?.level}
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: 20 }}>
                    Issued: {new Date(cert.issuedAt).toLocaleDateString()}
                  </p>
                  <p style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 16, wordBreak: 'break-all' }}>
                    ID: {cert.certificateId}
                  </p>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                    <a
                      href={certificateAPI.downloadUrl(cert.certificateId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      Download PDF
                    </a>
                    <a
                      href={`/verify/${cert.certificateId}`}
                      className="btn btn-secondary btn-sm"
                    >
                      Verify
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
