// Builds the look check's unseen copy (lintDoc) of every page given, for lint_run.py to open.
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { createServer } from '/home/claude/everything-app/node_modules/vite/dist/node/index.js';
const root = '/home/claude/everything-app';
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { lintDoc } = await server.ssrLoadModule('/src/lib/lint.ts');
const out = process.argv[2];
for (const f of process.argv.slice(3)) {
  const html = readFileSync(f, 'utf8');
  writeFileSync(`${out}/${basename(f)}`, lintDoc(html, {}, null, null, null));
}
await server.close();
console.log('built', process.argv.length - 3);
