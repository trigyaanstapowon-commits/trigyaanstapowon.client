import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { adminVideos } from '../../lib/adminApi';
import './Admin.css';

const EMPTY = {
  title: '',
  description: '',
  videoUrl: '',
  thumbnailUrl: '',
  duration: '',
  authorName: '',
  authorLocation: '',
  order: 0,
  isPublished: true,
};

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '');

// Resolve any media URL (absolute Cloudinary, protocol-relative, or legacy /uploads)
function resolveMedia(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  if (url.startsWith('//')) return `https:${url}`;
  if (url.startsWith('/')) return `${API_BASE}${url}`;
  return `${API_BASE}/${url}`;
}

export default function VideoForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState('');

  const [sourceMode, setSourceMode] = useState('upload');

  const [videoFile, setVideoFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState('');
  const [thumbPreview, setThumbPreview] = useState('');
  const [extractingMeta, setExtractingMeta] = useState(false);

  const videoInputRef = useRef(null);
  const thumbInputRef = useRef(null);
  const objectUrlsRef = useRef([]);

  // Clean up blob URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    adminVideos
      .get(id)
      .then((v) => {
        setForm({ ...EMPTY, ...v });
        setSourceMode(v.sourceType === 'upload' ? 'upload' : 'url');

        // Resolve the video preview URL correctly for both Cloudinary
        // absolute URLs and legacy relative /uploads paths.
        if (v.videoUrl) {
          setVideoPreview(resolveMedia(v.videoUrl));
        }

        // Same for the thumbnail preview.
        const thumbRaw = v.embed?.thumbnail || v.thumbnailUrl;
        if (thumbRaw) {
          setThumbPreview(resolveMedia(thumbRaw));
        }
      })
      .catch(() =>
        setError('Failed to load video. It may have been deleted.')
      )
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const update = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((p) => ({
      ...p,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  function handleVideoFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024 * 1024) {
      setError('Video file must be under 500 MB.');
      return;
    }

    setVideoFile(file);
    setError('');

    const blobUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(blobUrl);
    setVideoPreview(blobUrl);

    setExtractingMeta(true);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = blobUrl;
    video.onloadedmetadata = () => {
      const total = Math.floor(video.duration);
      const mins = Math.floor(total / 60);
      const secs = total % 60;
      setForm((p) => ({
        ...p,
        duration: `${mins}:${String(secs).padStart(2, '0')}`,
      }));
      setExtractingMeta(false);
    };
    video.onerror = () => {
      setExtractingMeta(false);
    };
  }

  function handleThumbFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbFile(file);

    const blobUrl = URL.createObjectURL(file);
    objectUrlsRef.current.push(blobUrl);
    setThumbPreview(blobUrl);
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setDebugInfo('');

    if (!form.title.trim() || form.title.trim().length < 2) {
      setError('Title is required (at least 2 characters).');
      return;
    }

    if (sourceMode === 'upload' && !videoFile && !isEdit) {
      setError('Please choose a video file to upload.');
      return;
    }
    if (sourceMode === 'url' && !form.videoUrl.trim()) {
      setError('Please enter a video URL.');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('authorName', form.authorName.trim());
      fd.append('authorLocation', form.authorLocation.trim());
      fd.append('duration', form.duration.trim());
      fd.append('order', String(form.order || 0));
      fd.append('isPublished', String(form.isPublished));
      fd.append('sourceType', sourceMode);

      if (sourceMode === 'url') {
        fd.append('videoUrl', form.videoUrl.trim());
        if (form.thumbnailUrl.trim()) {
          fd.append('thumbnailUrl', form.thumbnailUrl.trim());
        }
      }

      if (videoFile) {
        fd.append('video', videoFile, videoFile.name);
      }
      if (thumbFile) {
        fd.append('thumbnail', thumbFile, thumbFile.name);
      }

      if (isEdit) {
        await adminVideos.updateMultipart(id, fd);
      } else {
        await adminVideos.createMultipart(fd);
      }
      navigate('/admin/videos');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      let msg = 'Failed to save. Please try again.';
      if (data?.message) {
        msg = data.message;
        if (data.errors?.length) {
          msg += ` (${data.errors.join(', ')})`;
        }
      } else if (err.message) {
        msg = err.message;
      }

      setError(`[${status || 'network'}] ${msg}`);

      // Only expose full debug panel outside production
      if (import.meta.env.DEV) {
        setDebugInfo(
          JSON.stringify(
            {
              status,
              data,
              config: {
                url: err.config?.url,
                method: err.config?.method,
              },
            },
            null,
            2
          )
        );
        console.error('❌ Upload failed:', { status, data, error: err });
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="admin-empty">Loading…</div>;

  return (
    <div className="admin-video-form">
      <div className="admin-video-form-head">
        <Link to="/admin/videos" className="admin-back-link">
          <i className="bi bi-arrow-left" aria-hidden="true" /> Back to videos
        </Link>
        <h2>{isEdit ? 'Edit video' : 'Add new video'}</h2>
      </div>

      <form onSubmit={submit} className="admin-form-card" noValidate>
        {/* Title */}
        <div className="admin-field">
          <label>Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={update}
            required
            maxLength={120}
            placeholder="e.g. A personal journey"
            disabled={saving}
          />
        </div>

        {/* Description */}
        <div className="admin-field">
          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={update}
            rows={3}
            maxLength={500}
            placeholder="Short caption shown under the video"
            disabled={saving}
          />
        </div>

        {/* Source toggle */}
        <div className="admin-field">
          <label>Video source</label>
          <div className="admin-source-tabs">
            <button
              type="button"
              className={`admin-source-tab ${sourceMode === 'upload' ? 'active' : ''}`}
              onClick={() => setSourceMode('upload')}
              disabled={saving}
            >
              <i className="bi bi-upload" /> Upload from device
            </button>
            <button
              type="button"
              className={`admin-source-tab ${sourceMode === 'url' ? 'active' : ''}`}
              onClick={() => setSourceMode('url')}
              disabled={saving}
            >
              <i className="bi bi-link-45deg" /> Paste a URL
            </button>
          </div>
        </div>

        {/* Upload mode */}
        {sourceMode === 'upload' && (
          <>
            <div className="admin-field">
              <label>Video file *</label>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/ogg,video/quicktime"
                onChange={handleVideoFile}
                disabled={saving}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="admin-file-btn"
                onClick={() => videoInputRef.current?.click()}
                disabled={saving}
              >
                <i className="bi bi-film" />
                {videoFile ? 'Change video file' : 'Choose video file'}
              </button>
              {videoFile && (
                <small className="admin-field-hint">
                  {videoFile.name} — {(videoFile.size / (1024 * 1024)).toFixed(1)} MB
                </small>
              )}
              {extractingMeta && (
                <small className="admin-field-hint">
                  <i className="bi bi-arrow-repeat" /> Extracting duration…
                </small>
              )}
              {videoPreview && (
                <video
                  src={videoPreview}
                  controls
                  className="admin-video-preview"
                  onError={() => {
                    setError(
                      'Could not preview this video. It may still upload fine — try saving.'
                    );
                  }}
                />
              )}
            </div>

            <div className="admin-field">
              <label>Custom thumbnail (optional)</label>
              <input
                ref={thumbInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleThumbFile}
                disabled={saving}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="admin-file-btn"
                onClick={() => thumbInputRef.current?.click()}
                disabled={saving}
              >
                <i className="bi bi-image" />
                {thumbFile ? 'Change thumbnail' : 'Choose thumbnail (optional)'}
              </button>
              {thumbPreview && (
                <img
                  src={thumbPreview}
                  alt="thumbnail preview"
                  className="admin-thumb-preview"
                  onError={() => setThumbPreview('')}
                />
              )}
            </div>
          </>
        )}

        {/* URL mode */}
        {sourceMode === 'url' && (
          <>
            <div className="admin-field">
              <label>Video URL *</label>
              <input
                name="videoUrl"
                value={form.videoUrl}
                onChange={update}
                required
                placeholder="https://youtu.be/... or https://vimeo.com/... or https://.../video.mp4"
                disabled={saving}
              />
              <small className="admin-field-hint">
                Supports YouTube, Vimeo, or direct .mp4 / .webm links.
              </small>
            </div>

            <div className="admin-field">
              <label>Custom thumbnail URL (optional)</label>
              <input
                name="thumbnailUrl"
                value={form.thumbnailUrl}
                onChange={update}
                placeholder="https://... (auto from YouTube if blank)"
                disabled={saving}
              />
            </div>
          </>
        )}

        {/* Duration + order */}
        <div className="admin-row">
          <div className="admin-field">
            <label>Duration</label>
            <input
              name="duration"
              value={form.duration}
              onChange={update}
              placeholder="2:14"
              maxLength={10}
              disabled={saving || extractingMeta}
            />
          </div>
          <div className="admin-field">
            <label>Display order</label>
            <input
              type="number"
              name="order"
              value={form.order}
              onChange={update}
              min={0}
              step={1}
              disabled={saving}
            />
          </div>
        </div>

        {/* Author */}
        <div className="admin-row">
          <div className="admin-field">
            <label>Author name</label>
            <input
              name="authorName"
              value={form.authorName}
              onChange={update}
              placeholder="e.g. Priya S."
              maxLength={80}
              disabled={saving}
            />
          </div>
          <div className="admin-field">
            <label>Author location</label>
            <input
              name="authorLocation"
              value={form.authorLocation}
              onChange={update}
              placeholder="Bangalore"
              maxLength={80}
              disabled={saving}
            />
          </div>
        </div>

        {/* Published */}
        <div className="admin-field admin-field-checkbox">
          <label className="admin-checkbox-label">
            <input
              type="checkbox"
              name="isPublished"
              checked={form.isPublished}
              onChange={update}
              disabled={saving}
            />
            <span>Published (visible on public page)</span>
          </label>
        </div>

        {/* Error */}
        {error && <div className="admin-form-error">{error}</div>}

        {/* Debug panel (dev only) */}
        {debugInfo && (
          <details className="admin-form-debug">
            <summary style={{ cursor: 'pointer', fontSize: '0.8rem', color: '#8a7c6a' }}>
              🔍 Show debug details
            </summary>
            <pre
              style={{
                background: '#1a120b',
                color: '#e6c87a',
                padding: '1rem',
                borderRadius: '8px',
                fontSize: '0.75rem',
                overflow: 'auto',
                maxHeight: '300px',
                marginTop: '0.5rem',
              }}
            >
              {debugInfo}
            </pre>
          </details>
        )}

        {/* Actions */}
        <div className="admin-form-actions">
          <Link to="/admin/videos" className="admin-secondary-btn">
            Cancel
          </Link>
          <button
            type="submit"
            className="admin-primary-btn"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" /> Saving…
              </>
            ) : isEdit ? (
              'Save changes'
            ) : (
              'Create video'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}