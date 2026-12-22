// Nothing hidden in the iPhone app (22 December 2026). Apple turns down an app with hidden or dormant features (its rules
// 2.3.1 and 2.5.19), and its upload machine turns down one with no privacy manifest, or one it cannot read.
//
// This builds the iPhone app's pages the way the cloud build does (VITE_NATIVE=1, vite.config.ts), into a folder of its
// own, looks at what came out, and fails, naming the file, when it finds:
//   - a switch read from an address, or kept for the tab. src/config.ts (LINK) is the one way in, and is not in this app
//   - words or keys that are only for testing: pretend buying, look links, the private preview
//   - a test page, something only the web link uses, or a file it does not know
//   - any of the self-test (tests/ios/selftest.*), here or in the pages that are about to go into the app
//   - a script or a style that comes from another site, at once or later
//   - no privacy manifest, one Apple would not accept, or one that is not in the app target of the Xcode project
//   - a permission text for something the app does not do, background location, or one that is missing
//   - a native lock that is gone (ios/App/App/Bridge.swift), Capacitor without its fix of August 2026, a build that would
//     load the app from an address, or a plug-in that swaps its code after Apple has seen it
//   - code, on the phone or on the server, that asks who is looking: a language, a country, a test shop, a reviewer
//   - anything of the way of making an app that this build does not use (DESIGN in src/config.ts). The app is built both ways, and
//     each must hold its own way and not a line of the other
//   - the name of another company's app, on a screen, in a note or in a list of words to match; one of our own 32 apps that would
//     not be known as ours without the line that names them; or any code that went out with the notes (vite.config.ts, nameless)
//
//   npm run check:ios    (about fifteen seconds; npm run build:ios runs it too)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { SourceMap } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build, createServer, parseAst } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const problems = [];
const waits = []; // what is on, and cannot work on a real iPhone yet

/* ---------- what the app may hold ---------- */

// Every file the built app may hold. A file that is new in public/ comes into the iPhone app by itself, so it is added
// here on purpose, or to WEB_ONLY in vite.config.ts if the iPhone app should not have it.
const KNOWN = [/^index\.html$/, /^(assets|fonts|gallery|kit3d)\/[^/]+$/, /^icon(-\d+)?\.(png|svg)$/, /^(privacy|support)\.html$/];
const NEVER = {
  'try.html': 'a test page',
  'looks.html': 'a test page',
  'sw.js': 'only for the web link',
  'manifest.webmanifest': 'only for the web link',
  'manifest-ios.webmanifest': 'only for the web link',
};

// What exists only for testing: words on screen, and the names things are kept under. None of it may be anywhere in the app.
// A switch that goes through LINK can still leave the screen it opens in the app, shut (src/config.ts says why), and this
// check cannot see that by itself: when a new switch has words or a key of its own, add them here.
const TEST_WORDS = ['Test only, nothing is charged', 'End the test plan', 'Test plan ended', 'Stay for half price', 'A test app', 'functions/v1/app-spike', 'Private preview'];
// The screen recorder is a file of its own on the web link (src/lib/track.ts). Nothing records the screen in this app.
const NO_FILE = /posthog-recorder/;
const TEST_KEYS = ['plan-demo', 'plan-demo-edits:', 'plan-demo-changes', 'plan-demo-full', 'plan-demo-note', 'plan-demo-keep', 'pay-demo', 'pay-demo-first', 'pay-v', 'pay-keep', 'runup', 'ask-each', 'feel-first', 'last-here'];

// What our own code (not a library's) must not do in this app. `names` picks out what is being read, for the message.
const near = /\.(?:get|has|says|kept)\(["'`]([\w-]{1,20})["'`]|\[\?&\]([\w-]{1,20})=/g;
const OURS = [
  { re: /\blocation\.search\b|\.searchParams\b|\bdocument\.(?:URL|documentURI)\b|\bnew URL\((?:window\.|document\.)?location\b/g, say: 'reads the address', names: near },
  { re: /\bsessionStorage\b(?:\.\w+\(\s*["'`]([\w-]+))?/g, say: 'keeps a switch for the tab' },
  // vite.config.ts hands this app an empty address, so a switch that did not go through LINK shows up as one of these.
  { re: /\bnew URLSearchParams\((?:""|''|``)\)|\/\[\?&\]\w+=/g, say: 'reads the address without going through LINK (src/config.ts)', names: near },
];

// Every address written in the app's code. A new one is added here on purpose: an app's lookups go through our own server
// (src/lib/net.ts), so no source of theirs may be here (row 1.8 of tests/launch.md).
const HOSTS = [
  /^wzlxbzkpatcvcgdozpmt\.supabase\.co$/, // our server
  /^(eu\.i|us\.i|us|app|www)?\.?posthog\.com$/, // the tracking library's own names; ours is eu.i (src/config.ts)
  /^juldeli\.github\.io$/, // the privacy and help pages
  /^(www|apps)\.apple\.com$/, /^www\.anthropic\.com$/, // pages a person can open
  ...[...readFileSync(join(root, 'src/lib/sources.ts'), 'utf8').matchAll(/ url: 'https:\/\/([^/']+)/g)].map((m) => new RegExp(`^${m[1].replace(/\./g, '\\.')}$`)), // the pages in Sources a person can open
  /^(www\.)?(w3|schema|json-schema|example)\.org$/, /^react\.dev$/, /^sentry\.io$/, /^yandex\.com$/, // names inside libraries, never opened
];

// Words and names of buying. While plans are off (PAY_LIVE in src/lib/plan.ts) the iPhone app holds none of it: a pay page that
// is there and never shows is the hidden kind of thing Apple turns away (22 December 2026). PAYS is what leaves each piece out.
const BUYING = ['Where did you find us?', 'Your plan', 'Restore purchases', 'try_end', 'pay_restore', 'pay_view', 'pay_buy', 'Your first app stays open', 'Keep it if you like it', 'It does not end your plan', 'free-tell', 'Not quite right?', 'What is not right?', 'This fix is free', 'try_fix', 'have_it', 'We have this one ready', 'Make my own version', 'own-version', 'plan-keep', 'No plan needed'];
const PLANS_ON = /export const PAY_LIVE = true;/.test(readFileSync(join(root, 'src/lib/plan.ts'), 'utf8'));
// A web address for each mini app (row 3.6). While that is off (APP_LINKS in src/config.ts) the app holds none of it: not its words, nor
// the name it is kept under, nor the three examples that the AI wrote.
const LINKS = ['Copy its link', 'Three examples made by the AI', 'This mini app is private.', 'Go to Ready now', 'app-link:', 'sample-1', 'appUrlOpen', 'Study Pond', 'Snail Races', 'Ride Diary'];
const LINKS_ON = /^export const APP_LINKS = true;$/m.test(readFileSync(join(root, 'src/config.ts'), 'utf8'));
// What is only for people who help test the web link: it is held on the phone there until they are asked, and here nobody is asked.
const HELPING = ['keep-held', 'Help make Everything better?'];
// Other companies' apps and services (rows 4.3 and 9.4 of tests/launch.md). A name that is also an everyday word ("Calm", "Things",
// "Forest") cannot be told from the word, so it is not here. ANY is matched whatever the capitals: that is how people type them.
const ANY = "quizlet|brainscape|algoapp|goodreads|bookly|storygraph|bookmory|ynab|spendee|cal ai|myfitnesspal|yazio|noom|lifesum|gohenry|rooster money|chorsee|smoresup|s'moresup|bodyfast|fastic|study bunny|focus keeper|thegrint|18birdies|golfshot|hole19|swingu|habitkit|habitify|smartwod|daylio|dailybean|five minute journal|recime|mealpreppro|mealime|headspace|insight timer|timebloc|tiimo|babycentre|quittr|sober time|couch to 5k|runna|strava|runkeeper|nike run|moneybox|anylist|listonic|skinsort|skin bliss|acnetrack|feelinmyskin|sleep cycle|shuteye|sleepwatch|splitwise|tricount|splitser|kittysplit|subee|todoist|microsoft to do|ticktick|waterllama|waterminder|plant nanny|happy scale|hevy|fitbod|duolingo|babbel|netflix|spotify|google play|play store|airbnb|retro bowl|flappy bird|wordle|candy crush";
const CASED = 'Anki|Noji|Snoop|Lose It|Day One|Paprika|Joon|Runkeeper|Stardust|What to Expect|I Am Sober|Smoke Free|Settle Up|Splid|Lego|PayPal|Our Groceries|Julian';
const NAMES = new RegExp(`(?<![\\w-])(?:${ANY})(?![\\w-])`, 'gi');
const NAMES_CASED = new RegExp(`(?<![\\w-])(?:${CASED})(?![\\w-])`, 'g');
// The two names in COMPANY in lib/first-words.ts are there to keep companies off the first screen.
const NAMED_FOR = { 'src/lib/first-words.ts': /^(?:netflix|spotify)$/i };

// A script or a style from another site. React makes script tags too, but only ones the app's own pages ask for.
const FOREIGN = [
  { re: /\b(?:import|importScripts|Worker|SharedWorker)\(\s*["'`](?:https?:)?\/\//g, say: 'loads code from another site' },
  { re: /https?:\/\/[^\s"'`<>\\]+\.m?js\b/g, say: 'holds the address of a script on another site' },
  { re: /createElement(?:NS)?\([^)]{0,60}["'`]script["'`]/g, say: 'can add a script to the page', not: /^node_modules\/react-dom\// },
  { re: /__PosthogExtensions__\.loadExternalDependency\s*=/g, say: 'can fetch scripts from the tracking company (vite.config.ts names the build that cannot)' },
];
const FOREIGN_TAG = /<(?:script\b[^>]*\bsrc|link\b(?=[^>]*\brel=["']?(?:stylesheet|preload|modulepreload))[^>]*\bhref)\s*=\s*["']?(?:https?:)?\/\/[^"'\s>]*/gi;

/* ---------- the built app ---------- */

/** Which of our files, and which line of it, a place in a built file was written in. */
function whereFrom(chunk, out) {
  const map = chunk.map ? new SourceMap(chunk.map) : null;
  const starts = [0];
  for (let i = chunk.code.indexOf('\n'); i >= 0; i = chunk.code.indexOf('\n', i + 1)) starts.push(i + 1);
  return (at) => {
    let line = 0;
    while (line + 1 < starts.length && starts[line + 1] <= at) line++;
    const e = map?.findEntry(line, at - starts[line]);
    if (!e?.originalSource) return { file: '', line: 0 };
    const file = relative(root, resolve(out, dirname(chunk.fileName), e.originalSource.split('?')[0]));
    return { file: file.replace(/^.*\/(?=node_modules\/)/, ''), line: e.originalLine + 1 };
  };
}

function lookAt(name, chunk, out) {
  const from = whereFrom(chunk, out);
  const found = new Map(); // one line for each file and fault, however often it does it
  const add = (at, say, what = '') => {
    const w = from(at);
    const key = (w.file || name) + '\n' + say;
    const f = found.get(key) || { file: w.file || name, built: name, say, lines: new Set(), what: new Set() };
    if (w.line) f.lines.add(w.line);
    for (const x of [what].flat()) if (x) f.what.add(x);
    found.set(key, f);
  };
  for (const r of OURS)
    for (const m of chunk.code.matchAll(r.re)) {
      const { file } = from(m.index);
      if (file.startsWith('node_modules/')) continue;
      // Putting the address back as it was (main.tsx) reads nothing from it.
      if (/location\.pathname\s*\+\s*$/.test(chunk.code.slice(Math.max(0, m.index - 40), m.index))) continue;
      // Which switch: the names read nearby, in the same file of ours.
      const at = Math.max(0, m.index - 160);
      const names = r.names ? [...chunk.code.slice(at, m.index + 420).matchAll(r.names)].filter((n) => from(at + n.index).file === file).map((n) => `?${n[1] || n[2]}=`) : m[1] ? [`"${m[1]}"`] : [];
      add(m.index, r.say, names);
    }
  const test = 'holds something only for testing';
  for (const w of TEST_WORDS) for (let i = chunk.code.indexOf(w); i >= 0; i = chunk.code.indexOf(w, i + 1)) add(i, test, `"${w}"`);
  // (Our own mini apps have plans of their own: a fasting plan, a running plan. Those are pages of the kit.)
  if (!PLANS_ON) for (const w of BUYING) for (let i = chunk.code.indexOf(w); i >= 0; i = chunk.code.indexOf(w, i + 1)) if (/^src\//.test(from(i).file)) add(i, 'holds a piece of buying while plans are off', `"${w}"`);
  // (The word for the shell's own message stands in its plug-in's file too, so only our files count.)
  if (!LINKS_ON) for (const w of LINKS) for (let i = chunk.code.indexOf(w); i >= 0; i = chunk.code.indexOf(w, i + 1)) if (/^(?:src|kit)\//.test(from(i).file)) add(i, 'holds a piece of the links to mini apps while they are off', `"${w}"`);
  for (const w of HELPING) for (let i = chunk.code.indexOf(w); i >= 0; i = chunk.code.indexOf(w, i + 1)) add(i, 'holds something only for people who help test the web link', `"${w}"`);
  for (const m of chunk.code.matchAll(/["'`]([a-z][a-z:-]{2,30})["'`]/g)) if (TEST_KEYS.includes(m[1])) add(m.index, test, `"${m[1]}"`);
  for (const r of FOREIGN) for (const m of chunk.code.matchAll(r.re)) if (!r.not?.test(from(m.index).file)) add(m.index, r.say, m[0].slice(0, 60));
  if (!name.endsWith('.html'))
    for (const re of [NAMES, NAMES_CASED])
      for (const m of chunk.code.matchAll(re)) {
        const { file } = from(m.index);
        if (!file.startsWith('node_modules/') && !NAMED_FOR[file]?.test(m[0])) add(m.index, "names another company's app, or a person", `"${m[0]}"`);
      }
  for (const m of chunk.code.matchAll(FOREIGN_TAG)) add(m.index, 'has a script or a style from another site', m[0].slice(0, 80));
  for (const m of chunk.code.matchAll(/\bhttps?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) if (!HOSTS.some((h) => h.test(m[1].toLowerCase()))) add(m.index, 'holds an address this check does not know (HOSTS, in scripts/ios-check.mjs)', m[0].slice(0, 60));
  for (const f of found.values()) {
    const lines = [...f.lines].sort((a, b) => a - b).slice(0, 6).join(', ');
    const said = `${f.file}${lines ? ':' + lines : ''}${f.file === f.built ? '' : ` (in ${f.built})`} ${f.say}${f.what.size ? ': ' + [...f.what].join(', ') : ''}`;
    problems.push(said);
  }
}

/* ---------- one way of making an app, and nothing of the other (22 December 2026, rows 7.4 and 7.5 of tests/launch.md) ---------- */

// The AI writes an app as a page ('code'), or as a description that our own code draws ('plan'): DESIGN in src/config.ts, fixed when the
// app is built. Each way is known by what it asks our server for and says on the screen, and by the lines of ours that only it uses. A
// build has to hold all of its own (or this would be looking for something that has changed its name) and none of the other's.
const asks = (kind) => new RegExp('\\bkind:["\'`]' + kind + '["\'`]');
const WAYS = {
  code: {
    says: { 'a request to repair a page': asks('repair'), 'a request for edits': asks('edit'), 'a request to write a page': asks('build'), 'the edits themselves': /SEARCH/, 'words about a fault being fixed': /Fixing a fault/ },
    only: { 'src/lib/make.ts': ['applyEdits', 'editApp', 'fixLook', 'writeApp', 'designOf', 'joinApp', 'clearApp', 'carrySymbols'], 'src/lib/lint.ts': ['lintApp'] },
  },
  plan: {
    says: { 'a request for a description': asks('plan'), 'a request to change one': asks('replan'), 'a page drawn from one': /data-frame-is=/, 'words on the screen about its second try': /Putting the last parts right/ },
    only: { 'src/lib/plans.ts': ['writePlan', 'changePlan', 'clearPlan', 'lostNames'], 'src/lib/planapp.ts': ['pageFor', 'tones'], 'kit/plan/core.js': [''] },
  },
};
/** Every line of our own files that something in a built script came from. */
function ourLines(chunks, out) {
  const at = new Map([...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'].map((c, i) => [c, i]));
  const found = new Map();
  for (const c of chunks) {
    if (!c.map) continue;
    const names = c.map.sources.map((x) => relative(root, resolve(out, dirname(c.fileName), x.split('?')[0])));
    let [src, line] = [0, 0];
    for (const part of c.map.mappings.split(/[;,]/)) {
      const n = [];
      let [v, shift] = [0, 0];
      for (const d of part) {
        const b = at.get(d);
        v |= (b & 31) << shift;
        if (b & 32) shift += 5;
        else (n.push(v & 1 ? -(v >> 1) : v >> 1), (v = 0), (shift = 0));
      }
      if (n.length < 4) continue;
      src += n[1];
      line += n[2];
      if (!found.has(names[src])) found.set(names[src], new Set());
      found.get(names[src]).add(line + 1);
    }
  }
  return found;
}
/** The first and last line of a function of ours ('' is the whole file). */
function whereIs(file, name) {
  const text = readFileSync(join(root, file), 'utf8').split('\n');
  if (!name) return [1, text.length];
  const from = text.findIndex((l) => new RegExp(`^(?:export )?(?:async )?(?:function|const) ${name}\\b`).test(l));
  const to = text.findIndex((l, i) => i > from && /^[}\]]/.test(l));
  return from < 0 ? null : [from + 1, (/;\s*$/.test(text[from]) || to < 0 ? from : to) + 1];
}
function oneWay(design, chunks, out) {
  const code = chunks.map((c) => c.code).join('\n');
  const lines = ourLines(chunks, out);
  for (const [way, w] of Object.entries(WAYS)) {
    const mine = way === design;
    const say = (what, is) => is !== mine && problems.push(`built to make apps by ${design === 'plan' ? 'a description' : 'a page'}, the iPhone app ${mine ? 'has lost' : 'still holds'} ${what} (WAYS, in scripts/ios-check.mjs)`);
    for (const [what, re] of Object.entries(w.says)) say(what, re.test(code));
    for (const [file, names] of Object.entries(w.only))
      for (const name of names) {
        const span = whereIs(file, name);
        if (!span) problems.push(`${file} has no ${name} any more (WAYS, in scripts/ios-check.mjs)`);
        // Built the other way, planapp.ts is two lines that vite.config.ts puts in its place: those are not of the file.
        else say(`${name || 'anything'} of ${file}`, [...(lines.get(file) || [])].some((l) => l >= span[0] && l <= span[1]));
      }
  }
}

const files = (dir, at = '') => readdirSync(join(dir, at), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(dir, join(at, d.name)) : [join(at, d.name)]));

async function theApp(design) {
  process.env.VITE_NATIVE = '1';
  process.env.VITE_DESIGN = design;
  delete process.env.VITE_PREVIEW;
  delete process.env.SINGLE;
  const out = mkdtempSync(join(tmpdir(), 'ios-check-'));
  try {
    const made = await build({ root, logLevel: 'error', build: { outDir: out, emptyOutDir: true, sourcemap: 'hidden' } });
    const chunks = [made].flat().flatMap((o) => o.output).filter((o) => o.type === 'chunk');
    const all = files(out).filter((f) => !f.endsWith('.map'));
    theSelfTest(out, 'the iPhone app');
    oneWay(design, chunks, out);
    for (const f of all) {
      if (NEVER[f]) problems.push(`${f} is in the iPhone app: ${NEVER[f]}`);
      else if (NO_FILE.test(f)) problems.push(`${f} is in the iPhone app: nothing may record the screen there`);
      else if (!KNOWN.some((k) => k.test(f))) problems.push(`${f} is in the iPhone app, and this check does not know it (KNOWN, in scripts/ios-check.mjs)`);
    }
    for (const c of chunks) lookAt(c.fileName, c, out);
    for (const f of all.filter((x) => x.endsWith('.html') && !NEVER[x])) {
      const code = readFileSync(join(out, f), 'utf8');
      lookAt(f, { code }, out);
      for (const m of code.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)\s*=\s*"(?![a-z][a-z0-9+.-]*:|\/\/|#)([^"?#]+)/gi)) if (!existsSync(join(out, m[1]))) problems.push(`${f} asks for ${m[1]}, which is not in the iPhone app`);
    }
    const main = Buffer.from(chunks.find((c) => c.isEntry)?.code || '');
    const mb = all.reduce((n, f) => n + readFileSync(join(out, f)).length, 0) / 1e6;
    return { files: all.length, chunks: chunks.length, weighs: `${mb.toFixed(2)} MB, its main script ${Math.round(main.length / 1000).toLocaleString('en-GB')} KB (${Math.round(gzipSync(main).length / 1000)} KB packed)` };
  } finally {
    if (out.startsWith(join(tmpdir(), 'ios-check-'))) rmSync(out, { recursive: true, force: true });
  }
}

/* ---------- our own 32 apps, and what is written into every mini app ---------- */

/** Code without where each piece of it stands: the same for two scripts that differ only in their notes. */
const bones = (code) => JSON.stringify(parseAst(code.replace(/^\s*<script\b[^>]*>|<\/script>\s*$/gi, '')), (k, v) => (k === 'start' || k === 'end' || k === 'range' || k === 'loc' || k === 'raw' ? undefined : typeof v === 'bigint' ? String(v) : v));

/** Read twice, as the web link has them and as this app does, and compared. */
async function thePages() {
  const open = (o) => createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] }, ...o });
  process.env.VITE_NATIVE = '1'; // read by vite.config.ts as it starts
  const [web, app] = [await open({ configFile: false }), await open({})];
  try {
    const { MODEL_IDS } = await web.ssrLoadModule('/src/lib/models.ts');
    const { ours } = await web.ssrLoadModule('/src/lib/host.ts');
    const inApp = (await app.ssrLoadModule('/src/lib/host.ts')).forWhom;
    const raw = async (server, file) => String((await server.ssrLoadModule(`/${file}?raw`)).default);
    for (const id of MODEL_IDS) {
      const file = `kit/models/${id}.html`;
      const [a, b] = [readFileSync(join(root, file), 'utf8'), await raw(app, file)];
      if (/^MODEL:/m.test(b)) problems.push(`${file} still says which apps it was measured against`);
      // Row R60: here the baby app works out no centile, also once an extra has been put in it. tests/health.py, part growth, looks at the screens.
      if (id === 'baby') {
        const told = (page) => /<html\b[^>]* data-growth="plain"/.test(page);
        if (!told(inApp(b)) || !told(inApp(b.replace('</body>', '<p>An extra</p></body>')))) problems.push(`${file} would show a growth centile in this app (forWhom in src/lib/host.ts)`);
        const left = /centile|lines>|<lines|0\.3487|-2\.054|who-growth|growth charts are|girl or a boy/i.exec(b);
        if (left) problems.push(`${file} still holds what it takes to work out a growth centile, "${left[0]}" (withoutLines in vite.config.ts)`);
        if (!/centile/.test(a) || !/\/\*lines>\*\/[\s\S]*?\/\*<lines\*\//.test(a)) problems.push(`${file} has lost its growth charts, or the marks round them, on the web link`);
      }
      // Row R13: no fertile day is guessed here. A test somebody took is theirs to log.
      if (id === 'periods') {
        const left = /fertile|lines>|<lines|ovulation(?! (?:test|and pregnancy test))/i.exec(b);
        if (left) problems.push(`${file} still holds what it takes to guess a fertile day, "${left[0]}" (withoutLines in vite.config.ts)`);
        if (!/Fertile window/.test(a) || !/\/\*lines>\*\//.test(a)) problems.push(`${file} has lost its fertile window, or the marks round it, on the web link`);
      }
      if (!ours(b)) problems.push(`${file} is not known as ours in this app: run node scripts/ours.mjs and commit the list`);
      if (!['baby', 'periods'].includes(id) && a.replace(/\nMODEL:[^\n]*-->/, '\n-->').length - b.length > 160) problems.push(`${file} lost more than names on its way into this app`);
      for (const m of b.matchAll(/<script(?![^>]*\bjson)[^>]*>([\s\S]*?)<\/script>/gi)) try { parseAst(m[1]); } catch (e) { problems.push(`${file} no longer runs in this app: ${String(e.message).split('\n')[0]}`); }
    }
    const same = (what, a, b) => { try { if (bones(a) !== bones(b)) problems.push(`${what} is not the same code in this app: something went with its notes`); } catch (e) { problems.push(`${what} cannot be read: ${String(e.message).split('\n')[0]}`); } };
    for (const file of ['kit/v1/kit.js', 'kit/v1/depth.js', 'kit/plan/core.js', 'kit/plan/engine.js', 'src/lib/tour-run.js']) same(file, readFileSync(join(root, file), 'utf8'), await raw(app, file));
    for (const file of ['src/lib/laws.ts', 'src/lib/fussy.ts', 'src/lib/walk.ts', 'src/lib/lint.ts']) {
      const [a, b] = [await web.ssrLoadModule(`/${file}`), await app.ssrLoadModule(`/${file}`)];
      for (const k of Object.keys(a)) if (typeof a[k] === 'string' && /function/.test(a[k])) same(`${file}, ${k},`, a[k], b[k]);
    }
    return MODEL_IDS.length;
  } finally {
    await web.close();
    await app.close();
  }
}

/* ---------- the privacy manifest ---------- */

const MANIFEST = 'ios/App/App/PrivacyInfo.xcprivacy';
const PROJECT = 'ios/App/App.xcodeproj/project.pbxproj';
// The only values Apple takes (its pages on NSPrivacyCollectedDataType, ...Purposes and NSPrivacyAccessedAPIType, read on 22
// December 2026). Anything else, or a key left out, and the upload is turned down.
const DATA = 'Name EmailAddress PhoneNumber PhysicalAddress OtherUserContactInfo Health Fitness PaymentInfo CreditInfo OtherFinancialInfo PreciseLocation CoarseLocation SensitiveInfo Contacts EmailsOrTextMessages PhotosorVideos AudioData GameplayContent CustomerSupport OtherUserContent BrowsingHistory SearchHistory UserID DeviceID PurchaseHistory ProductInteraction AdvertisingData OtherUsageData CrashData PerformanceData OtherDiagnosticData EnvironmentScanning Hands Head OtherDataTypes'.split(' ');
const WHY = 'ThirdPartyAdvertising DeveloperAdvertising Analytics ProductPersonalization AppFunctionality Other'.split(' ');
const REASONS = {
  FileTimestamp: ['DDA9.1', 'C617.1', '3B52.1', '0A2A.1'],
  SystemBootTime: ['35F9.1', '8FFB.1', '3D61.1'],
  DiskSpace: ['85F4.1', 'E174.1', '7D9E.1', 'B728.1'],
  ActiveKeyboards: ['3EC4.1', '54BD.1'],
  UserDefaults: ['CA92.1', '1C8F.1', 'C56D.1', 'AC6B.1'],
};
// Calls we know the app makes and must give a reason for. The file plug-in (and the Swift library under it) reads when a file
// was made and changed, ships no manifest of its own, and asks for C617.1 in its README: files inside the app's own space.
const NEEDS = { '@capacitor/filesystem': 'FileTimestamp' };

function theManifest() {
  const bad = (t) => problems.push(`${MANIFEST} ${t}`);
  if (!existsSync(join(root, MANIFEST))) return void bad('is missing: Apple turns the upload down without it');
  let m;
  try {
    m = JSON.parse(execFileSync('python3', ['-I', '-c', 'import json,plistlib,sys; print(json.dumps(plistlib.load(open(sys.argv[1], "rb"))))', join(root, MANIFEST)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  } catch (e) {
    return void bad(`cannot be read: ${String(e.stderr || e.message).trim().split('\n').pop()}`);
  }
  const T = 'NSPrivacyCollectedDataType';
  const A = 'NSPrivacyAccessedAPIType';
  const list = (k) => (Array.isArray(m[k]) ? m[k] : (bad(`has no list called ${k}`), []));
  if (m.NSPrivacyTracking !== false) bad('must say NSPrivacyTracking is false: nothing here tracks people');
  // Left out altogether: uploads with an empty list have been turned down.
  if ('NSPrivacyTrackingDomains' in m) bad('has a list of tracking domains, and there are none');
  const types = list(T + 's');
  if (!types.length) bad('says no data is collected, and some is');
  const seen = new Set();
  for (const e of types) {
    const name = String(e[T] || '').replace(T, '');
    if (!String(e[T] || '').startsWith(T) || !DATA.includes(name)) bad(`has a data type Apple does not know: ${e[T]}`);
    if (seen.has(name)) bad(`says ${name} twice`);
    seen.add(name);
    if (typeof e[T + 'Linked'] !== 'boolean' || e[T + 'Tracking'] !== false) bad(`must say whether ${name} is linked to the person, and that it is not used to track them`);
    const why = e[T + 'Purposes'];
    if (!Array.isArray(why) || !why.length || why.some((w) => !WHY.includes(String(w).replace(T + 'Purpose', '')))) bad(`gives no purpose Apple knows for ${name}`);
  }
  const given = {};
  for (const e of list(A + 's')) {
    const kind = String(e[A] || '').replace('NSPrivacyAccessedAPICategory', '');
    const why = e[A + 'Reasons'];
    if (!REASONS[kind] || !Array.isArray(why) || !why.length || why.some((w) => !REASONS[kind].includes(w))) bad(`has a reason Apple does not know: ${e[A]} ${JSON.stringify(why)}`);
    given[kind] = why;
  }
  const uses = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies || {};
  for (const [plugin, kind] of Object.entries(NEEDS)) if (uses[plugin] && !given[kind]) bad(`gives no reason for ${kind}, which ${plugin} needs`);
  return types.length;
}

/** Is the manifest in the app target's resources (so that it ends up inside the app)? */
function theProject() {
  const p = readFileSync(join(root, PROJECT), 'utf8');
  const one = (re, from = p) => re.exec(from)?.[1];
  const ref = one(/^\t\t([0-9A-F]{24}) \/\*[^*]*\*\/ = \{isa = PBXFileReference;[^}]*\bpath = PrivacyInfo\.xcprivacy;/m);
  const file = ref && one(new RegExp(`^\\t\\t([0-9A-F]{24}) /\\*[^*]*\\*/ = \\{isa = PBXBuildFile; fileRef = ${ref}\\b`, 'm'));
  const app = one(/\/\* Begin PBXNativeTarget section \*\/([\s\S]*?)\/\* End PBXNativeTarget section \*\//) || '';
  const phase = one(/([0-9A-F]{24}) \/\* Resources \*\//, app);
  const inPhase = phase && one(new RegExp(`${phase} /\\* Resources \\*/ = \\{([\\s\\S]*?)\\n\\t\\t\\};`));
  const groups = one(/\/\* Begin PBXGroup section \*\/([\s\S]*?)\/\* End PBXGroup section \*\//) || '';
  if (!ref || !groups.includes(ref)) problems.push(`${PROJECT} does not know PrivacyInfo.xcprivacy, so Xcode leaves it out`);
  else if (!file || !inPhase?.includes(file)) problems.push(`${PROJECT} does not copy PrivacyInfo.xcprivacy into the app (the app target's Resources)`);
}

/* ---------- the self-test is never in a release (row 1.10 of tests/launch.md) ---------- */

// tests/ios/selftest.* is a hostile mini app and the page that judges it, built in the app's place by scripts/selftest-build.mjs and never into
// this folder. Its marks are looked for in the app as this check builds it, in what npm run build:ios and the cloud build have made, and
// in the copy of that inside the Xcode project, which is what a phone gets.
const SELFTEST = /seal-selftest|escape-result\.json|\bGOT OUT\b/;
function theSelfTest(dir, name) {
  if (!existsSync(dir)) return;
  for (const f of files(dir)) if (/selftest|escape/i.test(f) || (/\.(?:html|m?js|css|json|txt|map)$/.test(f) && SELFTEST.test(readFileSync(join(dir, f), 'utf8')))) problems.push(`${name}/${f} is the self-test, or holds some of it: it may never be in a release`);
}

/* ---------- what the iPhone app asks for, and its own locks ---------- */

const PLIST = 'ios/App/App/Info.plist';
const PLUTIL = (file) => JSON.parse(execFileSync('python3', ['-I', '-c', 'import json,plistlib,sys; print(json.dumps(plistlib.load(open(sys.argv[1], "rb"))))', file], { encoding: 'utf8' }));
// Every permission text the app has, and none it does not use (Apple's rules 5.1.1 and 2.5.4). None for the photo library: somebody
// who chooses a photo does it in Apple's own picker, which hands over that photo and asks for nothing (22 December 2026).
const ASKS = ['NSCameraUsageDescription', 'NSLocationWhenInUseUsageDescription'];

function thePhone() {
  const p = PLUTIL(join(root, PLIST));
  const bad = (t) => problems.push(`${PLIST} ${t}`);
  for (const k of Object.keys(p)) if (/UsageDescription$/.test(k) && !ASKS.includes(k)) bad(`asks for something the app does not do: ${k}`);
  for (const k of ASKS) if (!p[k]) bad(`has no words for ${k}`);
  if (p.UIBackgroundModes) bad(`runs in the background (${p.UIBackgroundModes}), and nothing here needs to`);
  if (p.NSAppTransportSecurity) bad('loosens the rule that everything goes over https');
  // Before iOS 16.4 a page cannot tell whether there was a real tap, and before 16.6 every answer from the phone counts as one for five
  // seconds, so "a mini app may dial only after a tap" would not be true there. Every iPhone that runs 16.0 can run 16.6.
  const oldest = [...readFileSync(join(root, 'ios/App/App.xcodeproj/project.pbxproj'), 'utf8').matchAll(/IPHONEOS_DEPLOYMENT_TARGET = ([\d.]+);/g)].map((m) => Number(m[1]));
  if (!oldest.length || oldest.some((v) => v < 16.6)) problems.push(`the Xcode project lets in iOS ${Math.min(...oldest)}: it needs 16.6, or a mini app could act without a tap`);

  // The locks a page cannot give itself. tests/ios/escape.html tries them; this only stops one being taken out unseen.
  const swift = readFileSync(join(root, 'ios/App/App/Bridge.swift'), 'utf8');
  const locks = { 'only our own page may talk to the phone': /guard message\.frameInfo\.isMainFrame else \{ return \}/, 'a frame goes to no address': /override func shouldOverrideLoad/, 'no live camera or microphone': /requestMediaCapturePermissionFor[\s\S]{0,400}?decisionHandler\(\.deny\)/, 'a page that stops answering is let go (SignOfLife.swift)': /SignOfLife\.shared\.listen\(to: web\)/ };
  for (const [what, re] of Object.entries(locks)) if (!re.test(swift)) problems.push(`ios/App/App/Bridge.swift has lost a lock: ${what}`);
  if (!/EverythingViewController\(\)/.test(readFileSync(join(root, 'ios/App/App/CapacitorView.swift'), 'utf8'))) problems.push('ios/App/App/CapacitorView.swift does not open our own web view, so none of its locks are on');

  // CVE-2026-103922: a frame could have the shell fetch any address for it. Fixed by a check that carries this name.
  const cap = join(root, 'node_modules/@capacitor/ios/Sources/Capacitor');
  const fixed = existsSync(cap) && files(cap).some((f) => f.endsWith('.swift') && readFileSync(join(cap, f), 'utf8').includes('httpInterceptorStartIdentifier'));
  if (!fixed) problems.push('node_modules/@capacitor/ios has no fix for CVE-2026-103922 (it should name httpInterceptorStartIdentifier): update Capacitor');

  // Links to mini apps: a free account cannot sign the right to them, so the project may ask for it only once they are on. And a
  // tapped link reaches our page only because the window hands it on (SceneDelegate.swift).
  const asks = /CODE_SIGN_ENTITLEMENTS/.test(readFileSync(join(root, PROJECT), 'utf8'));
  if (asks && !LINKS_ON) problems.push(`${PROJECT} asks Apple for something (CODE_SIGN_ENTITLEMENTS), and the links to mini apps are off (APP_LINKS in src/config.ts)`);
  if (LINKS_ON) {
    const window = readFileSync(join(root, 'ios/App/App/SceneDelegate.swift'), 'utf8');
    if (!/willConnectTo: session, options: connectionOptions\)/.test(window) || !/scene\(scene, continue: userActivity\)/.test(window)) problems.push('ios/App/App/SceneDelegate.swift does not hand a tapped link on to our page');
    if (!asks) waits.push(`${PROJECT} does not name App.entitlements yet (CODE_SIGN_ENTITLEMENTS)`);
    if (/TEAMNUMBER/.test(readFileSync(join(root, 'ios/links/apple-app-site-association'), 'utf8'))) waits.push('ios/links/apple-app-site-association has no team number yet');
  }

  const config = readFileSync(join(root, 'capacitor.config.ts'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  if (/\bserver\s*:/.test(config)) problems.push('capacitor.config.ts loads the app from an address: what Apple saw could be swapped for something else');
  if (!/CapacitorHttp:\s*\{\s*(?:disabled:\s*true|enabled:\s*false)/.test(config)) problems.push('capacitor.config.ts leaves CapacitorHttp on');
  const uses = Object.keys(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies || {});
  for (const u of uses) if (/live-?update|code-?push|capgo|appflow|capawesome.*update/i.test(u)) problems.push(`${u} swaps the app's code after Apple has seen it`);
}

/* ---------- the same for everybody (row 10.3 of tests/launch.md) ---------- */

// Nothing may behave differently for Apple, a reviewer, a country or a test shop. So no code of ours, on the phone, in the
// shell or on the server, may ask any of these; a new one is added to KNOWN_WHY with the reason, or it is a fault.
const WHO = [
  { re: /navigator\.(?:languages?|userLanguage)\b/g, say: 'asks which language the phone is in' },
  { re: /navigator\.(?:userAgent|platform|vendor|userAgentData)\b/g, say: 'asks what kind of phone or browser this is' },
  { re: /resolvedOptions\(\)|\bIntl\.Locale\b|\bLocale\.current\b|\bTimeZone\.current\b|\bNSLocale\b/g, say: 'asks where the phone is set to' },
  { re: /storefront|countryCode|cf-ipcountry|x-vercel-ip|x-country|accept-language|geoip(?!_disable)|ip-?country/gi, say: 'asks which country this is' },
  { re: /appStoreReceipt|sandboxReceipt|isTestFlight|testflight|environment\s*===?\s*["'`]sandbox|isSandbox/gi, say: 'asks whether this is a test shop or a test copy' },
  { re: /\b(?:is|for|if|when)?_?(?:apple)?_?review(?:er|ing)?(?:mode|_mode|Mode)\b|\bdemo_?account\b|\b17\.\d+\.\d+\.\d+\b/gi, say: 'looks for a reviewer' },
];
const KNOWN_WHY = {
  'src/lib/dictate.ts': /navigator\.language/, // speech is turned into words in the language they speak
  'src/lib/say.ts': /navigator\.language/, // and read out in it
  'src/lib/util.ts': /navigator\.(?:userAgent|platform)/, // the web link: how to put it on a home screen, iPhone or not
  'src/pieces/Brief.tsx': /countryCode/, // a town somebody typed is looked for in one country (the place's, not the person's)
  'supabase/functions/net/index.ts': /countryCode/, // the same
};
const LIVE = ['make', 'ai', 'net', 'keep', 'report', '_shared']; // the functions real people reach
function theSame() {
  const all = [
    ...files(join(root, 'src')).map((f) => 'src/' + f),
    ...LIVE.flatMap((d) => (existsSync(join(root, 'supabase/functions', d)) ? files(join(root, 'supabase/functions', d)).map((f) => `supabase/functions/${d}/${f}`) : [])),
    ...readdirSync(join(root, 'ios/App/App')).filter((f) => f.endsWith('.swift')).map((f) => 'ios/App/App/' + f),
  ].filter((f) => /\.(?:tsx?|m?js|swift)$/.test(f));
  for (const f of all) {
    const text = readFileSync(join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/(^|[^:"'`])\/\/.*$/gm, '$1');
    for (const w of WHO)
      for (const m of text.matchAll(w.re)) {
        if (KNOWN_WHY[f]?.test(m[0])) continue;
        problems.push(`${f}:${text.slice(0, m.index).split('\n').length} ${w.say} ("${m[0]}"): nothing may behave differently for Apple, a country or a test shop`);
      }
  }
  return all.length;
}

if (process.env.VITE_SELFTEST) problems.push('VITE_SELFTEST is set, which builds the self-test in place of the app');
for (const dir of ['dist-ios', 'ios/App/App/public']) theSelfTest(join(root, dir), dir);
const types = theManifest();
theProject();
thePhone();
const same = theSame();
// Both ways, one after the other. The one that is not the way this version is built is held to the same rules: it could be chosen tomorrow.
const app = await theApp('code');
const plan = await theApp('plan');
const pages = await thePages();
const all = [...new Set(problems)]; // a fault that is in both is one fault

if (all.length) {
  console.log(`The iPhone app holds things it should not, or lacks what it needs:\n  ${all.join('\n  ')}\n${all.length} problem${all.length === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log(`iPhone app: nothing hidden (${app.files} files, ${app.chunks} of them code). Privacy manifest: in the app, ${types} kinds of data, no tracking. ${ASKS.length} permission texts, no background, the locks and Capacitor's fix are in. ${same} files of code, on the phone and the server, and none asks who is looking. No other company is named: ${pages} apps of our own are in it without the line that names those they were measured against, and are still known as ours.
Built to make apps as pages: ${app.weighs}. As descriptions (VITE_DESIGN=plan): ${plan.weighs}. Each holds its own way and nothing of the other.`);
if (LINKS_ON) console.log(`Links to mini apps are on${waits.length ? `, and no link opens this app on a real iPhone yet:\n  ${waits.join('\n  ')}` : '.'}`);
