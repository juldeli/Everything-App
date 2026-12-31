// Are the two files that a link to a mini app needs on our website, and right? (31 December 2026; src/lib/links.ts, ios/links.)
//   node scripts/links-live.mjs
// Apple does not read our address itself: it asks through a store of its own (app-site-association.cdn-apple.com), which can be a day behind.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mine = readFileSync(join(root, 'ios/links/apple-app-site-association'), 'utf8');
const page = readFileSync(join(root, 'ios/links/index.html'), 'utf8');
const bad = [];
const same = (text) => JSON.stringify(JSON.parse(text)).replace(/"[A-Z0-9]{10}\.com\.juldeli/g, '"TEAMNUMBER.com.juldeli');
for (const [what, url] of [
  ['the file Apple reads', 'https://everythingapp.app/.well-known/apple-app-site-association'],
  ['the same, as Apple keeps it', 'https://app-site-association.cdn-apple.com/a/v1/everythingapp.app'],
]) {
  const r = await fetch(url, { redirect: 'manual' }).catch(() => null);
  const text = r?.status === 200 ? await r.text() : '';
  let right = false;
  try {
    right = same(text) === same(mine) && !/TEAMNUMBER/.test(text) && text.length < 128_000;
  } catch {} // not what it should be
  if (!right) bad.push(`${what} is not there, or not right (${r?.status || 'no answer'})`);
}
const r = await fetch('https://everythingapp.app/t/').catch(() => null);
// (Netlify puts a line of its own into every page.)
const plain = (t) => t.replace(/<script[^>]*\/\.netlify\/[^>]*><\/script>/g, '').replace(/\s+/g, ' ').trim();
if (r?.status !== 200 || plain(await r.text()) !== plain(page)) bad.push(`the page a link shows without the app is not there, or another one (${r?.status || 'no answer'})`);
console.log(bad.length ? bad.map((b) => 'NOT YET: ' + b).join('\n') : 'The links have all they need on our website.');
process.exit(bad.length ? 1 : 0);
