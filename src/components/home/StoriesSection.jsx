import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from '../SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import { publicVideos } from '../../lib/adminApi';
import { images, testimonials } from '../../data/siteContent.js';
import './StoriesSection.css';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '');
const STORY_IMAGES = [images.nature, images.bowl, images.method, images.hero];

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

// Derive a video MIME type from the URL (Cloudinary may serve mp4, webm, mov)
function guessVideoType(url) {
  const clean = (url || '').split('?')[0].toLowerCase();
  if (clean.endsWith('.webm')) return 'video/webm';
  if (clean.endsWith('.ogg')) return 'video/ogg';
  if (clean.endsWith('.mov')) return 'video/quicktime';
  return 'video/mp4';
}

export default function StoriesSection() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState(null);
  const [videoError, setVideoError] = useState(null); // { src, code }

  useEffect(() => {
    let cancelled = false;
    publicVideos
      .list()
      .then((data) => {
        if (!cancelled) setVideos((data.items || []).slice(0, 4));
      })
      .catch(() => {
        if (!cancelled) setVideos([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Close modal on Escape + lock scroll
  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e) => e.key === 'Escape' && setActiveVideo(null);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeVideo]);

  // Reset error state when a new video opens
  useEffect(() => {
    setVideoError(null);
  }, [activeVideo]);

  function thumb(v, i) {
    const raw = v.embed?.thumbnail || v.thumbnailUrl;
    if (raw) return resolveMedia(raw);
    return STORY_IMAGES[i % STORY_IMAGES.length];
  }

  function getVideoSrc(video) {
    const rawUrl = video.embed?.embedUrl || video.videoUrl;
    if (!rawUrl) return '';
    return resolveMedia(rawUrl);
  }

  function isFileVideo(v) {
    // If the backend tells us it's an uploaded file, or if there's no
    // embed provider but there is a videoUrl, treat it as a file.
    if (v.embed?.provider === 'file') return true;
    if (v.embed?.isExternal) return false;
    return Boolean(v.videoUrl && !v.embed?.provider);
  }

  function handlePlay(v) {
    if (v.embed?.isExternal) {
      window.open(v.embed.watchUrl || v.embed.embedUrl, '_blank', 'noopener');
    } else {
      setActiveVideo(v);
    }
  }

  return (
    <>
      <section className="section-pad stories-section" id="stories">
        <div className="container">
          <Reveal>
            <SectionHeading
              eyebrow="CLIENT EXPERIENCES"
              title="Stories, shared in their own words."
              text="Hear from people about their individual experiences. Results and perspectives differ from person to person."
            />
          </Reveal>

          {loading ? (
            <div className="stories-home-loading">Loading stories…</div>
          ) : videos.length > 0 ? (
            <div className="row g-4 mt-4">
              {videos.map((v, i) => (
                <div className="col-md-6 col-lg-3" key={v._id}>
                  <Reveal delay={i * 100}>
                    <button
                      className="video-card"
                      onClick={() => handlePlay(v)}
                      type="button"
                      aria-label={`Play video: ${v.title}`}
                    >
                      <div
                        className="video-placeholder"
                        style={{
                          backgroundImage: `linear-gradient(180deg, transparent 30%, rgba(26,18,11,.78) 100%), url(${thumb(v, i)})`,
                        }}
                      >
                        <span className="play-button">
                          <i className="bi bi-play-fill" aria-hidden="true" />
                        </span>
                        {v.duration && (
                          <small className="video-badge">{v.duration}</small>
                        )}
                      </div>
                      <div className="video-info">
                        <h3>{v.title}</h3>
                        {v.description && <p>{v.description}</p>}
                        {(v.authorName || v.authorLocation) && (
                          <small className="video-author">
                            {v.authorName}
                            {v.authorName && v.authorLocation && ' · '}
                            {v.authorLocation}
                          </small>
                        )}
                      </div>
                    </button>
                  </Reveal>
                </div>
              ))}
            </div>
          ) : (
            <div className="row g-4 mt-4">
              {testimonials.map((t, i) => (
                <div className="col-md-6 col-lg-3" key={t.title}>
                  <Reveal delay={i * 100}>
                    <div className="video-card">
                      <div
                        className="video-placeholder"
                        style={{
                          backgroundImage: `linear-gradient(180deg, transparent 30%, rgba(26,18,11,.78) 100%), url(${STORY_IMAGES[i]})`,
                        }}
                      >
                        <span className="play-button">
                          <i className="bi bi-play-fill" aria-hidden="true" />
                        </span>
                        <small className="video-badge">VIDEO COMING SOON</small>
                      </div>
                      <div className="video-info">
                        <h3>{t.title}</h3>
                        <p>{t.description}</p>
                      </div>
                    </div>
                  </Reveal>
                </div>
              ))}
            </div>
          )}

          <Reveal delay={200}>
            <div className="stories-home-cta">
              <Link to="/stories" className="btn-view-all-stories">
                View all stories
                <i className="bi bi-arrow-right ms-2" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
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
          <div className="story-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="story-modal-video">
              {isFileVideo(activeVideo) ? (
                videoError ? (
                  <div className="story-modal-video-error">
                    <i className="bi bi-exclamation-triangle" aria-hidden="true" />
                    <p>
                      This video could not be loaded
                      {videoError.code ? ` (code ${videoError.code})` : ''}.
                    </p>
                    <button
                      type="button"
                      className="story-modal-video-retry"
                      onClick={() =>
                        window.open(
                          videoError.src || getVideoSrc(activeVideo),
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
                    key={getVideoSrc(activeVideo)}
                    src={getVideoSrc(activeVideo)}
                    controls
                    autoPlay
                    playsInline
                    preload="metadata"
                    onError={(e) => {
                      const el = e.currentTarget;
                      setVideoError({
                        src: el?.currentSrc || getVideoSrc(activeVideo),
                        code: el?.error?.code || null,
                      });
                    }}
                    style={{ width: '100%', height: '100%', backgroundColor: '#000' }}
                  >
                    <source
                      src={getVideoSrc(activeVideo)}
                      type={guessVideoType(getVideoSrc(activeVideo))}
                    />
                    Your browser does not support the video tag.
                  </video>
                )
              ) : (
                <iframe
                  src={activeVideo.embed?.embedUrl || ''}
                  title={activeVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ width: '100%', height: '100%', border: 0 }}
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
    </>
  );
}