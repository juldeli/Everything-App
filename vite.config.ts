import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// SINGLE=1 VITE_PREVIEW=1 packs everything into one HTML file for the private
// preview: no tracking library, no install links (they point at files a single
// page does not have), and a short description for search.
const preview = process.env.VITE_PREVIEW === '1';

const previewHtml = (): Plugin => ({
  name: 'preview-html',
  transformIndexHtml(html) {
    return html
      .replace(/^<!doctype html>/i, '<!DOCTYPE html>')
      .replace(/\s*<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g, '')
      .replace(
        '</title>',
        '</title>\n    <meta name="claude:search" content="A private preview of an app for making your own small tools by tapping buttons. You pick what you want, such as a calorie tracker, flashcards, a habit tracker, a to-do list or a daily brief, answer a few button questions, and the tool is built and kept on a home grid. Bright, phone-sized, one screen at a time." />',
      );
  },
});

// VITE_NATIVE=1 is the iPhone app (npm run build:ios, and the cloud build in .github/workflows/ios.yml, which runs vite
// itself). It holds nothing that is only for the web link or only for testing (22 December 2026: Apple allows nothing hidden
// or dormant). The switches a link can carry are left out by src/config.ts (LINK); this does the rest, and
// scripts/ios-check.mjs fails if any of it comes back.
const native = process.env.VITE_NATIVE === '1';
/** In public/ for the web link only: the two test pages, the script that keeps the link opening with no signal, and the two
 *  files a browser reads to put it on a home screen. The iPhone app carries its own pages and is installed already. And the films of
 *  the three first screens on trial (src/lib/first.ts), until one of them is chosen. */
const WEB_ONLY = ['try.html', 'looks.html', 'sw.js', 'manifest.webmanifest', 'manifest-ios.webmanifest', 'loops'];

const iphoneApp = (): Plugin => {
  let out = '';
  return {
    name: 'iphone-app',
    // Whatever reads the part of the address after the ? gets nothing, even code that forgot to go through LINK.
    config: () => ({ define: { 'location.search': '""' } }),
    configResolved(c) {
      out = resolve(c.root, c.build.outDir);
    },
    // The older builder (tools made by tapping) is the web link's. Its lists work themselves out as they load, which would keep
    // them in this app though nothing here reads them: a file of these that nothing uses is left out whole.
    transform: (code, id) => (/\/src\/(?:recipe|pieces)\/[\w-]+\.tsx?$/.test(id.split('?')[0]) ? { code, map: null, moduleSideEffects: false } : undefined),
    transformIndexHtml: (html) => html.replace(/\s*<link rel="manifest"[^>]*>/, ''),
    // Vite copies public/ before it writes the app, so by now they are there to take out. Only ever in a build.
    writeBundle() {
      for (const f of WEB_ONLY) rmSync(resolve(out, f), { force: true, recursive: true });
    },
  };
};

/** The tracking library. In the preview, a stand-in. In the iPhone app, its maker's own build that cannot fetch a script from
 *  their site: the usual one fetches its screen recorder, and Apple does not allow code that arrives after its review. */
const posthog = preview ? fileURLToPath(new URL('./src/lib/ph-stub.ts', import.meta.url)) : 'posthog-js/no-external';

export default defineConfig({
  base: './',
  plugins: [react(), ...(process.env.SINGLE ? [viteSingleFile()] : []), ...(preview ? [previewHtml()] : []), ...(native ? [iphoneApp()] : [])],
  resolve: preview ? { alias: { 'posthog-js': posthog } } : native ? { alias: [{ find: /^posthog-js$/, replacement: posthog }] } : undefined,
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
