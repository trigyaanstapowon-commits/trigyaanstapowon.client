import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { adminAuth } from '../../lib/adminApi';
import '../../pages/admin/Admin.css';

export default function AdminLayout({ admin, children }) {
  const navigate = useNavigate();

  const isSuperAdmin = admin?.role === 'superadmin';

  /* Base nav items — visible to all admins */
  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
    { to: '/admin/bookings', label: 'Bookings', icon: 'bi-calendar-check' },
    { to: '/admin/videos', label: 'Videos', icon: 'bi-camera-video' },
    { to: '/admin/blogs', label: 'Blog', icon: 'bi-journal-text' },
    { to: '/admin/settings', label: 'Settings', icon: 'bi-gear' },
  ];

  /* Superadmin-only nav items */
  if (isSuperAdmin) {
    navItems.push({
      to: '/admin/admins',
      label: 'Admins',
      icon: 'bi-people',
    });
  }

  const logout = () => {
    adminAuth.token.clear();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <span className="admin-brand-mark">✦</span>
          <span className="admin-brand-text">
            <strong>TRIGYAANS</strong>
            <small>TAPOWON · ADMIN</small>
          </span>
        </Link>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `admin-nav-item ${isActive ? 'active' : ''}`
              }
            >
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user">
            <span className="admin-avatar">
              {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
            </span>
            <div className="admin-user-info">
              <strong>
                {admin?.name || 'Admin'}
                {isSuperAdmin && (
                  <span className="admin-role-badge" title="Superadmin">
                    ★
                  </span>
                )}
              </strong>
              <small>{admin?.email}</small>
            </div>
          </div>
          <button className="admin-logout" onClick={logout}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <h1>Welcome, {admin?.name?.split(' ')[0] || 'Admin'}</h1>
          <Link
            to="/"
            className="admin-topbar-link"
            target="_blank"
            rel="noreferrer"
          >
            <i className="bi bi-box-arrow-up-right" aria-hidden="true" /> View site
          </Link>
        </header>
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}