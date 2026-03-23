'use client';

import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="dashboard-main">
        <header className="topbar">
          <div className="topbar-left">
            <h2 className="topbar-greeting">
              Welcome, {user?.name || 'User'}
            </h2>
          </div>
          <div className="topbar-right">
            <span className={`badge badge-${user?.role || 'student'}`}>
              {user?.role?.toUpperCase() || 'STUDENT'}
            </span>
            <div className="topbar-avatar">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <button className="topbar-logout" onClick={handleLogout}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </div>
        </header>
        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  );
}
