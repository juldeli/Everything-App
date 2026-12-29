// Builds the look check's unseen copy of each page given (lintDoc in src/lib/lint.ts) into a folder, for tests/lint.py,
// and with --walk the tap check's (walkDoc in src/lib/walk.ts).
// With --many, the copy with 2,000 entries brought in (src/lib/many.ts), for tests/heavy.py.
// node scripts/lint-docs.mjs [--walk | --many] OUT_DIR page.html [page.html ...]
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
const many = args[0] === '--many';
const [out, ...pages] = walk || many ? args.slice(1) : args;
if (many) {
  const { manyDoc } = await server.ssrLoadModule('/src/lib/many.ts');
  const field = (id, type) => ({ id, label: id, type, need: true, hints: [] });
  for (const f of pages.splice(0)) writeFileSync(`${out}/${basename(f)}`, manyDoc(readFileSync(f, 'utf8'), [field('title', 'text'), field('artist', 'text'), field('date', 'date'), field('amount', 'number')]));
}
for (const f of pages) writeFileSync(`${out}/${basename(f)}`, (walk ? walkDoc : lintDoc)(readFileSync(f, 'utf8'), {}, null, null, null));
await server.close();
