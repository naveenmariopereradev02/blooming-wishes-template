import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * virtual:memories
 * ----------------
 * Reads every image inside /public/memories at dev/build time and exposes the
 * sorted file list as a module. This is what lets you "just drop photos in the
 * folder" without editing any code.
 */
function memoriesPlugin(): Plugin {
  const VIRTUAL_ID = 'virtual:memories';
  const RESOLVED_ID = '\0' + VIRTUAL_ID;
  const dir = path.resolve(__dirname, 'public/memories');
  const IMAGE_RE = /\.(jpe?g|png|webp|avif|gif)$/i;

  const listFiles = () =>
    fs.existsSync(dir)
      ? fs
          .readdirSync(dir)
          .filter((f) => IMAGE_RE.test(f) && !f.startsWith('.'))
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      : [];

  return {
    name: 'memories-folder',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
    },
    load(id) {
      if (id === RESOLVED_ID) return `export default ${JSON.stringify(listFiles())};`;
    },
    configureServer(server) {
      // Hot-reload the grid when you add / remove photos during `npm run dev`.
      server.watcher.add(dir);
      const refresh = (file: string) => {
        if (!file.startsWith(dir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh);
      server.watcher.on('unlink', refresh);
    },
  };
}

/**
 * Link-preview URLs must be absolute for WhatsApp / Instagram / Facebook.
 * Automatically detects Netlify (URL), Cloudflare Pages (CF_PAGES_URL),
 * or Vercel (VERCEL_PROJECT_PRODUCTION_URL), or override with VITE_SITE_URL.
 */
function siteUrlPlugin(): Plugin {
  return {
    name: 'site-url',
    transformIndexHtml(html) {
      const raw =
        process.env.VITE_SITE_URL ||
        process.env.URL ||
        process.env.CF_PAGES_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
          ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
          : process.env.VERCEL_URL
            ? `https://${process.env.VERCEL_URL}`
            : '');
      const siteUrl = raw.replace(/\/$/, '');
      return html.replace(/__SITE_URL__/g, siteUrl);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), memoriesPlugin(), siteUrlPlugin()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['framer-motion'],
        },
      },
    },
  },
});
