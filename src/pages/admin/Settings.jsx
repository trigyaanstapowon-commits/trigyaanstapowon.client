import React, { useEffect, useState } from 'react';
import { adminSettings } from '../../lib/adminApi';
import './Admin.css';

export default function Settings() {
  const [form, setForm] = useState({
    siteName: '',
    supportEmail: '',
    whatsappNumber: '',
    whatsappCommunityLink: '',
    callPriceRupees: 199,
    callDurationLabel: '45-minute discovery call',
    pageViewTrackingEnabled: true,
    metaPixelId: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setLoading(true);
    adminSettings
      .get()
      .then((data) => {
        if (data?.settings) {
          setForm((prev) => ({
            ...prev,
            ...data.settings,
          }));
        }
      })
      .catch((err) =>
        setError(err.response?.data?.message || 'Failed to load settings.')
      )
      .finally(() => setLoading(false));
  }, []);

  const update = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...form,
        callPriceRupees: Number(form.callPriceRupees) || 0,
        whatsappNumber: String(form.whatsappNumber || '').replace(/\D/g, ''),
        metaPixelId: String(form.metaPixelId || '').replace(/\D/g, ''),
      };
      const res = await adminSettings.update(payload);
      if (res?.settings) {
        setForm((prev) => ({ ...prev, ...res.settings }));
      }
      setSuccess('Settings saved successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="admin-empty">Loading settings…</div>;
  }

  return (
    <div className="admin-settings">
      <h2
        style={{
          margin: '0 0 1.25rem',
          fontFamily: "'Fraunces', serif",
          fontSize: '1.4rem',
          color: '#1a120b',
        }}
      >
        Site settings
      </h2>

      <form className="admin-form-card" onSubmit={save}>
        {/* GENERAL */}
        <div className="admin-field">
          <label>Site name</label>
          <input
            name="siteName"
            value={form.siteName}
            onChange={update}
            maxLength={80}
          />
        </div>

        <div className="admin-row">
          <div className="admin-field">
            <label>Support email</label>
            <input
              type="email"
              name="supportEmail"
              value={form.supportEmail}
              onChange={update}
              maxLength={120}
            />
          </div>
          <div className="admin-field">
            <label>WhatsApp number (digits only)</label>
            <input
              name="whatsappNumber"
              value={form.whatsappNumber}
              onChange={update}
              placeholder="919876543210"
              maxLength={20}
            />
          </div>
        </div>

        <div className="admin-field">
          <label>WhatsApp community link</label>
          <input
            name="whatsappCommunityLink"
            value={form.whatsappCommunityLink}
            onChange={update}
            maxLength={300}
          />
        </div>

        {/* DISCOVERY CALL */}
        <div className="admin-row">
          <div className="admin-field">
            <label>Discovery call price (₹)</label>
            <input
              type="number"
              name="callPriceRupees"
              value={form.callPriceRupees}
              onChange={update}
              min={0}
            />
          </div>
          <div className="admin-field">
            <label>Call duration label</label>
            <input
              name="callDurationLabel"
              value={form.callDurationLabel}
              onChange={update}
              maxLength={80}
            />
          </div>
        </div>

        {/* TRACKING */}
        <div className="admin-row">
          <div className="admin-field admin-field-checkbox">
            <label className="admin-checkbox-label">
              <input
                type="checkbox"
                name="pageViewTrackingEnabled"
                checked={form.pageViewTrackingEnabled}
                onChange={update}
              />
              Enable public website view tracking
            </label>
          </div>

          <div className="admin-field">
            <label>Meta Pixel ID</label>
            <input
              name="metaPixelId"
              value={form.metaPixelId}
              onChange={update}
              maxLength={32}
            />
            <span className="admin-field-hint">
              Read-only for reference. Pixel ID is enforced in the frontend code.
            </span>
          </div>
        </div>

        {error && <div className="admin-form-error">{error}</div>}
        {success && (
          <div
            className="admin-form-error"
            style={{
              background: '#f0fdf4',
              borderColor: '#86efac',
              color: '#166534',
            }}
          >
            {success}
          </div>
        )}

        <div className="admin-form-actions">
          <button
            type="button"
            className="admin-secondary-btn"
            onClick={() => window.location.reload()}
            disabled={saving}
          >
            Reset
          </button>
          <button
            type="submit"
            className="admin-primary-btn"
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </div>
      </form>
    </div>
  );
}