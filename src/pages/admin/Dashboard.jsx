import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  adminBookings,
  adminVideos,
  adminBlogs,
  adminAnalytics,
} from '../../lib/adminApi';
import './Admin.css';

function formatINR(paise) {
  return `₹${(paise / 100).toLocaleString('en-IN')}`;
}

function formatNumber(n) {
  return Number(n || 0).toLocaleString('en-IN');
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/* Build 7-day window using IST (Asia/Kolkata) date keys to match backend */
function buildFullWeek(rawData) {
  const days = [];
  const istOffset = 5.5 * 60 * 60 * 1000;
  const now = new Date(Date.now() + istOffset);

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const found = (rawData || []).find((x) => x._id === key);
    days.push({
      _id: key,
      count: found ? found.count : 0,
    });
  }
  return days;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [viewStats, setViewStats] = useState(null);
  const [videosCount, setVideosCount] = useState(null);
  const [blogsCount, setBlogsCount] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = () => {
    setLoading(true);
    setError('');

    Promise.allSettled([
      adminBookings.stats(),
      adminVideos.list(),
      adminBlogs.list(),
      adminBookings.list({ page: 1, limit: 5 }),
      adminAnalytics?.stats ? adminAnalytics.stats() : Promise.resolve(null),
    ])
      .then(([statsRes, videosRes, blogsRes, recentRes, viewsRes]) => {
        if (statsRes.status === 'fulfilled') {
          setStats(statsRes.value);
        } else {
          setError(
            statsRes.reason?.response?.data?.message ||
              'Failed to load dashboard stats.'
          );
        }

        if (videosRes.status === 'fulfilled') {
          setVideosCount(videosRes.value.items?.length || 0);
        }

        if (blogsRes.status === 'fulfilled') {
          setBlogsCount(blogsRes.value.items?.length || 0);
        }

        if (recentRes.status === 'fulfilled') {
          setRecentBookings(recentRes.value.items?.slice(0, 5) || []);
        }

        if (viewsRes.status === 'fulfilled' && viewsRes.value) {
          setViewStats(viewsRes.value);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Loading state ---------- */
  if (loading) {
    return (
      <div className="admin-dashboard">
        <section className="admin-stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="admin-stat-card"
              style={{ opacity: 0.5 }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: 'rgba(212, 175, 55, 0.15)',
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    height: 10,
                    width: '60%',
                    background: 'rgba(26, 18, 11, 0.08)',
                    borderRadius: 4,
                    marginBottom: 8,
                  }}
                />
                <div
                  style={{
                    height: 22,
                    width: '40%',
                    background: 'rgba(26, 18, 11, 0.1)',
                    borderRadius: 4,
                  }}
                />
              </div>
            </div>
          ))}
        </section>
        <div className="admin-empty">Loading dashboard…</div>
      </div>
    );
  }

  /* ---------- Error state ---------- */
  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="admin-empty admin-error">
          <p style={{ marginBottom: '1rem' }}>{error}</p>
          <button className="admin-primary-btn" onClick={loadAll}>
            <i className="bi bi-arrow-clockwise me-2" /> Retry
          </button>
        </div>
      </div>
    );
  }

  /* ---------- Build cards ---------- */
  const bookingCards = [
    {
      label: 'Total bookings',
      value: stats?.totalBookings ?? 0,
      icon: 'bi-calendar-check',
      tone: 'gold',
      link: '/admin/bookings',
    },
    {
      label: 'Paid',
      value: stats?.paidBookings ?? 0,
      icon: 'bi-check-circle',
      tone: 'green',
      link: '/admin/bookings',
    },
    {
      label: 'Pending',
      value: stats?.pendingBookings ?? 0,
      icon: 'bi-hourglass-split',
      tone: 'amber',
      link: '/admin/bookings',
    },
    {
      label: 'Failed',
      value: stats?.failedBookings ?? 0,
      icon: 'bi-x-circle',
      tone: 'red',
      link: '/admin/bookings',
    },
  ];

  const websiteViewCards = [
    {
      label: "Today's views",
      value: formatNumber(viewStats?.todayViews ?? 0),
      icon: 'bi-eye',
      tone: 'gold',
    },
    {
      label: 'Lifetime views',
      value: formatNumber(viewStats?.lifetimeViews ?? 0),
      icon: 'bi-graph-up-arrow',
      tone: 'green',
    },
    {
      label: 'Views — last 7 days',
      value: formatNumber(
        (viewStats?.last7Days || []).reduce((s, d) => s + (d.count || 0), 0)
      ),
      icon: 'bi-calendar-week',
      tone: 'amber',
    },
  ];

  const contentCards = [
    {
      label: 'Videos',
      value: videosCount ?? '—',
      icon: 'bi-camera-video',
      tone: 'gold',
      link: '/admin/videos',
    },
    {
      label: 'Blog posts',
      value: blogsCount ?? '—',
      icon: 'bi-journal-text',
      tone: 'gold',
      link: '/admin/blogs',
    },
  ];

  const week = buildFullWeek(stats?.last7Days || []);
  const maxCount = Math.max(1, ...week.map((d) => d.count));

  const viewWeek = buildFullWeek(viewStats?.last7Days || []);
  const maxViewCount = Math.max(1, ...viewWeek.map((d) => d.count));

  /* ---------- Render ---------- */
  return (
    <div className="admin-dashboard">
      {/* ====== BOOKING STATS ====== */}
      <section className="admin-stats-grid">
        {bookingCards.map((c) => (
          <Link
            to={c.link}
            className={`admin-stat-card tone-${c.tone}`}
            key={c.label}
            style={{ textDecoration: 'none' }}
          >
            <i className={`bi ${c.icon}`} aria-hidden="true" />
            <div>
              <p>{c.label}</p>
              <h2>{c.value}</h2>
            </div>
          </Link>
        ))}
      </section>

      {/* ====== REVENUE ====== */}
      <section className="admin-revenue-card">
        <div>
          <p>Total revenue (paid)</p>
          <h2>{formatINR(stats?.totalRevenuePaise ?? 0)}</h2>
          <small>
            From {stats?.paidBookings ?? 0} paid{' '}
            {stats?.paidBookings === 1 ? 'booking' : 'bookings'}
          </small>
        </div>
        <i className="bi bi-cash-coin" aria-hidden="true" />
      </section>

      {/* ====== WEBSITE VIEWS ====== */}
      <section style={{ marginTop: '1.75rem' }}>
        <h3
          style={{
            margin: '0 0 1rem',
            fontFamily: "'Fraunces', serif",
            fontSize: '1.2rem',
            color: '#1a120b',
          }}
        >
          Website views
        </h3>

        <div className="admin-stats-grid">
          {websiteViewCards.map((c) => (
            <div
              className={`admin-stat-card tone-${c.tone}`}
              key={c.label}
            >
              <i className={`bi ${c.icon}`} aria-hidden="true" />
              <div>
                <p>{c.label}</p>
                <h2>{c.value}</h2>
              </div>
            </div>
          ))}
        </div>

        <section className="admin-chart-card" style={{ marginTop: '1rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <h3 style={{ margin: 0 }}>Website views — last 7 days</h3>
            <span
              style={{
                fontSize: '0.8rem',
                color: '#8a7c6a',
                fontFamily: "'Manrope', sans-serif",
              }}
            >
              Total:{' '}
              {viewWeek.reduce((s, d) => s + d.count, 0)}
            </span>
          </div>

          <div className="admin-bar-chart">
            {viewWeek.map((d) => {
              const height = (d.count / maxViewCount) * 100;
              return (
                <div className="admin-bar" key={d._id}>
                  <div
                    className="admin-bar-fill"
                    style={{
                      height: `${Math.max(height, d.count > 0 ? 8 : 3)}%`,
                    }}
                  />
                  <span className="admin-bar-count">
                    {d.count > 0 ? d.count : ''}
                  </span>
                  <span className="admin-bar-label">
                    {new Date(d._id).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      timeZone: 'Asia/Kolkata',
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </section>

      {/* ====== CONTENT STATS ====== */}
      <section className="admin-stats-grid">
        {contentCards.map((c) => (
          <Link
            to={c.link}
            className={`admin-stat-card tone-${c.tone}`}
            key={c.label}
            style={{ textDecoration: 'none' }}
          >
            <i className={`bi ${c.icon}`} aria-hidden="true" />
            <div>
              <p>{c.label}</p>
              <h2>{c.value}</h2>
            </div>
          </Link>
        ))}
      </section>

      {/* ====== BOOKINGS CHART ====== */}
      <section className="admin-chart-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <h3 style={{ margin: 0 }}>Bookings — last 7 days</h3>
          <span
            style={{
              fontSize: '0.8rem',
              color: '#8a7c6a',
              fontFamily: "'Manrope', sans-serif",
            }}
          >
            Total: {week.reduce((s, d) => s + d.count, 0)}
          </span>
        </div>

        <div className="admin-bar-chart">
          {week.map((d) => {
            const height = (d.count / maxCount) * 100;
            return (
              <div className="admin-bar" key={d._id}>
                <div
                  className="admin-bar-fill"
                  style={{
                    height: `${Math.max(height, d.count > 0 ? 8 : 3)}%`,
                  }}
                />
                <span className="admin-bar-count">
                  {d.count > 0 ? d.count : ''}
                </span>
                <span className="admin-bar-label">
                  {new Date(d._id).toLocaleDateString('en-IN', {
                    weekday: 'short',
                    timeZone: 'Asia/Kolkata',
                  })}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ====== RECENT BOOKINGS ====== */}
      <section style={{ marginTop: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <h3
            style={{
              margin: 0,
              fontFamily: "'Fraunces', serif",
              fontSize: '1.2rem',
              color: '#1a120b',
            }}
          >
            Recent bookings
          </h3>
          <Link
            to="/admin/bookings"
            style={{
              fontSize: '0.85rem',
              color: '#b8941f',
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            View all →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="admin-empty">No bookings yet.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td>{b.name}</td>
                    <td>{b.email}</td>
                    <td>
                      <span
                        className={`admin-badge badge-${b.paymentStatus}`}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td>
                      {b.amountPaid ? formatINR(b.amountPaid) : '—'}
                    </td>
                    <td>{formatDate(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ====== QUICK ACTIONS ====== */}
      <section style={{ marginTop: '1.75rem' }}>
        <h3
          style={{
            margin: '0 0 1rem',
            fontFamily: "'Fraunces', serif",
            fontSize: '1.2rem',
            color: '#1a120b',
          }}
        >
          Quick actions
        </h3>

        <div className="admin-stats-grid">
          <Link
            to="/admin/videos/new"
            className="admin-stat-card tone-gold"
            style={{ textDecoration: 'none' }}
          >
            <i className="bi bi-plus-circle" aria-hidden="true" />
            <div>
              <p>Add</p>
              <h2 style={{ fontSize: '1.15rem' }}>New video</h2>
            </div>
          </Link>

          <Link
            to="/admin/blogs/new"
            className="admin-stat-card tone-gold"
            style={{ textDecoration: 'none' }}
          >
            <i className="bi bi-pencil-square" aria-hidden="true" />
            <div>
              <p>Write</p>
              <h2 style={{ fontSize: '1.15rem' }}>Blog post</h2>
            </div>
          </Link>

          <Link
            to="/admin/bookings"
            className="admin-stat-card tone-gold"
            style={{ textDecoration: 'none' }}
          >
            <i className="bi bi-list-check" aria-hidden="true" />
            <div>
              <p>Manage</p>
              <h2 style={{ fontSize: '1.15rem' }}>Bookings</h2>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}