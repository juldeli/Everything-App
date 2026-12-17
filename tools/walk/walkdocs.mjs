// Builds the tap check's unseen copy (walkDoc) of every page given, for walk_run.py to open.
// Usage: node tools/walk/walkdocs.mjs OUTDIR page.html...
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { createServer } from '/home/claude/everything-app/node_modules/vite/dist/node/index.js';
const root = '/home/claude/everything-app';
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { walkDoc } = await server.ssrLoadModule('/src/lib/walk.ts');
const out = process.argv[2];
for (const f of process.argv.slice(3)) writeFileSync(`${out}/${basename(f)}`, walkDoc(readFileSync(f, 'utf8'), {}, null, null, null));
await server.close();
console.log('built', process.argv.length - 3);
