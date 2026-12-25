// Four of our own apps with a first screen after a published one, to look at (?designs=3; 25 December 2026). Only their first screens change: everything
// they can do is the page in kit/models, which each of these is made from. The one Julian picks takes the model's place, and its lines here go.
//   node kit/next/make.mjs          writes kit/next/<id>.html          (--check: fails if one is not what the model gives today)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(here, f), 'utf8');
let bad = 0;
let made = 0;
for (const id of ['countdown', 'savings', 'focus', 'shopping']) {
  if (!existsSync(join(here, `${id}.mjs`))) continue;
  const { css, swaps, pin } = await import(`./${id}.mjs`);
  let page = read(`../models/${id}.html`);
  const swap = (from, to) => {
    const n = from instanceof RegExp ? (page.match(new RegExp(from.source, 'g')) || []).length : page.split(from).length - 1;
    if (n !== 1) throw new Error(`${id}: ${n} places say: ${String(from).slice(0, 90)}`);
    page = page.replace(from, () => to);
  };
  swap('data-kit="1"', 'data-kit="1" data-next="1"');
  if (pin) {
    const had = (page.match(/data-pin="([^"]*)"/) || [])[1] || '';
    const all = { ...Object.fromEntries(had.split(';').filter(Boolean).map((x) => x.split(':'))), ...pin };
    page = page.replace(/ data-pin="[^"]*"/, '').replace('data-kit="1"', `data-pin="${Object.entries(all).map((x) => x.join(':')).join(';')}" data-kit="1"`);
  }
  if (pin?.bg) page = page.replace(/(name="theme-color" content=")[^"]*/, `$1${pin.bg}`);
  for (const [a, b] of swaps) swap(a, b);
  const at = page.indexOf('</style>');
  page = page.slice(0, at) + '\n/* the first screen after a published one (kit/next) */\n' + css.trim() + '\n' + page.slice(at);
  if (!process.argv.includes('--check')) writeFileSync(join(here, `${id}.html`), page);
  else if (read(`${id}.html`) !== page) bad++, console.log(`kit/next/${id}.html is not what its model gives today: node kit/next/make.mjs`);
  made++;
}
if (bad) process.exit(1);
console.log(`kit/next: ${made} first screens`);
