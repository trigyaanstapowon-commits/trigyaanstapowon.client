import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { publicBlogs } from '../lib/adminApi';
import './Blog.css';

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'practice', label: 'Practice' },
  { value: 'stories', label: 'Stories' },
  { value: 'insights', label: 'Insights' },
  { value: 'wellness', label: 'Wellness' },
];

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export default function Blog() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });

  useEffect(() => {
    setLoading(true);
    setError('');
    publicBlogs
      .list({ page, limit: 9, category })
      .then((data) => {
        setItems(data.items || []);
        setMeta({ total: data.total, totalPages: data.totalPages });
      })
      .catch(() => setError('Unable to load blog posts right now.'))
      .finally(() => setLoading(false));
  }, [page, category]);

  const [featured, ...rest] = items;

  return (
    <>
      <Navbar />
      <main className="blog-page">
        {/* Hero */}
        <section className="blog-hero">
          <div className="blog-hero-glow" aria-hidden="true" />
          <div className="container">
            <div className="eyebrow">
              <span /> FROM THE JOURNAL
            </div>
            <h1>
              Reflections on practice,
              <br />
              <em>presence, and change.</em>
            </h1>
            <p className="blog-hero-lead">
              Notes on consciousness, personal development, and the quiet work
              of returning to yourself.
            </p>
          </div>
        </section>

        {/* Filters */}
        <section className="blog-filters">
          <div className="container">
            <div className="blog-tabs">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  className={`blog-tab ${category === c.value ? 'active' : ''}`}
                  onClick={() => {
                    setCategory(c.value);
                    setPage(1);
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* List */}
        <section className="blog-list-section">
          <div className="container">
            {loading && <div className="blog-state">Loading posts…</div>}
            {error && <div className="blog-state blog-error">{error}</div>}

            {!loading && !error && items.length === 0 && (
              <div className="blog-state">
                <p>No posts published yet. Check back soon.</p>
              </div>
            )}

            {!loading && !error && featured && (
              <>
                {/* Featured post */}
                <Link to={`/blog/${featured.slug}`} className="blog-featured">
                  <div
                    className="blog-featured-image"
                    style={{
                      backgroundImage: featured.coverImage
                        ? `url(${featured.coverImage})`
                        : 'linear-gradient(135deg, #1a120b 0%, #120c07 100%)',
                    }}
                  >
                    <span className="blog-featured-badge">Featured</span>
                  </div>
                  <div className="blog-featured-body">
                    <div className="blog-meta">
                      <span className="blog-cat">{featured.category}</span>
                      <span className="blog-dot">·</span>
                      <span>{formatDate(featured.publishedAt)}</span>
                      <span className="blog-dot">·</span>
                      <span>{featured.readTimeMinutes} min read</span>
                    </div>
                    <h2>{featured.title}</h2>
                    {featured.excerpt && <p>{featured.excerpt}</p>}
                    <span className="blog-read-more">
                      Read the full piece
                      <i className="bi bi-arrow-right" aria-hidden="true" />
                    </span>
                  </div>
                </Link>

                {/* Rest of posts */}
                {rest.length > 0 && (
                  <div className="blog-grid">
                    {rest.map((b) => (
                      <Link
                        to={`/blog/${b.slug}`}
                        className="blog-card"
                        key={b._id}
                      >
                        <div
                          className="blog-card-image"
                          style={{
                            backgroundImage: b.coverImage
                              ? `url(${b.coverImage})`
                              : 'linear-gradient(135deg, #1a120b 0%, #120c07 100%)',
                          }}
                        />
                        <div className="blog-card-body">
                          <div className="blog-meta">
                            <span className="blog-cat">{b.category}</span>
                            <span className="blog-dot">·</span>
                            <span>{formatDate(b.publishedAt)}</span>
                          </div>
                          <h3>{b.title}</h3>
                          {b.excerpt && <p>{b.excerpt}</p>}
                          <span className="blog-read-more">
                            Read more
                            <i
                              className="bi bi-arrow-right"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {meta.totalPages > 1 && (
                  <div className="blog-pagination">
                    <button
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      ← Prev
                    </button>
                    <span>
                      Page {page} of {meta.totalPages} · {meta.total} posts
                    </span>
                    <button
                      disabled={page >= meta.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}