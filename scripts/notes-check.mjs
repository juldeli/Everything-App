// Is everything the review notes say in the iPhone app? (22 December 2026, row 10.5 of tests/launch.md.) Every button, number, age and source
// in the notes Apple gets is looked for in the app as it is built, so that a reviewer never looks for something that is not there.
//
//   NOTES=/some/file node scripts/notes-check.mjs        builds the iPhone app into a folder of its own and looks (about ten seconds)
//   NOTES=... BUILD=/a/build node scripts/notes-check.mjs    looks in a build there is already
//   VITE_DESIGN=plan NOTES=... node scripts/notes-check.mjs  the build that makes apps from descriptions
//
// The notes are kept outside this repository, which is public. Lines it reads, by how they start (any others are only looked through for
// blanks): "Buttons and words:", with ; between them and > for a way through screens; "Numbers:", with ; between them; "Sources:", with commas.
// It says which it could not find, and which [blanks] have not been filled in. It leaves with 1 when there is any of either.
//
// A number is not looked for as a figure ("32" is in every build somewhere): each has a line in NUMBERS below that works it out from the code the
// app is built from. A number the notes give and nothing here can work out is a fault too: add a line for it.
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const NOTES = process.env.NOTES && resolve(process.env.NOTES);
if (!NOTES || !existsSync(NOTES) || (NOTES + '/').startsWith(root)) {
  console.log(NOTES && existsSync(NOTES) ? 'The notes must not be inside this repository, which is public.' : 'Where are the notes? NOTES=/a/file node scripts/notes-check.mjs');
  process.exit(1);
}
const notes = readFileSync(NOTES, 'utf8').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
process.env.VITE_NATIVE = '1'; // read by vite.config.ts as it starts
const design = process.env.VITE_DESIGN === 'plan' ? 'plan' : 'code';

/* ---------- the build ---------- */
const files = (dir, at = '') => readdirSync(join(dir, at), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(dir, join(at, d.name)) : [join(at, d.name)]));
const out = process.env.BUILD ? resolve(process.env.BUILD) : mkdtempSync(join(tmpdir(), 'notes-check-'));
if (!process.env.BUILD) await build({ root, logLevel: 'error', build: { outDir: out, emptyOutDir: true } });
// What can be read in it: its scripts and pages, with every way of writing a curly mark made plain. Our own 32 apps are files of their own.
const clean = (t) => t.replace(/\\u2019|\\u2018|&rsquo;|&#0?39;|&#x27;|[\u2018\u2019]/gi, "'").replace(/\\u00a0|&nbsp;/gi, ' ');
const shell = clean(files(out).filter((f) => /\.(?:js|html)$/.test(f)).map((f) => readFileSync(join(out, f), 'utf8')).filter((t) => !/^(?:var|let|const)?[^<]{0,200}<!doctype html>(?:\\n|\s)*<!--/i.test(t)).join('\n')); // not those: "Your plan" in a running app is no way to a plan of ours
if (!process.env.BUILD) rmSync(out, { recursive: true, force: true });
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** 'whole': the very words of a button or a heading. 'inside': only within longer words. '': nowhere. */
const seen = (words) => (new RegExp(`["'\`>]\\s*${esc(words)}\\s*["'\`<]`).test(shell) ? 'whole' : new RegExp(`(?<![\\w])${esc(words)}(?![\\w])`).test(shell) ? 'inside' : '');

/** The nearest the app has, when only a capital or a hyphen is out. */
const nearly = (words) => new RegExp(`["'\`>]\\s*(${words.split(/[\s-]+/).map(esc).join('[\\s-]?')}(?: \\w+)?)\\s*["'\`<]`, 'i').exec(shell)?.[1] || '';

/* ---------- the code it is built from ---------- */
globalThis.location ||= { origin: 'http://127.0.0.1', pathname: '/', hash: '', search: '' };
const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const load = (f) => server.ssrLoadModule(f);
const { MODEL_IDS } = await load('/src/lib/models.ts');
const Plan = await load('/src/lib/plan.ts');
const Links = await load('/src/lib/match.ts').then(async (m) => ({ ...m, ...(await load('/src/lib/ideas.ts')), ...(await load('/src/lib/first-words.ts')) }));
const { LOOKUPS } = await load('/src/lib/widest.ts');
const listed = (name) => { for (const f of ['src/lib/match.ts', 'src/lib/links.ts', 'src/lib/rank.ts', 'src/screens/Ready.tsx', 'src/lib/ideas.ts', 'src/lib/kinds.ts']) { const m = existsSync(join(root, f)) && new RegExp(`const ${name}[^=]*=\\s*(?:new Set\\()?\\[([^\\]]*)\\]`).exec(readFileSync(join(root, f), 'utf8')); if (m) return [...m[1].matchAll(/'([a-z]+)'/g)].map((x) => x[1]); } return Links[name] ? [...Links[name]] : null; };
const under13 = listed('NOT_UNDER_13'), under18 = listed('NOT_UNDER_18');
const paid = Plan.PAY_LIVE ? '' : 'plans are switched off in this build (PAY_LIVE in src/lib/plan.ts), so nothing of them is in the app';
/** Each number the notes may give: how it is said there, and what it is in the code. */
const NUMBERS = [
  { re: /^(\d+) are built in$/, what: 'ready-made apps', is: () => MODEL_IDS.length },
  { re: /^Monthly up to (\d+)$/, what: 'apps with a monthly plan', is: () => Plan.HOLDS.month.apps, off: paid },
  { re: /^Yearly up to (\d+)$/, what: 'apps with a yearly plan', is: () => Plan.HOLDS.year.apps, off: paid },
  // How long the free days last is set in App Store Connect; what our own words and the test shop say is in the code.
  { re: /^(\d+)-day trial for new subscribers$/, what: 'free days', is: () => Number(/until: at \+ \(free \? (\d+)/.exec(readFileSync(join(root, 'src/lib/shop.ts'), 'utf8'))?.[1]), off: paid },
  { re: /^(one|\d+) made to try and one change$/, what: 'app and change before a plan', is: () => Plan.BEFORE.apps, off: paid },
  { re: /^(\d+) under 13$/, what: 'ready-made apps under 13', is: () => under13 && MODEL_IDS.filter((m) => !under13.includes(m)).length },
  { re: /^(\d+) at 13 to 17$/, what: 'ready-made apps at 13 to 17', is: () => under18 && MODEL_IDS.filter((m) => !under18.includes(m)).length },
];
await server.close();

/* ---------- the notes ---------- */
const problems = [], fine = [];
const line = (start) => notes.split('\n').filter((l) => l.trim().toLowerCase().startsWith(start)).map((l) => l.slice(l.indexOf(':') + 1).trim().replace(/\.$/, '')).join('; ');
const bits = (t, by) => t.split(by).map((x) => x.trim().replace(/^"(.*)"$/, '$1').replace(/\.$/, '')).filter(Boolean);
const buttons = line('buttons and words'), numbers = line('numbers'), sources = line('sources');
if (!buttons || !numbers || !sources) problems.push(`the notes have no line for ${[!buttons && 'buttons and words', !numbers && 'numbers', !sources && 'sources'].filter(Boolean).join(', ')}`);
for (const way of bits(buttons, /;/)) for (const words of bits(way, />/)) {
  const s = seen(words);
  if (s === 'whole') fine.push(`"${words}"`);
  else problems.push(`"${words}"${way === words ? '' : ` (in ${way})`} ${s ? 'is in the app only inside longer words: is that what they will see?'   : `is nowhere in the app${nearly(words) ? `, which says "${nearly(words)}"` : ''}${paid && /plan|restore/i.test(words) ? `: ${paid}` : ''}`}`);
}
const n = (w) => ({ one: 1, two: 2, three: 3 })[String(w).toLowerCase()] ?? Number(w);
for (const said of bits(numbers, /;/)) {
  const row = NUMBERS.find((x) => x.re.test(said));
  if (!row) { problems.push(`"${said}": nothing here works that number out. Add a line to NUMBERS in scripts/notes-check.mjs`); continue; }
  const is = row.is(), given = n(row.re.exec(said)[1]);
  if (is !== given) problems.push(`"${said}": the code has ${is ?? 'no such number'} (${row.what})`);
  else if (row.off) problems.push(`"${said}" is right in the code, and ${row.off}`);
  else fine.push(`"${said}"`);
}
// Ages in the notes, wherever they stand: the three the app asks for, by the words on its buttons.
for (const age of new Set(notes.match(/\b(?:18 or over|13 to 17|under 13)\b/gi) || [])) { const w = age[0].toUpperCase() + age.slice(1); if (seen(w) === 'whole') fine.push(`the age "${w}"`); else problems.push(`the age "${w}" is on no button`); }
// Each source by its name, or by the address it is asked at, in the list written into the app.
const named = Object.values(LOOKUPS).flatMap((l) => [l.by, ...l.at]).map((x) => x.toLowerCase());
for (const s of bits(sources, /,/)) { const w = s.toLowerCase(); if (named.some((x) => x.includes(w))) fine.push(s); else problems.push(`the source "${s}" is in no look-up of this app (src/lib/widest.ts)`); }
for (const by of new Set(Object.values(LOOKUPS).map((l) => l.by))) if (!bits(sources, /,/).some((s) => by.toLowerCase().includes(s.toLowerCase()) || Object.values(LOOKUPS).some((l) => l.by === by && l.at.some((h) => h.includes(s.toLowerCase()))))) problems.push(`the app asks ${by}, and the notes do not name it`);
for (const m of notes.matchAll(/\[[^\]\n]{1,80}\]/g)) problems.push(`not filled in: ${m[0]}`);

console.log(`The review notes against the iPhone app (built to make apps ${design === 'plan' ? 'from descriptions' : 'as pages'}). Found: ${fine.join('; ')}.`);
if (problems.length) console.log('\n' + problems.map((p) => '  - ' + p).join('\n'));
console.log(`\nreview notes: ${fine.length} found, ${problems.length} to put right`);
process.exit(problems.length ? 1 : 0);
