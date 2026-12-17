// Builds the look check's unseen copy of each page given (lintDoc in src/lib/lint.ts) into a folder, for tests/lint.py,
// and with --walk the tap check's (walkDoc in src/lib/walk.ts).
// node scripts/lint-docs.mjs [--walk] OUT_DIR page.html [page.html ...]
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { lintDoc } = await server.ssrLoadModule('/src/lib/lint.ts');
const { walkDoc } = await server.ssrLoadModule('/src/lib/walk.ts');
const args = process.argv.slice(2);
const walk = args[0] === '--walk';
const [out, ...pages] = walk ? args.slice(1) : args;
for (const f of pages) writeFileSync(`${out}/${basename(f)}`, (walk ? walkDoc : lintDoc)(readFileSync(f, 'utf8'), {}, null, null, null));
await server.close();
