// Our own 32 apps, each known by its page (src/lib/ours-list.ts, read by ours() in src/lib/host.ts; 22 December 2026).
//
// Where the phone is, the age answer and reminders are only for our own apps with nothing of the AI's in them, and only those go
// without the mark "AI-made". A page is ours when it is on this list. So RUN THIS AFTER CHANGING A PAGE IN kit/models, and
// commit the list: npm run check fails until it is done. An older version of a page stays on the list, because apps made from
// it are on people's phones. The iPhone app carries each page without the line that names the apps it was measured against
// (vite.config.ts, nameless), so that one is on it too.
//
//   node scripts/ours.mjs             adds the pages as they are now (a few seconds)
//   node scripts/ours.mjs --history   and every version of them that git remembers (run once, 22 December 2026)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const file = 'src/lib/ours-list.ts';
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
process.env.VITE_NATIVE = '1'; // read by vite.config.ts as it starts
const phone = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { MODEL_IDS } = await server.ssrLoadModule('/src/lib/models.ts');
  const { modelIdOf } = await server.ssrLoadModule('/src/lib/tour.ts');
  const { printOf } = await server.ssrLoadModule('/src/lib/host.ts');
  const { OURS } = await server.ssrLoadModule('/src/lib/ours-list.ts');
  const list = {};
  let added = 0;
  for (const id of MODEL_IDS) {
    const page = `kit/models/${id}.html`;
    const pages = process.argv.includes('--history')
      ? git('log', '--reverse', '--format=%H', '--', page).split('\n').filter(Boolean).flatMap((c) => { try { return [git('show', `${c}:${page}`)]; } catch { return []; } })
      : [];
    pages.push(readFileSync(join(root, page), 'utf8'), (await phone.ssrLoadModule(`/${page}?raw`)).default);
    const drawn = page.replace('.html', '-draw.html'); // its new look, only with ?draw=1 (kit/draw.py)
    if (existsSync(join(root, drawn))) pages.push(readFileSync(join(root, drawn), 'utf8'));
    const had = (OURS[id] || '').split(' ').filter(Boolean);
    const all = [...had];
    // An early version may have kept its things under another name: no phone would take it for this app.
    for (const p of pages) if (modelIdOf(p) === id && !all.includes(printOf(p))) all.push(printOf(p));
    added += all.length - had.length;
    list[id] = all.join(' ');
  }
  const text = `// Written by scripts/ours.mjs: do not change it by hand. The page of each of our own apps, and of every version of it that has been\n// in the app, by its short name (printOf in host.ts).\nexport const OURS: Record<string, string> = {\n${Object.entries(list).map(([id, all]) => `  ${id}: '${all}',`).join('\n')}\n};\n`;
  // What each says, line by line, for the read of a finished app on the server: a page that began as one of these is judged on what was
  // added to it (began, in supabase/functions/make/finished.ts). A line that has been ours stays on the list.
  const says = 'supabase/functions/make/ours-lines.ts';
  const { allWords, lineKey } = await server.ssrLoadModule('/supabase/functions/make/finished.ts');
  const { LINES } = await server.ssrLoadModule('/' + says).catch(() => ({ LINES: {} }));
  const keys = {};
  let more = 0;
  for (const id of MODEL_IDS) {
    const page = `kit/models/${id}.html`;
    const was = (LINES[id]?.all || '').match(/.{7}/g) || [];
    const [a, b] = [readFileSync(join(root, page), 'utf8'), (await phone.ssrLoadModule(`/${page}?raw`)).default].map((h) => allWords(h).text.split('\n').map(lineKey));
    const drawn = page.replace('.html', '-draw.html');
    const c = existsSync(join(root, drawn)) ? allWords(readFileSync(join(root, drawn), 'utf8')).text.split('\n').map(lineKey) : [];
    const all = [...new Set([...was, ...a, ...b, ...c])];
    const n = new Set(b).size; // as few as the iPhone's page has
    if (all.length !== was.length || LINES[id]?.n !== n) more += 1;
    keys[id] = { n, all: all.join('') };
  }
  if (more) writeFileSync(join(root, says), `// Written by scripts/ours.mjs: do not change it by hand. Every line that each of our own apps says, by the start of its SHA-256, and how many\n// different ones the page has today.\nexport const LINES: Record<string, { n: number; all: string }> = {\n${Object.entries(keys).map(([id, k]) => `  ${id}: { n: ${k.n}, all: '${k.all}' },`).join('\n')}\n};\n`);
  console.log(more ? `${says}: ${more} apps say something new. Commit it.` : `${says}: nothing to add.`);
  if (added) writeFileSync(join(root, file), text);
  console.log(added ? `${file}: ${added} added. Commit it.` : `${file}: nothing to add.`);
} finally {
  await server.close();
  await phone.close();
}
