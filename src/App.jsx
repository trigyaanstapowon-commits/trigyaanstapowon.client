import React, { useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Book from './pages/Book.jsx';
import Legal from './pages/Legal.jsx';

/* Public pages */
import Stories from './pages/Stories.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Blog from './pages/Blog.jsx';
import BlogPost from './pages/BlogPost.jsx';

/* Public widgets */
import BookingToast from './components/BookingToast.jsx';

/* Admin pages */
import AdminLogin from './pages/admin/Login.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminBookings from './pages/admin/Bookings.jsx';
import AdminVideos from './pages/admin/Videos.jsx';
import AdminVideoForm from './pages/admin/VideoForm.jsx';
import AdminBlogs from './pages/admin/Blogs.jsx';
import AdminBlogForm from './pages/admin/BlogForm.jsx';
import AdminUsers from './pages/admin/Admins.jsx';
import AdminUserForm from './pages/admin/AdminForm.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import ProtectedRoute from './components/admin/ProtectedRoute.jsx';

import { publicAnalytics } from './lib/adminApi';
import AdminSettings from './pages/admin/Settings.jsx';

import './App.css';

/* -------------------------------------------------------------------------- */
/*  META PIXEL TRACKING                                                        */
/* -------------------------------------------------------------------------- */

const PRODUCTION_META_PIXEL_ID = '1070343082147423';
const TEST_META_PIXEL_ID = import.meta.env.VITE_META_TEST_PIXEL_ID || '';

// Prevent duplicate initialization and PageView events in React StrictMode.
let initializedMetaPixelId = null;
let lastTrackedPageView = null;

function isProductionWebsite() {
  const hostname = window.location.hostname.toLowerCase();

  return (
    hostname === 'trigyaanstapowon.in' ||
    hostname === 'www.trigyaanstapowon.in'
  );
}

function getMetaPixelId() {
  // ✅ Production Pixel requires BOTH the production hostname AND a
  // production build.
  if (import.meta.env.PROD && isProductionWebsite()) {
    return PRODUCTION_META_PIXEL_ID;
  }

  // Testing environments must use a separate test Pixel.
  // If no test Pixel is configured, tracking is disabled.
  return TEST_META_PIXEL_ID.trim();
}

/* -------------------------------------------------------------------------- */
/*  FACEBOOK CLICK ID / FBC COOKIE                                             */
/* -------------------------------------------------------------------------- */

function readCookie(name) {
  try {
    const prefix = `${name}=`;
    const item = document.cookie
      .split('; ')
      .find((cookie) => cookie.startsWith(prefix));
    return item ? decodeURIComponent(item.slice(prefix.length)) : '';
  } catch {
    return '';
  }
}

function saveMetaClickId() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fbclid = params.get('fbclid');

    if (!fbclid) return;

    // If the existing _fbc already ends with the same fbclid,
    // don't overwrite it with a new timestamp — preserves the original
    // click time (which Meta uses for attribution window).
    const existingFbc = readCookie('_fbc');
    if (existingFbc && existingFbc.endsWith(`.${fbclid}`)) {
      return;
    }

    // Meta's _fbc cookie format:
    // fb.1.<timestamp in milliseconds>.<fbclid>
    const fbcValue = `fb.1.${Date.now()}.${fbclid}`;

    const expires = new Date(
      Date.now() + 90 * 24 * 60 * 60 * 1000
    );

    let cookie =
      `_fbc=${encodeURIComponent(fbcValue)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;

    if (window.location.protocol === 'https:') {
      cookie += '; Secure';
    }

    document.cookie = cookie;
  } catch (error) {
    console.warn(
      '[Meta Pixel] Could not save fbclid attribution:',
      error
    );
  }
}

/* -------------------------------------------------------------------------- */
/*  INITIALIZE META PIXEL                                                      */
/* -------------------------------------------------------------------------- */

function installMetaPixel(pixelId) {
  if (!pixelId || initializedMetaPixelId === pixelId) return;

  if (!window.fbq) {
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;

      n = f.fbq = function () {
        n.callMethod
          ? n.callMethod.apply(n, arguments)
          : n.queue.push(arguments);
      };

      if (!f._fbq) f._fbq = n;

      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];

      t = b.createElement(e);
      t.async = true;
      t.src = v;

      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(
      window,
      document,
      'script',
      'https://connect.facebook.net/en_US/fbevents.js'
    );
  }

  window.fbq('init', pixelId);

  initializedMetaPixelId = pixelId;
}

/* -------------------------------------------------------------------------- */
/*  META PIXEL COMPONENT                                                       */
/* -------------------------------------------------------------------------- */

function MetaPixel() {
  const { pathname } = useLocation();

  // Capture fbclid on every route change.
  useEffect(() => {
    saveMetaClickId();
  }, [pathname]);

  // Initialize the correct Pixel once.
  useEffect(() => {
    const pixelId = getMetaPixelId();

    if (!pixelId) {
      console.info(
        '[Meta Pixel] Disabled on this testing domain. Configure VITE_META_TEST_PIXEL_ID to enable test tracking.'
      );

      return;
    }

    installMetaPixel(pixelId);
  }, []);

  // Track public SPA route changes. Admin pages are excluded.
  useEffect(() => {
    if (pathname.startsWith('/admin')) return;

    const pixelId = getMetaPixelId();

    if (!pixelId || !window.fbq) return;

    if (initializedMetaPixelId !== pixelId) return;

    if (lastTrackedPageView === pathname) return;

    window.fbq('track', 'PageView');

    lastTrackedPageView = pathname;
  }, [pathname]);

  return null;
}

/* -------------------------------------------------------------------------- */
/*  PUBLIC WEBSITE VIEW TRACKER (for Admin Dashboard)                          */
/* -------------------------------------------------------------------------- */

let lastTrackedRoute = null;
let lastTrackedAt = 0;

function PageViewTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    // 1. Do not track admin routes
    if (pathname.startsWith('/admin')) return;

    // 2. Only track real production traffic (ignore localhost/preview)
    if (!import.meta.env.PROD || !isProductionWebsite()) return;

    // 3. Prevent StrictMode double-fires and aggressive double-clicks
    const now = Date.now();
    if (lastTrackedRoute === pathname && now - lastTrackedAt < 1000) {
      return;
    }
    lastTrackedRoute = pathname;
    lastTrackedAt = now;

    // 4. Send tracking request to backend.
    // Prefer navigator.sendBeacon so the request survives quick unloads,
    // fall back to publicAnalytics (axios) if beacon is unavailable.
    const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
    const url = `${API}/analytics/view`;
    const body = JSON.stringify({ path: pathname });

    try {
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        const blob = new Blob([body], { type: 'application/json' });
        const sent = navigator.sendBeacon(url, blob);

        // If beacon fails (e.g. blocked by browser), fall back to axios.
        if (!sent) {
          publicAnalytics.trackView(pathname).catch(() => {});
        }
      } else {
        publicAnalytics.trackView(pathname).catch(() => {});
      }
    } catch {
      publicAnalytics.trackView(pathname).catch(() => {});
    }
  }, [pathname]);

  return null;
}

/* -------------------------------------------------------------------------- */
/*  SCROLL TO TOP ON ROUTE CHANGE                                              */
/* -------------------------------------------------------------------------- */

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;

    window.scrollTo({
      top: 0,
      behavior: 'instant' in window ? 'instant' : 'auto',
    });
  }, [pathname]);

  return null;
}

/* -------------------------------------------------------------------------- */
/*  SECRET ADMIN SHORTCUT — Ctrl+Shift+A (Win) / Cmd+Shift+A (Mac)             */
/* -------------------------------------------------------------------------- */

function AdminShortcut() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handler = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'a'
      ) {
        e.preventDefault();

        if (window.location.pathname.startsWith('/admin')) return;

        navigate('/admin/login');
      }
    };

    window.addEventListener('keydown', handler);

    return () => window.removeEventListener('keydown', handler);
  }, [navigate, location.pathname]);

  return null;
}

/* -------------------------------------------------------------------------- */
/*  PUBLIC TOAST — hidden on admin routes                                      */
/* -------------------------------------------------------------------------- */

function PublicToast() {
  const { pathname } = useLocation();

  if (pathname.startsWith('/admin')) return null;

  return <BookingToast />;
}

/* -------------------------------------------------------------------------- */
/*  404 — NOT FOUND PAGE                                                       */
/* -------------------------------------------------------------------------- */

function NotFound() {
  return (
    <main className="notfound-page">
      <div className="notfound-container">
        <div className="eyebrow notfound-eyebrow">
          <span /> 404 · PAGE NOT FOUND
        </div>

        <h1 className="notfound-title">
          This path doesn’t exist.
          <br />
          <em>But another one might.</em>
        </h1>

        <p className="notfound-text">
          The page you were looking for may have moved, or the link may be
          incomplete. Return home to continue exploring the Trigyaans Tapowon
          method.
        </p>

        <div className="notfound-actions">
          <Link to="/" className="btn-home">
            Return home <i className="bi bi-arrow-up-right ms-2" />
          </Link>

          <Link to="/book" className="btn-book">
            Book a discovery call
          </Link>
        </div>

        <div className="notfound-links">
          <span>Or explore:</span>

          <Link to="/#method">The Method</Link>

          <span className="notfound-sep">·</span>

          <Link to="/#guide">Your Guide</Link>

          <span className="notfound-sep">·</span>

          <Link to="/#faq">FAQs</Link>
        </div>
      </div>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*  APP ROUTER                                                                 */
/* -------------------------------------------------------------------------- */

export default function App() {
  return (
    <>
      <MetaPixel />
      <PageViewTracker />
      <ScrollToTop />
      <AdminShortcut />
      <PublicToast />

      <Routes>
        {/* ============ PUBLIC ROUTES ============ */}

        <Route path="/" element={<Home />} />

        <Route path="/about" element={<About />} />

        <Route path="/book" element={<Book />} />

        <Route path="/stories" element={<Stories />} />

        <Route path="/contact" element={<Contact />} />

        <Route path="/blog" element={<Blog />} />

        <Route path="/blog/:slug" element={<BlogPost />} />

        <Route path="/privacy" element={<Legal type="privacy" />} />

        <Route path="/terms" element={<Legal type="terms" />} />

        <Route path="/refund" element={<Legal type="refund" />} />

        {/* ============ ADMIN LOGIN (public) ============ */}

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* ============ ADMIN PROTECTED ROUTES ============ */}

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminBookings />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Videos admin routes */}

        <Route
          path="/admin/videos"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminVideos />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/videos/new"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminVideoForm />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/videos/:id/edit"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminVideoForm />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* Blogs admin routes */}

        <Route
          path="/admin/blogs"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminBlogs />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/blogs/new"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminBlogForm />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/blogs/:id/edit"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminBlogForm />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        {/* ============ ADMIN USERS (superadmin only) ============ */}

        <Route
          path="/admin/admins"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminUsers />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/admins/new"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminUserForm />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/admins/:id/edit"
          element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminUserForm />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
         <Route
  path="/admin/settings"
  element={
    <ProtectedRoute>
      <AdminLayout>
        <AdminSettings />
      </AdminLayout>
    </ProtectedRoute>
  }
/>
        {/* ============ 404 ============ */}

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}