import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminUsers, adminAuth } from '../../lib/adminApi';
import './Admin.css';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatDateTime(iso) {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Admins() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [currentAdmin, setCurrentAdmin] = useState(null);

  /* Load current admin from JWT */
  useEffect(() => {
    const token = adminAuth.token.get();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentAdmin({ _id: payload.sub, role: payload.role });
      } catch {
        setCurrentAdmin(null);
      }
    }
  }, []);

  const load = () => {
    setLoading(true);
    setError('');
    adminUsers
      .list()
      .then((data) => setItems(data.items || []))
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('Only superadmins can manage admin users.');
        } else {
          setError(err.response?.data?.message || 'Failed to load admins.');
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id, name) {
    if (
      !window.confirm(
        `Delete admin "${name}"? This cannot be undone and will revoke access immediately.`
      )
    ) {
      return;
    }
    try {
      setDeletingId(id);
      await adminUsers.remove(id);
      setItems((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete admin.');
    } finally {
      setDeletingId(null);
    }
  }

  async function toggleActive(admin) {
    try {
      await adminUsers.update(admin._id, { isActive: !admin.isActive });
      setItems((prev) =>
        prev.map((a) =>
          a._id === admin._id ? { ...a, isActive: !a.isActive } : a
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update admin.');
    }
  }

  return (
    <div className="admin-users">
      <div className="admin-videos-toolbar">
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: '1.1rem',
              color: 'var(--ad-ink-soft)',
            }}
          >
            {items.length} admin{items.length === 1 ? '' : 's'}
          </h2>
          <p
            style={{
              margin: '0.25rem 0 0',
              fontSize: '0.82rem',
              color: 'var(--ad-muted)',
            }}
          >
            Manage who has access to the admin dashboard.
          </p>
        </div>
        <Link to="/admin/admins/new" className="admin-primary-btn">
          <i className="bi bi-person-plus" aria-hidden="true" />
          Add Admin
        </Link>
      </div>

      {loading && <div className="admin-empty">Loading admins…</div>}
      {error && <div className="admin-empty admin-error">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <div className="admin-empty">
          <p>No admins yet.</p>
          <Link
            to="/admin/admins/new"
            className="admin-primary-btn"
            style={{ marginTop: '1rem' }}
          >
            <i className="bi bi-person-plus" aria-hidden="true" />
            Add first admin
          </Link>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="admin-users-list">
          {items.map((a) => {
            const isSelf = currentAdmin?._id === a._id;
            return (
              <article className="admin-user-row" key={a._id}>
                <div className="admin-user-avatar-large">
                  {a.name?.charAt(0)?.toUpperCase() || 'A'}
                </div>

                <div className="admin-user-body">
                  <div className="admin-user-name-line">
                    <h3>
                      {a.name}
                      {isSelf && (
                        <span className="admin-self-badge">You</span>
                      )}
                    </h3>
                    <span
                      className={`admin-badge badge-${a.role === 'superadmin' ? 'published' : 'pending'}`}
                    >
                      {a.role}
                    </span>
                    <span
                      className={`admin-badge ${a.isActive ? 'badge-paid' : 'badge-failed'}`}
                    >
                      {a.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <div className="admin-user-email">{a.email}</div>
                  <div className="admin-user-meta">
                    <span>
                      <i className="bi bi-clock" aria-hidden="true" /> Last
                      login: {formatDateTime(a.lastLoginAt)}
                    </span>
                    <span>
                      <i className="bi bi-calendar" aria-hidden="true" />{' '}
                      Created: {formatDate(a.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="admin-user-actions">
                  <button
                    className="admin-icon-btn"
                    onClick={() => toggleActive(a)}
                    title={a.isActive ? 'Deactivate' : 'Activate'}
                    disabled={isSelf}
                  >
                    <i
                      className={`bi ${a.isActive ? 'bi-pause-circle' : 'bi-play-circle'}`}
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    className="admin-icon-btn"
                    onClick={() => navigate(`/admin/admins/${a._id}/edit`)}
                    title="Edit"
                  >
                    <i className="bi bi-pencil-square" aria-hidden="true" />
                  </button>

                  <button
                    className="admin-icon-btn admin-icon-danger"
                    onClick={() => handleDelete(a._id, a.name)}
                    disabled={deletingId === a._id || isSelf}
                    title={isSelf ? 'Cannot delete yourself' : 'Delete'}
                  >
                    {deletingId === a._id ? (
                      <span className="spinner-border spinner-border-sm" />
                    ) : (
                      <i className="bi bi-trash" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}