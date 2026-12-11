import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { pagesSeo } from './src/seo/siteSeo.js'
import { legacyRedirects } from './src/seo/redirects.js'

// Preview the generated HTML and HTTP status codes, not Vite's SPA fallback.
const seoPreview = {
  name: 'seo-preview',
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url, 'http://localhost');
      const route = url.pathname;
      const canonical = route.length > 1 ? route.replace(/\/$/, '') : route;
      const redirect = legacyRedirects[canonical] || (route !== canonical ? canonical : null);
      if (redirect) {
        res.writeHead(301, { Location: redirect + url.search });
        return res.end();
      }
      if (pagesSeo[route]) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        if (route !== '/') req.url = `/_static${route}.html${url.search}`;
      } else {
        let filename;
        try { filename = path.resolve(server.config.preview.outDir || server.config.build.outDir, `.${decodeURIComponent(route)}`); }
        catch { res.statusCode = 400; return res.end(); }
        const dist = path.resolve(server.config.build.outDir);
        if (!filename.startsWith(dist + path.sep) || !fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache, must-revalidate' });
          fs.createReadStream(path.join(dist, '404.html')).pipe(res);
          return;
        }
      }
      next();
    });
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seoPreview],
  build: {
    // Improve chunk splitting
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'mui-vendor': ['@mui/material'],
          'gsap-vendor': ['gsap'],
        },
        // Simplified chunk naming to avoid issues
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash][extname]',
      },
    },
    // Increase chunk size warning limit slightly
    chunkSizeWarningLimit: 600,
    // Minify for production
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    // Enable source maps for better debugging
    sourcemap: false,
    // Target modern browsers
    target: 'es2015',
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', '@mui/material'],
    exclude: ['gsap'], // Lazy load GSAP
  },

  server: {
    allowedHosts: [
      "relaxation-unwrap-med-princess.trycloudflare.com"
    ]
  }
})
