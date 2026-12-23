import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { adminBlogs } from '../../lib/adminApi';
import './Admin.css';

const EMPTY = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverImage: '',
  category: 'general',
  tags: [],
  author: 'Trigyaans Tapowon',
  status: 'draft',
};

const CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'practice', label: 'Practice' },
  { value: 'stories', label: 'Stories' },
  { value: 'insights', label: 'Insights' },
  { value: 'wellness', label: 'Wellness' },
];

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 200);
}

export default function BlogForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [autoSlug, setAutoSlug] = useState(!isEdit);

  useEffect(() => {
    if (!isEdit) return;
    adminBlogs
      .get(id)
      .then((b) => {
        setForm({ ...EMPTY, ...b });
        setTagsInput((b.tags || []).join(', '));
        setAutoSlug(false);
      })
      .catch(() => setError('Failed to load blog. It may have been deleted.'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({
      ...p,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleTitleChange = (e) => {
    const title = e.target.value;
    setForm((p) => ({
      ...p,
      title,
      slug: autoSlug ? slugify(title) : p.slug,
    }));
  };

  async function submit(e) {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 3) {
      setError('Title is required (min 3 characters).');
      return;
    }
    if (form.content.trim().length < 20) {
      setError('Content is required (min 20 characters).');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        excerpt: form.excerpt.trim(),
        content: form.content.trim(),
        coverImage: form.coverImage.trim(),
        category: form.category,
        tags: tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        author: form.author.trim() || 'Trigyaans Tapowon',
        status: form.status,
      };

      if (isEdit) {
        await adminBlogs.update(id, payload);
      } else {
        await adminBlogs.create(payload);
      }
      navigate('/admin/blogs');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to save. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="admin-empty">Loading…</div>;

  return (
    <div className="admin-video-form">
      <div className="admin-video-form-head">
        <Link to="/admin/blogs" className="admin-back-link">
          <i className="bi bi-arrow-left" aria-hidden="true" /> Back to blogs
        </Link>
        <h2>{isEdit ? 'Edit blog post' : 'Write a new post'}</h2>
      </div>

      <form onSubmit={submit} className="admin-form-card" noValidate>
        {/* Title */}
        <div className="admin-field">
          <label>Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleTitleChange}
            required
            maxLength={200}
            placeholder="e.g. The Art of Slowing Down"
            disabled={saving}
          />
        </div>

        {/* Slug */}
        <div className="admin-field">
          <label>URL Slug</label>
          <input
            name="slug"
            value={form.slug}
            onChange={(e) => {
              setAutoSlug(false);
              update(e);
            }}
            maxLength={220}
            placeholder="auto-generated from title"
            disabled={saving}
          />
          <small className="admin-field-hint">
            Public URL: /blog/{form.slug || 'your-slug-here'}
          </small>
        </div>

        {/* Excerpt */}
        <div className="admin-field">
          <label>Excerpt (short summary)</label>
          <textarea
            name="excerpt"
            value={form.excerpt}
            onChange={update}
            rows={2}
            maxLength={500}
            placeholder="A 1-2 sentence summary shown on the blog list"
            disabled={saving}
          />
        </div>

        {/* Content */}
        <div className="admin-field">
          <label>Content *</label>
          <textarea
            name="content"
            value={form.content}
            onChange={update}
            rows={14}
            maxLength={50000}
            placeholder="Write your blog content here…"
            disabled={saving}
            style={{ fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: 1.7 }}
          />
          <small className="admin-field-hint">
            {form.content.length} / 50000 characters · Read time auto-calculates
          </small>
        </div>

        {/* Cover image */}
        <div className="admin-field">
          <label>Cover Image URL</label>
          <input
            name="coverImage"
            value={form.coverImage}
            onChange={update}
            placeholder="https://images.unsplash.com/… or /uploads/…"
            maxLength={1000}
            disabled={saving}
          />
          {form.coverImage && (
            <img
              src={form.coverImage}
              alt="Cover preview"
              style={{
                maxWidth: '100%',
                maxHeight: 200,
                marginTop: '0.5rem',
                borderRadius: 10,
                border: '1px solid rgba(26,18,11,0.1)',
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
        </div>

        {/* Category + Author */}
        <div className="admin-row">
          <div className="admin-field">
            <label>Category</label>
            <select
              name="category"
              value={form.category}
              onChange={update}
              disabled={saving}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-field">
            <label>Author</label>
            <input
              name="author"
              value={form.author}
              onChange={update}
              placeholder="Trigyaans Tapowon"
              maxLength={80}
              disabled={saving}
            />
          </div>
        </div>

        {/* Tags */}
        <div className="admin-field">
          <label>Tags (comma-separated)</label>
          <input
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="meditation, mindfulness, breathwork"
            disabled={saving}
          />
          <small className="admin-field-hint">
            Separate tags with commas
          </small>
        </div>

        {/* Status */}
        <div className="admin-field">
          <label>Status</label>
          <div className="admin-source-tabs">
            <button
              type="button"
              className={`admin-source-tab ${form.status === 'draft' ? 'active' : ''}`}
              onClick={() => setForm((p) => ({ ...p, status: 'draft' }))}
              disabled={saving}
            >
              <i className="bi bi-file-earmark" /> Draft
            </button>
            <button
              type="button"
              className={`admin-source-tab ${form.status === 'published' ? 'active' : ''}`}
              onClick={() => setForm((p) => ({ ...p, status: 'published' }))}
              disabled={saving}
            >
              <i className="bi bi-globe" /> Published
            </button>
          </div>
        </div>

        {error && <div className="admin-form-error">{error}</div>}

        <div className="admin-form-actions">
          <Link to="/admin/blogs" className="admin-secondary-btn">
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
              'Create post'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}