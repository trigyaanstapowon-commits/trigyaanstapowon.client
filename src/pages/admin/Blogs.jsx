import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminBlogs } from '../../lib/adminApi';
import './Admin.css';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
];

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function Blogs() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const load = () => {
    setLoading(true);
    setError('');
    adminBlogs
      .list({ status, search })
      .then((data) => setItems(data.items || []))
      .catch((err) =>
        setError(err.response?.data?.message || 'Failed to load blogs.')
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search]);

  async function handleDelete(id, title) {
    if (!window.confirm(`Delete blog "${title}"? This cannot be undone.`)) return;
    try {
      setDeletingId(id);
      await adminBlogs.remove(id);
      setItems((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete blog.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="admin-blogs">
      <div className="admin-videos-toolbar">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--ad-ink-soft)' }}>
            {items.length} {items.length === 1 ? 'blog post' : 'blog posts'}
          </h2>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: 'var(--ad-muted)' }}>
            Manage articles shown on the public blog.
          </p>
        </div>
        <Link to="/admin/blogs/new" className="admin-primary-btn">
          <i className="bi bi-plus-lg" aria-hidden="true" />
          New Post
        </Link>
      </div>

      <div className="admin-bookings-toolbar" style={{ marginBottom: '1.25rem' }}>
        <div className="admin-tabs">
          {TABS.map((t) => (
            <button
              key={t.value}
              className={`admin-tab ${status === t.value ? 'active' : ''}`}
              onClick={() => setStatus(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search by title or excerpt…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="admin-search"
        />
      </div>

      {loading && <div className="admin-empty">Loading blogs…</div>}
      {error && <div className="admin-empty admin-error">{error}</div>}

      {!loading && !error && items.length === 0 && (
        <div className="admin-empty">
          <p>No blog posts yet.</p>
          <Link
            to="/admin/blogs/new"
            className="admin-primary-btn"
            style={{ marginTop: '1rem' }}
          >
            <i className="bi bi-plus-lg" aria-hidden="true" />
            Write your first post
          </Link>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="admin-blogs-list">
          {items.map((b) => (
            <article className="admin-blog-row" key={b._id}>
              <div
                className="admin-blog-thumb"
                style={{
                  backgroundImage: b.coverImage
                    ? `url(${b.coverImage})`
                    : 'linear-gradient(135deg, #1a120b 0%, #120c07 100%)',
                }}
              >
                {!b.coverImage && (
                  <i className="bi bi-file-text" aria-hidden="true" />
                )}
              </div>

              <div className="admin-blog-body">
                <div className="admin-blog-meta">
                  <span className={`admin-badge badge-${b.status}`}>
                    {b.status}
                  </span>
                  <span className="admin-blog-cat">{b.category}</span>
                  <span className="admin-blog-dot">·</span>
                  <span>{formatDate(b.publishedAt || b.createdAt)}</span>
                  <span className="admin-blog-dot">·</span>
                  <span>{b.readTimeMinutes} min read</span>
                </div>
                <h3>{b.title}</h3>
                {b.excerpt && <p>{b.excerpt}</p>}
                <div className="admin-blog-slug">/{b.slug}</div>
              </div>

              <div className="admin-blog-actions">
                <button
                  className="admin-icon-btn"
                  onClick={() => navigate(`/admin/blogs/${b._id}/edit`)}
                  title="Edit"
                >
                  <i className="bi bi-pencil-square" aria-hidden="true" />
                </button>
                <button
                  className="admin-icon-btn admin-icon-danger"
                  onClick={() => handleDelete(b._id, b.title)}
                  disabled={deletingId === b._id}
                  title="Delete"
                >
                  {deletingId === b._id ? (
                    <span className="spinner-border spinner-border-sm" />
                  ) : (
                    <i className="bi bi-trash" aria-hidden="true" />
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}