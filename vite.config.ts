import fs from 'fs';
import { execSync } from 'child_process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import federation from '@originjs/vite-plugin-federation';
import { CANONICAL_PORTS } from './shared/contracts/ports.constants';
import { buildLocalOrigin } from './shared/contracts/networkConfig.fp';

function loadCentralFrontendPublicEnv() {
  const filePath = path.resolve(__dirname, '../secrets/frontend-public.env');
  const vars = {};
  if (!fs.existsSync(filePath)) return vars;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (key.startsWith('VITE_')) {
      if (!process.env[key]) process.env[key] = val;
      vars[key] = process.env[key];
    }
  }
  return vars;
}

export default defineConfig(async ({ command }) => {
  loadCentralFrontendPublicEnv();
  const apiTarget = buildLocalOrigin('server', process.env.API_PORT);
  const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'));
  const appVersion: string = pkg.version || '0.0.0';
  let gitSha = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7);
  if (!gitSha) {
    try {
      gitSha = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    } catch {
      gitSha = 'unknown';
    }
  }
  const builtAt = new Date().toISOString();
  const apiUrl = process.env.VITE_API_URL || 'https://api.whitecaves.com';
  const plugins = [
    react(),
    {
      name: 'write-version-json',
      closeBundle() {
        const distDir = path.resolve(__dirname, 'dist');
        if (fs.existsSync(distDir)) {
          fs.writeFileSync(
            path.join(distDir, 'version.json'),
            JSON.stringify({ version: appVersion, commitSha: gitSha, builtAt, apiUrl }, null, 2)
          );
        }
      },
    },
  ];

  if (command === 'build') {
    plugins.push(
      federation({
        name: 'white_caves_host',
        filename: 'remoteEntry.js',
        exposes: {
          './OperationsDepartmentView': './src/pages/crm/OperationsDepartmentView.tsx',
          './FinanceDepartmentView': './src/pages/crm/FinanceDepartmentView.tsx',
        },
        shared: ['react', 'react-dom', 'react-router-dom', '@reduxjs/toolkit', 'react-redux'],
      })
    );
    try {
      const { visualizer } = await import('rollup-plugin-visualizer');
      plugins.push(
        visualizer({
          filename: 'dist/stats.html',
          gzipSize: true,
          brotliSize: true,
          open: false,
        })
      );
    } catch (e) {
      console.warn('rollup-plugin-visualizer not available; continuing without visualizer');
    }

    try {
      const { VitePWA } = await import('vite-plugin-pwa');
      plugins.push(
        VitePWA({
          // Don't auto-inject registration script — registerServiceWorker.ts handles it
          injectRegister: null,
          // Auto-update: the new SW takes over without a prompt on next navigation
          registerType: 'autoUpdate',
          // Let the plugin generate the SW using Workbox (generateSW strategy)
          strategies: 'generateSW',
          workbox: {
            // Increase cache limit to accommodate large generated assets like stats.html
            maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,

            // Precache all static assets produced by the Vite build
            globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
            // Navigation fallback: serve offline.html when network is unreachable
            navigateFallback: '/offline.html',
            // Don't apply the navigation fallback for API and asset requests
            navigateFallbackDenylist: [/^\/api\//, /^\/favicon/, /^\/manifest/],
            // API responses can contain account-specific data; never persist or replay them offline.
            runtimeCaching: [
              {
                // Private originals, OAuth codes and review mutations must never enter caches or replay queues.
                urlPattern: /^https?:\/\/[^/]+\/api\/henry\/(?:drive|documents)(?:\/|$)/,
                method: 'GET',
                handler: 'NetworkOnly',
              },

              {
                urlPattern: /^https?:\/\/[^/]+\/api\/henry\/(?:drive|documents)(?:\/|$)/,
                method: 'POST',
                handler: 'NetworkOnly',
              },
              {
                urlPattern: /^https?:\/\/[^/]+\/api\/henry\/(?:drive|documents)(?:\/|$)/,
                method: 'PATCH',
                handler: 'NetworkOnly',
              },
              {
                urlPattern: /^https?:\/\/[^/]+\/api\/henry\/(?:drive|documents)(?:\/|$)/,
                method: 'DELETE',
                handler: 'NetworkOnly',
              },
              {
                urlPattern: /^https?:\/\/[^/]+\/api\/.*$/,
                method: 'GET',
                handler: 'NetworkOnly',
              },
              {
                urlPattern: /^https?:\/\/[^/]+\/api\/.*$/,
                method: 'POST',
                handler: 'NetworkOnly',
              },
              {
                urlPattern: /^https?:\/\/[^/]+\/api\/.*$/,
                method: 'PUT',
                handler: 'NetworkOnly',
              },
              {
                urlPattern: /^https?:\/\/[^/]+\/api\/.*$/,
                method: 'PATCH',
                handler: 'NetworkOnly',
              },
              {
                urlPattern: /^https?:\/\/[^/]+\/api\/.*$/,
                method: 'DELETE',
                handler: 'NetworkOnly',
              },
              {
                // Cache static built assets
                urlPattern: /\/assets\/.*\.(?:js|css|woff2?|png|svg|webp)$/i,
                handler: 'CacheFirst',
                options: {
                  cacheName: 'static-assets',
                  expiration: { maxEntries: 200, maxAgeSeconds: 604800 },
                  cacheableResponse: { statuses: [0, 200] },
                },
              },
              {
                // Cache images (cache first, 7 days)
                urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
                handler: 'CacheFirst',
                options: {
                  cacheName: 'images',
                  expiration: { maxEntries: 200, maxAgeSeconds: 604800 },
                  cacheableResponse: { statuses: [0, 200] },
                },
              },
            ],
            // Ignore dev service workers and vendor source maps
            ignoreURLParametersMatching: [/^utm_/, /^fbclid$/],
          },
          manifest: {
            name: 'White Caves Real Estate',
            short_name: 'White Caves',
            description: "Dubai's premier luxury real estate platform",
            start_url: '/',
            scope: '/',
            display: 'standalone',
            background_color: '#0a0a0f',
            theme_color: '#C9A84C',
            orientation: 'portrait-primary',
            categories: ['real estate', 'property', 'lifestyle'],
            icons: [
              {
                src: '/favicon.svg',
                sizes: 'any',
                type: 'image/svg+xml',
                purpose: 'any maskable',
              },
              {
                src: '/generated-icon.png',
                sizes: '512x512',
                type: 'image/png',
                purpose: 'any maskable',
              },
              {
                src: '/generated-icon.png',
                sizes: '192x192',
                type: 'image/png',
                purpose: 'any maskable',
              },
            ],
          },
          // Better URL handling for app-like navigation
          devOptions: {
            enabled: false,
          },
        })
      );
    } catch (error) {
      console.warn('vite-plugin-pwa not available; continuing without PWA plugin in dev/build');
    }
  }

  return {
    envDir: fs.existsSync('./secrets/.env') ? './secrets' : '.',
    plugins,
    base: '/',
    server: {
      host: '0.0.0.0',
      port: CANONICAL_PORTS.frontend,
      strictPort: true,
      allowedHosts: ['.localhost', 'localhost', '.whitecaves.com', 'whitecaves.com'],
      watch: {
        ignored: [
          '**/logs/**',
          '**/.git/**',
          '**/secrets/**',
          '**/.agents/**',
          '**/.cache/**',
          '**/.lighthouseci/**',
          '**/temp/**',
          '**/coverage/**',
          '**/dist/**',
          '**/playwright-report/**',
          '**/test-results/**',
          '**/data/**',
          '**/public/.agents/**',
          '**/.wwebjs_auth/**',
          '**/.wwebjs_cache/**',
          '**/.wwebjs_auth_backups/**',
          '**/*.log',
        ],
      },
      proxy: {
        '/socket.io': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
          configure: proxy => {
            const isBenignDisconnect = (err?: NodeJS.ErrnoException) =>
              err?.code === 'ECONNABORTED' || err?.code === 'ECONNRESET';

            proxy.on('error', (err: NodeJS.ErrnoException) => {
              if (isBenignDisconnect(err)) {
                return;
              }
            });
            proxy.on('proxyReqWs', (_proxyReq, _req, socket) => {
              socket.on('error', (err: NodeJS.ErrnoException) => {
                if (isBenignDisconnect(err)) {
                  return;
                }
                console.warn(
                  `[vite-proxy:/socket.io] ws socket error: ${err?.code || err?.message}`
                );
              });
            });
            proxy.on('open', proxySocket => {
              proxySocket.on('error', (err: NodeJS.ErrnoException) => {
                if (isBenignDisconnect(err)) {
                  return;
                }
                console.warn(
                  `[vite-proxy:/socket.io] upstream socket error: ${err?.code || err?.message}`
                );
              });
            });
            const origEmit = proxy.emit.bind(proxy);
            proxy.emit = (event, ...args) => {
              if (event === 'error') {
                const [err] = args as [
                  NodeJS.ErrnoException & { errors?: NodeJS.ErrnoException[] },
                ];
                const isTransient =
                  err &&
                  (err.code === 'ECONNABORTED' ||
                    err.code === 'ECONNRESET' ||
                    err.code === 'ECONNREFUSED' ||
                    err.name === 'AggregateError' ||
                    (Array.isArray(err.errors) &&
                      err.errors.some(e => e && e.code === 'ECONNREFUSED')));
                if (isTransient) {
                  return true;
                }
              }
              return origEmit(event, ...args);
            };
          },
        },
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
          configure: proxy => {
            const isBenignDisconnect = (err?: NodeJS.ErrnoException) =>
              err?.code === 'ECONNABORTED' || err?.code === 'ECONNRESET';

            proxy.on('error', (err: NodeJS.ErrnoException) => {
              if (isBenignDisconnect(err)) {
                return;
              }
            });
            proxy.on('proxyReqWs', (_proxyReq, _req, socket) => {
              socket.on('error', (err: NodeJS.ErrnoException) => {
                if (isBenignDisconnect(err)) {
                  return;
                }
                console.warn(`[vite-proxy:/api] ws socket error: ${err?.code || err?.message}`);
              });
            });
            proxy.on('open', proxySocket => {
              proxySocket.on('error', (err: NodeJS.ErrnoException) => {
                if (isBenignDisconnect(err)) {
                  return;
                }
                console.warn(
                  `[vite-proxy:/api] upstream socket error: ${err?.code || err?.message}`
                );
              });
            });
            const origEmit = proxy.emit.bind(proxy);
            proxy.emit = (event, ...args) => {
              if (event === 'error') {
                const [err, _req, res] = args;
                if (err?.code === 'ECONNABORTED' || err?.code === 'ECONNRESET') {
                  return true;
                }
                const isConnRefused =
                  err &&
                  (err.code === 'ECONNREFUSED' ||
                    err.name === 'AggregateError' ||
                    (Array.isArray(err.errors) &&
                      err.errors.some(e => e && e.code === 'ECONNREFUSED')));
                if (isConnRefused) {
                  if (res && typeof res.writeHead === 'function' && !res.headersSent) {
                    res.writeHead(503, { 'Content-Type': 'application/json' });
                    res.end(
                      JSON.stringify({
                        success: false,
                        message: 'Backend server is starting up. Please wait a few moments...',
                        code: 'BACKEND_INITIALIZING',
                      })
                    );
                  }
                  return true;
                }
              }
              return origEmit(event, ...args);
            };
          },
        },
      },
    },
    resolve: {
      extensions: ['.mjs', '.ts', '.tsx', '.js', '.jsx', '.json'],
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@components': path.resolve(__dirname, 'src/components'),
        '@atoms': path.resolve(__dirname, 'src/components/atoms'),
        '@molecules': path.resolve(__dirname, 'src/components/molecules'),
        '@pages': path.resolve(__dirname, 'src/pages'),
        '@utils': path.resolve(__dirname, 'src/utils'),
        '@shared': path.resolve(__dirname, 'src/components/shared'),
        '@layouts': path.resolve(__dirname, 'src/layouts'),
        '@context': path.resolve(__dirname, 'src/context'),
        '@locales': path.resolve(__dirname, 'src/locales'),
        '@mocks': path.resolve(__dirname, 'src/mocks'),
        '@store': path.resolve(__dirname, 'src/store'),
        '@hooks': path.resolve(__dirname, 'src/hooks'),
        '@server': path.resolve(__dirname, 'server'),
      },
    },
    preview: {
      port: CANONICAL_PORTS.frontend,
      strictPort: true,
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: false,
      minify: 'esbuild',
      target: 'esnext',
      rollupOptions: {
        output: {
          // Disabled manualChunks to avoid css dependency recursion crash in Vite Module Federation
        },
      },
      chunkSizeWarningLimit: 1000,
      // Suppress esbuild CSS nesting warnings from styled-components output
      cssMinify: 'esbuild',
    },
    css: {
      devSourcemap: true,
    },
    esbuild: {
      logOverride: {
        'css-syntax-error': 'silent',
      },
    },
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
      __GIT_SHA__: JSON.stringify(gitSha),
      __BUILD_TIME__: JSON.stringify(builtAt),
    },
    optimizeDeps: {
      entries: ['index.html'],
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        '@reduxjs/toolkit',
        'react-redux',
        'lucide-react',
      ],
    },
  };
});
