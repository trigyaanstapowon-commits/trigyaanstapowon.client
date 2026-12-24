import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'tt_admin_token';

/* =========================================================
   ADMIN API (requires JWT)
   ========================================================= */
const adminApi = axios.create({
  baseURL: `${API_BASE}/admin`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

/* Auto-attach token */
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* Auto-logout on 401 */
adminApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      if (!window.location.pathname.startsWith('/admin/login')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(err);
  }
);

/* =========================================================
   PUBLIC API (no auth required)
   ========================================================= */
export const publicApi = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

/* =========================================================
   AUTH
   ========================================================= */
export const adminAuth = {
  login: (email, password) =>
    adminApi.post('/login', { email, password }).then((r) => r.data),
  me: () => adminApi.get('/me').then((r) => r.data),
  token: {
    get: () => localStorage.getItem(TOKEN_KEY),
    set: (t) => localStorage.setItem(TOKEN_KEY, t),
    clear: () => localStorage.removeItem(TOKEN_KEY),
  },
};

/* =========================================================
   BOOKINGS (admin)
   ========================================================= */
export const adminBookings = {
  stats: () => adminApi.get('/stats').then((r) => r.data),
  list: (params = {}) =>
    adminApi.get('/bookings', { params }).then((r) => r.data),
  get: (id) => adminApi.get(`/bookings/${id}`).then((r) => r.data),
  update: (id, data) =>
    adminApi.patch(`/bookings/${id}`, data).then((r) => r.data),
  remove: (id) => adminApi.delete(`/bookings/${id}`).then((r) => r.data),
};

/* =========================================================
   WEBSITE ANALYTICS (admin)
   ========================================================= */
export const adminAnalytics = {
  stats: () => adminApi.get('/analytics/stats').then((r) => r.data),
};

/* =========================================================
   WEBSITE ANALYTICS (public)
   ========================================================= */
export const publicAnalytics = {
  trackView: (path) =>
    publicApi.post('/analytics/view', { path }).then((r) => r.data),
};

/* =========================================================
   VIDEOS (admin)
   ========================================================= */
export const adminVideos = {
  list: () => adminApi.get('/videos').then((r) => r.data),
  get: (id) => adminApi.get(`/videos/${id}`).then((r) => r.data),
  create: (data) => adminApi.post('/videos', data).then((r) => r.data),
  update: (id, data) =>
    adminApi.patch(`/videos/${id}`, data).then((r) => r.data),
  remove: (id) => adminApi.delete(`/videos/${id}`).then((r) => r.data),

  createMultipart: (formData, onProgress) =>
    adminApi
      .post('/videos', formData, {
        headers: { 'Content-Type': undefined },
        timeout: 300000,
        onUploadProgress: onProgress,
      })
      .then((r) => r.data),

  updateMultipart: (id, formData, onProgress) =>
    adminApi
      .patch(`/videos/${id}`, formData, {
        headers: { 'Content-Type': undefined },
        timeout: 300000,
        onUploadProgress: onProgress,
      })
      .then((r) => r.data),
};

/* =========================================================
   VIDEOS (public)
   ========================================================= */
export const publicVideos = {
  list: () => publicApi.get('/videos').then((r) => r.data),
  get: (id) => publicApi.get(`/videos/${id}`).then((r) => r.data),
};

/* =========================================================
   BLOGS (admin)
   ========================================================= */
export const adminBlogs = {
  list: (params = {}) =>
    adminApi.get('/blogs', { params }).then((r) => r.data),
  get: (id) => adminApi.get(`/blogs/${id}`).then((r) => r.data),
  create: (data) => adminApi.post('/blogs', data).then((r) => r.data),
  update: (id, data) =>
    adminApi.patch(`/blogs/${id}`, data).then((r) => r.data),
  remove: (id) => adminApi.delete(`/blogs/${id}`).then((r) => r.data),
};

/* =========================================================
   BLOGS (public)
   ========================================================= */
export const publicBlogs = {
  list: (params = {}) =>
    publicApi.get('/blogs', { params }).then((r) => r.data),
  get: (slug) => publicApi.get(`/blogs/${slug}`).then((r) => r.data),
  related: (slug) =>
    publicApi.get(`/blogs/${slug}/related`).then((r) => r.data),
};

/* =========================================================
   ADMIN USERS (superadmin only)
   ========================================================= */
export const adminUsers = {
  list: () => adminApi.get('/users').then((r) => r.data),
  get: (id) => adminApi.get(`/users/${id}`).then((r) => r.data),
  create: (data) => adminApi.post('/users', data).then((r) => r.data),
  update: (id, data) =>
    adminApi.patch(`/users/${id}`, data).then((r) => r.data),
  remove: (id) => adminApi.delete(`/users/${id}`).then((r) => r.data),
  resetPassword: (id, newPassword) =>
    adminApi
      .post(`/users/${id}/reset-password`, { newPassword })
      .then((r) => r.data),
};

/* =========================================================
   CONVENIENCE HELPERS
   ========================================================= */
export function getCurrentAdmin() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { _id: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}

/* =========================================================
   SITE SETTINGS (admin)
   ========================================================= */
export const adminSettings = {
  get: () => adminApi.get('/settings').then((r) => r.data),
  update: (data) => adminApi.patch('/settings', data).then((r) => r.data),
};

export function isSuperAdmin() {
  const current = getCurrentAdmin();
  return current?.role === 'superadmin';
}

export default adminApi;