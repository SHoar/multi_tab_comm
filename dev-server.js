#!/usr/bin/env node

/**
 * Development proxy server
 * Runs both map-view and table-view dev servers and proxies them from the same origin
 * This allows BroadcastChannel to work in development
 */

import { createServer } from 'http';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROXY_PORT = 3000;
const MAP_VIEW_PORT = 3001;
const TABLE_VIEW_PORT = 3002;

// Start map-view dev server with base path for proxy mode
console.log('Starting map-view dev server on port', MAP_VIEW_PORT);
const mapViewProcess = spawn('npm', ['run', 'dev'], {
  cwd: join(__dirname, 'apps/map-view'),
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    VITE_BASE_PATH: '/map-view/',
  },
});

// Start table-view dev server with base path for proxy mode
console.log('Starting table-view dev server on port', TABLE_VIEW_PORT);
const tableViewProcess = spawn('npm', ['run', 'dev'], {
  cwd: join(__dirname, 'apps/table-view'),
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    VITE_BASE_PATH: '/table-view/',
  },
});

// Wait a bit for servers to start, then create proxy
setTimeout(() => {
  startProxyServer();
}, 3000);

function startProxyServer() {
  // Create map-view proxy middleware
  // Don't rewrite paths - Vite is configured with base: '/map-view/'
  // so it expects the full path including /map-view
  const mapViewProxy = createProxyMiddleware({
    target: `http://localhost:${MAP_VIEW_PORT}`,
    changeOrigin: true,
    ws: true,
    // Pass through the path as-is since Vite knows about /map-view/ base
    logLevel: 'warn',
  });

  // Create table-view proxy middleware
  // Don't rewrite paths - Vite is configured with base: '/table-view/'
  // so it expects the full path including /table-view
  const tableViewProxy = createProxyMiddleware({
    target: `http://localhost:${TABLE_VIEW_PORT}`,
    changeOrigin: true,
    ws: true,
    // Pass through the path as-is since Vite knows about /table-view/ base
    logLevel: 'warn',
  });

  // Create proxy server
  const server = createServer((req, res) => {
    const url = req.url || '/';
    const referer = req.headers.referer || '';

    // Determine which service to proxy to based on URL or referer
    let targetProxy = null;
    
    if (url.startsWith('/map-view')) {
      targetProxy = mapViewProxy;
    } else if (url.startsWith('/table-view')) {
      targetProxy = tableViewProxy;
    } else if (referer.includes('/map-view')) {
      // Asset requests from map-view context (e.g., /src/main.tsx)
      targetProxy = mapViewProxy;
    } else if (referer.includes('/table-view')) {
      // Asset requests from table-view context (e.g., /src/main.tsx)
      targetProxy = tableViewProxy;
    }

    if (targetProxy) {
      return targetProxy(req, res);
    }

    // Default: serve a simple index page
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Multi-Tab Communication Dev Server</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            a { display: block; margin: 20px 0; padding: 15px; background: #007bff; color: white; text-decoration: none; border-radius: 4px; }
            a:hover { background: #0056b3; }
          </style>
        </head>
        <body>
          <h1>Multi-Tab Communication Dev Server</h1>
          <p>Both services are available from the same origin:</p>
          <a href="/map-view">Map View</a>
          <a href="/table-view">Table View</a>
          <p><small>Open both links in separate tabs to test cross-tab communication</small></p>
        </body>
      </html>
    `);
  });

  // Handle WebSocket upgrades for HMR
  server.on('upgrade', (req, socket, head) => {
    const url = req.url || '/';

    if (url.startsWith('/map-view')) {
      mapViewProxy.upgrade(req, socket, head);
    } else if (url.startsWith('/table-view')) {
      tableViewProxy.upgrade(req, socket, head);
    } else {
      socket.destroy();
    }
  });

  server.listen(PROXY_PORT, () => {
    console.log(`\n✅ Proxy server running on http://localhost:${PROXY_PORT}`);
    console.log(`   Map View: http://localhost:${PROXY_PORT}/map-view`);
    console.log(`   Table View: http://localhost:${PROXY_PORT}/table-view`);
    console.log(`\nOpen both URLs in separate tabs to test cross-tab communication!\n`);
  });
}

// Cleanup on exit
process.on('SIGINT', () => {
  console.log('\nShutting down...');
  mapViewProcess.kill();
  tableViewProcess.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  mapViewProcess.kill();
  tableViewProcess.kill();
  process.exit(0);
});
