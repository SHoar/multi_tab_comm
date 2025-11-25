import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'table_view',
      filename: 'remoteEntry.js',
      exposes: {
        './TableView': './src/components/TableView',
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: '^19.0.0',
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^19.0.0',
        },
      },
    }),
  ],
  resolve: {
    alias: {
      '@multi-tab-comm/message-bus': path.resolve(__dirname, '../../packages/message-bus/src'),
    },
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
  },
  server: {
    port: 3002,
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 3002,
    },
    // Strict port - don't try other ports
    strictPort: true,
  },
  // Base path - use VITE_BASE_PATH if set (for proxy mode), otherwise root
  base: process.env.VITE_BASE_PATH || '/',
  // Disable HMR in production builds
  define: {
    'import.meta.env.PROD': JSON.stringify(process.env.NODE_ENV === 'production'),
  },
});

