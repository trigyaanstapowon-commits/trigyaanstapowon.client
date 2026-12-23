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

import './App.css';

/* -------------------------------------------------------------------------- */
/*  META PIXEL TRACKING                                                        */
/* -------------------------------------------------------------------------- */
function MetaPixel() {
  const { pathname } = useLocation();

  // Initialize the script once when the app loads
  useEffect(() => {
    if (window.fbq) return;
    
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

    // UPDATED PIXEL ID HERE
    window.fbq('init', '1070343082147423');
  }, []);

  // Track PageView on every route change (excluding admin routes)
  useEffect(() => {
    if (window.fbq && !pathname.startsWith('/admin')) {
      window.fbq('track', 'PageView');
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
      <MetaPixel />       {/* Meta Pixel Tracking */}
      <ScrollToTop />
      <AdminShortcut />   {/* Secret admin access — Ctrl+Shift+A */}
      <PublicToast />     {/* Social proof notifications */}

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

        {/* ============ 404 ============ */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}