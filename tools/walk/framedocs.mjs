// Builds the live frame copy (frameDoc, as AppFrame shows an app: the kit written in, under the strip) of each page given.
// Usage: node tools/walk/framedocs.mjs OUTDIR page.html...   (writes OUTDIR/<folder>__<name>)
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { createServer } from '/home/claude/everything-app/node_modules/vite/dist/node/index.js';
const root = '/home/claude/everything-app';
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { frameDoc } = await server.ssrLoadModule('/src/lib/make.ts');
const out = process.argv[2];
for (const f of process.argv.slice(3)) {
  // Opened on its own, host calls post to the page itself and come back empty, as on a phone with nothing saved.
  writeFileSync(`${out}/${basename(dirname(f))}__${basename(f)}`, frameDoc(readFileSync(f, 'utf8'), true, {}, null, null, null));
}
await server.close();
console.log('built', process.argv.length - 3);
