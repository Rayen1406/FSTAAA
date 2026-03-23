'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const isActive = (path) => pathname === path ? 'nav-active' : '';

  return (
    <nav className="navbar">
      <Link href="/" className="navbar-logo">
        <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2L2 26h24L14 2z" fill="#f97316" opacity="0.2" />
          <path d="M14 6l-8 18h16L14 6z" fill="#f97316" opacity="0.4" />
          <path d="M14 10l-5 14h10L14 10z" fill="#f97316" />
        </svg>
        AEROPATH
      </Link>

      <div className="navbar-links">
        {!user ? (
          <>
            <Link href="/login" className={isActive('/login')}>Login</Link>
            <Link href="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </>
        ) : (
          <>
            <Link href="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
            <Link href="/courses" className={isActive('/courses')}>Courses</Link>
            <Link href="/certificates" className={isActive('/certificates')}>Certificates</Link>
            {user.role === 'teacher' && (
              <Link href="/teacher" className={isActive('/teacher')}>My Courses</Link>
            )}
            {user.role === 'admin' && (
              <Link href="/admin" className={isActive('/admin')}>Admin</Link>
            )}
            <div className="nav-user-info">
              <span className={`badge badge-${user.role}`}>{user.role}</span>
              <div className="nav-avatar">{user.name?.[0]?.toUpperCase()}</div>
              <button onClick={logout}>Logout</button>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
