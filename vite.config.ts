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

export default defineConfig({
  base: './',
  plugins: [react(), ...(process.env.SINGLE ? [viteSingleFile()] : []), ...(preview ? [previewHtml()] : [])],
  resolve: preview ? { alias: { 'posthog-js': fileURLToPath(new URL('./src/lib/ph-stub.ts', import.meta.url)) } } : undefined,
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
