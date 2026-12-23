import React, { useEffect, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { publicBlogs } from '../lib/adminApi';
import './BlogPost.css';

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

/* Render content with basic paragraph splitting */
function renderContent(content) {
  if (!content) return null;
  return content.split(/\n\n+/).map((para, i) => {
    const trimmed = para.trim();
    if (!trimmed) return null;

    // Heading detection (## or ### at start)
    if (trimmed.startsWith('### ')) {
      return <h3 key={i}>{trimmed.slice(4)}</h3>;
    }
    if (trimmed.startsWith('## ')) {
      return <h2 key={i}>{trimmed.slice(3)}</h2>;
    }
    if (trimmed.startsWith('# ')) {
      return <h2 key={i}>{trimmed.slice(2)}</h2>;
    }
    // Quote
    if (trimmed.startsWith('> ')) {
      return <blockquote key={i}>{trimmed.slice(2)}</blockquote>;
    }
    // List
    if (trimmed.startsWith('- ')) {
      const items = trimmed.split('\n').map((l) => l.replace(/^-\s*/, ''));
      return (
        <ul key={i}>
          {items.map((it, j) => (
            <li key={j}>{it}</li>
          ))}
        </ul>
      );
    }
    return <p key={i}>{trimmed}</p>;
  });
}

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    publicBlogs
      .get(slug)
      .then((data) => {
        setPost(data);
        return publicBlogs.related(slug);
      })
      .then((data) => setRelated(data.items || []))
      .catch(() => setError('Post not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (post) {
      document.title = `${post.title} · Trigyaans Tapowon`;
    }
    return () => {
      document.title = 'Trigyaans Tapowon';
    };
  }, [post]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="blog-post-page">
          <div className="blog-state">Loading post…</div>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !post) {
    return <Navigate to="/blog" replace />;
  }

  return (
    <>
      <Navbar />
      <main className="blog-post-page">
        {/* Cover */}
        {post.coverImage && (
          <div
            className="blog-post-cover"
            style={{ backgroundImage: `url(${post.coverImage})` }}
          />
        )}

        <article className="blog-post">
          <div className="container blog-post-container">
            <Link to="/blog" className="blog-back">
              <i className="bi bi-arrow-left" aria-hidden="true" /> Back to
              journal
            </Link>

            <header className="blog-post-header">
              <div className="blog-meta">
                <span className="blog-cat">{post.category}</span>
                <span className="blog-dot">·</span>
                <span>{formatDate(post.publishedAt)}</span>
                <span className="blog-dot">·</span>
                <span>{post.readTimeMinutes} min read</span>
              </div>
              <h1>{post.title}</h1>
              {post.excerpt && (
                <p className="blog-post-excerpt">{post.excerpt}</p>
              )}
              <div className="blog-post-author">
                <span className="blog-author-avatar">
                  {post.author?.charAt(0) || 'T'}
                </span>
                <span>
                  By <strong>{post.author}</strong>
                </span>
              </div>
            </header>

            <div className="blog-post-body">{renderContent(post.content)}</div>

            {post.tags && post.tags.length > 0 && (
              <div className="blog-post-tags">
                {post.tags.map((t) => (
                  <span className="blog-tag" key={t}>
                    #{t}
                  </span>
                ))}
              </div>
            )}

            <div className="blog-post-cta">
              <div>
                <h3>Ready to begin?</h3>
                <p>
                  Book a discovery call to explore whether the Trigyojas method
                  is right for you.
                </p>
              </div>
              <Link to="/book" className="blog-post-cta-btn">
                Book discovery call <i className="bi bi-arrow-up-right" />
              </Link>
            </div>
          </div>
        </article>

        {/* Related */}
        {related.length > 0 && (
          <section className="blog-related">
            <div className="container">
              <h2 className="blog-related-title">Continue reading</h2>
              <div className="blog-grid">
                {related.map((b) => (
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
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}