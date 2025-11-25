import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Proxy configuration for development
 * This allows both map-view and table-view to be served from the same origin
 * Run this with: vite --config vite.proxy.config.ts
 */
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/map-view': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/map-view/, ''),
      },
      '/table-view': {
        target: 'http://localhost:3002',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/table-view/, ''),
      },
    },
  },
});

