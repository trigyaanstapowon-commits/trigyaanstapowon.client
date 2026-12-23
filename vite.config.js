import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,
    open: true,

    // Proxy all /api/* requests to the Express backend
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
        // Uncomment only if the backend returns an invalid host header
        // configure: (proxy) => {
        //   proxy.on('error', (err) => console.error('[proxy error]', err));
        // },
      },
    },
  },

  // Optional: preview server (used by `npm run preview`) also needs the proxy
  preview: {
    port: 4173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});