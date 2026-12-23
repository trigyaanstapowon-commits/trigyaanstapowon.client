import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { adminUsers, adminAuth } from '../../lib/adminApi';
import './Admin.css';

const EMPTY = {
  name: '',
  email: '',
  password: '',
  role: 'admin',
  isActive: true,
};

export default function AdminForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState(null);

  /* Load current admin from JWT */
  useEffect(() => {
    const token = adminAuth.token.get();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentAdmin({ _id: payload.sub, role: payload.role });
      } catch {
        /* ignore */
      }
    }
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    adminUsers
      .get(id)
      .then((a) => {
        setForm({
          name: a.name || '',
          email: a.email || '',
          password: '',
          role: a.role || 'admin',
          isActive: a.isActive ?? true,
        });
      })
      .catch(() =>
        setError('Failed to load admin. It may have been deleted.')
      )
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({
      ...p,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  async function submit(e) {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter a valid name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isEdit && (!form.password || form.password.length < 8)) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (isEdit && form.password && form.password.length < 8) {
      setError('New password must be at least 8 characters (or leave blank).');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        const updates = {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          isActive: form.isActive,
        };
        if (form.password.trim()) {
          updates.password = form.password;
        }
        await adminUsers.update(id, updates);
      } else {
        await adminUsers.create({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        });
      }
      navigate('/admin/admins');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="admin-empty">Loading…</div>;

  const isSelf = currentAdmin?._id === id;

  return (
    <div className="admin-video-form">
      <div className="admin-video-form-head">
        <Link to="/admin/admins" className="admin-back-link">
          <i className="bi bi-arrow-left" aria-hidden="true" /> Back to admins
        </Link>
        <h2>{isEdit ? 'Edit admin' : 'Add new admin'}</h2>
      </div>

      <form onSubmit={submit} className="admin-form-card" noValidate>
        <div className="admin-field">
          <label>Full name *</label>
          <input
            name="name"
            value={form.name}
            onChange={update}
            required
            minLength={2}
            maxLength={80}
            placeholder="e.g. Priya Sharma"
            disabled={saving}
          />
        </div>

        <div className="admin-field">
          <label>Email address *</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={update}
            required
            maxLength={120}
            placeholder="admin@example.com"
            autoComplete="off"
            disabled={saving}
          />
        </div>

        <div className="admin-field">
          <label>
            {isEdit
              ? 'New password (leave blank to keep current)'
              : 'Password *'}
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              onChange={update}
              minLength={isEdit ? 0 : 8}
              maxLength={100}
              required={!isEdit}
              placeholder={
                isEdit
                  ? 'Leave blank to keep current password'
                  : 'Min 8 characters'
              }
              autoComplete="new-password"
              disabled={saving}
              style={{ paddingRight: 42 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#8a7c6a',
                fontSize: '1rem',
              }}
              tabIndex={-1}
            >
              <i
                className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
              />
            </button>
          </div>
          <small className="admin-field-hint">
            {isEdit
              ? 'Set a new password only if you want to change it.'
              : 'Use at least 8 characters — mix letters, numbers, symbols.'}
          </small>
        </div>

        <div className="admin-field">
          <label>Role</label>
          <select
            name="role"
            value={form.role}
            onChange={update}
            disabled={saving || isSelf}
          >
            <option value="admin">Admin — limited access</option>
            <option value="superadmin">Superadmin — full access</option>
          </select>
          <small className="admin-field-hint">
            {isSelf
              ? 'You cannot change your own role.'
              : 'Superadmins can manage other admins. Admins only see dashboard, bookings, videos, and blogs.'}
          </small>
        </div>

        {isEdit && (
          <div className="admin-field">
            <label>Account status</label>
            <label className="admin-checkbox-label">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={update}
                disabled={saving || isSelf}
              />
              <span>
                Active
                {isSelf && ' (cannot disable your own account)'}
              </span>
            </label>
            <small className="admin-field-hint">
              Disabled admins cannot log in but their data is preserved.
            </small>
          </div>
        )}

        {error && <div className="admin-form-error">{error}</div>}

        <div className="admin-form-actions">
          <Link to="/admin/admins" className="admin-secondary-btn">
            Cancel
          </Link>
          <button
            type="submit"
            className="admin-primary-btn"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Saving…
              </>
            ) : isEdit ? (
              'Save changes'
            ) : (
              'Create admin'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}