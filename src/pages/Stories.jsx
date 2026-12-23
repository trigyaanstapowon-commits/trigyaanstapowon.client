import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { publicVideos } from '../lib/adminApi';
import './Stories.css';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '');
const STORY_FALLBACK_IMAGES = [
  '/images/nature.jpg',
  '/images/bowl.jpg',
  '/images/method.jpg',
  '/images/hero.jpg',
];

// Resolve any media URL (absolute, protocol-relative, or relative-to-API)
function resolveMedia(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  if (url.startsWith('//')) return `https:${url}`;
  if (url.startsWith('/')) return `${API_BASE}${url}`;
  return `${API_BASE}/${url}`;
}

// Derive a video MIME type from the file extension (Cloudinary URLs usually end in .mp4)
function guessVideoType(url) {
  const clean = (url || '').split('?')[0].toLowerCase();
  if (clean.endsWith('.webm')) return 'video/webm';
  if (clean.endsWith('.ogg')) return 'video/ogg';
  if (clean.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
}

export default function Stories() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeVideo, setActiveVideo] = useState(null);
  const [videoError, setVideoError] = useState(null); // { src, code }

  useEffect(() => {
    let cancelled = false;
    publicVideos
      .list()
      .then((data) => {
        if (!cancelled) setVideos(data.items || []);
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load stories right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Close modal on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    if (activeVideo) {
      window.addEventListener('keydown', handler);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [activeVideo]);

  // Reset video error whenever a new video is opened
  useEffect(() => {
    setVideoError(null);
  }, [activeVideo]);

  const getThumb = (v, i) => {
    const raw = v.embed?.thumbnail || v.thumbnailUrl;
    if (raw) return resolveMedia(raw);
    return STORY_FALLBACK_IMAGES[i % STORY_FALLBACK_IMAGES.length];
  };

  const getVideoUrl = (v) => {
    if (!v?.embed) return '';
    if (v.embed.provider === 'file') {
      return resolveMedia(v.embed.embedUrl || v.embed.watchUrl);
    }
    // External providers (YouTube/Vimeo) → return embed URL as-is
    return v.embed.embedUrl || v.embed.watchUrl || '';
  };

  const isFileVideo = (v) => v?.embed?.provider === 'file';

  return (
    <>
      <Navbar />
      <main className="stories-page">
        <section className="stories-hero">
          <div className="stories-hero-bg" aria-hidden="true" />
          <div className="container">
            <div className="eyebrow">
              <span /> CLIENT EXPERIENCES
            </div>
            <h1>
              Stories, shared
              <br />
              <em>in their own words.</em>
            </h1>
            <p className="stories-lead">
              Hear from people about their individual experiences. Results and
              perspectives differ from person to person.
            </p>
          </div>
        </section>

        <section className="stories-grid-section">
          <div className="container">
            {loading && <div className="stories-state">Loading stories…</div>}
            {error && <div className="stories-state stories-error">{error}</div>}

            {!loading && !error && videos.length === 0 && (
              <div className="stories-state">
                <p>No stories published yet. Check back soon.</p>
              </div>
            )}

            {!loading && !error && videos.length > 0 && (
              <div className="stories-grid">
                {videos.map((v, i) => (
                  <button
                    key={v._id}
                    className="story-card"
                    onClick={() => setActiveVideo(v)}
                    aria-label={`Play video: ${v.title}`}
                  >
                    <div
                      className="story-thumb"
                      style={{
                        backgroundImage: `linear-gradient(180deg, transparent 30%, rgba(26,18,11,.85) 100%), url(${getThumb(v, i)})`,
                      }}
                    >
                      <span className="story-play">
                        <i className="bi bi-play-fill" aria-hidden="true" />
                      </span>
                      {v.duration && (
                        <span className="story-duration">{v.duration}</span>
                      )}
                    </div>
                    <div className="story-info">
                      <h3>{v.title}</h3>
                      {v.description && <p>{v.description}</p>}
                      {(v.authorName || v.authorLocation) && (
                        <small className="story-author">
                          {v.authorName}
                          {v.authorName && v.authorLocation && ' · '}
                          {v.authorLocation}
                        </small>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            <p className="stories-note">
              Individual experiences vary. No particular outcome is guaranteed.
              Testimonials are shared with permission.
            </p>

            <div className="stories-cta">
              <Link to="/book" className="btn-stories-cta">
                Book a discovery call <i className="bi bi-arrow-up-right ms-2" />
              </Link>
            </div>
          </div>
        </section>

        {/* Video Modal */}
        {activeVideo && (
          <div
            className="story-modal"
            onClick={() => setActiveVideo(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
          >
            <button
              className="story-modal-close"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
            <div
              className="story-modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="story-modal-video">
                {isFileVideo(activeVideo) ? (
                  videoError ? (
                    <div className="story-modal-video-error">
                      <i className="bi bi-exclamation-triangle" aria-hidden="true" />
                      <p>
                        This video could not be loaded
                        {videoError.code ? ` (code ${videoError.code})` : ''}.
                      </p>
                      <p className="story-modal-video-hint">
                        The video may have been removed or the storage bucket is
                        unreachable.
                      </p>
                      <button
                        type="button"
                        className="story-modal-video-retry"
                        onClick={() =>
                          window.open(
                            videoError.src || getVideoUrl(activeVideo),
                            '_blank',
                            'noopener,noreferrer'
                          )
                        }
                      >
                        Open video in new tab
                      </button>
                    </div>
                  ) : (
                    <video
                      key={getVideoUrl(activeVideo)}
                      src={getVideoUrl(activeVideo)}
                      controls
                      autoPlay
                      playsInline
                      preload="metadata"
                      onError={(e) => {
                        const el = e.currentTarget;
                        setVideoError({
                          src: el?.currentSrc || getVideoUrl(activeVideo),
                          code: el?.error?.code || null,
                        });
                      }}
                      style={{ width: '100%', height: '100%', background: '#000' }}
                    >
                      <source
                        src={getVideoUrl(activeVideo)}
                        type={guessVideoType(getVideoUrl(activeVideo))}
                      />
                      Your browser does not support the video tag.
                    </video>
                  )
                ) : (
                  <iframe
                    src={getVideoUrl(activeVideo)}
                    title={activeVideo.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
              <div className="story-modal-info">
                <h3>{activeVideo.title}</h3>
                {activeVideo.description && <p>{activeVideo.description}</p>}
                {(activeVideo.authorName || activeVideo.authorLocation) && (
                  <small>
                    {activeVideo.authorName}
                    {activeVideo.authorName && activeVideo.authorLocation && ' · '}
                    {activeVideo.authorLocation}
                  </small>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}