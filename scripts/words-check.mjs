// Every word a person can read in the iPhone app (row 9.4 of tests/launch.md, 22 December 2026).
//
// It builds the iPhone app the way scripts/ios-check.mjs does, takes every piece of text out of the finished files (our own
// screens and the 32 ready-made apps with their kit), and fails, naming the file and the line, when one of them holds:
//   - a word that makes Everything sound like an app builder, a store or a test version
//   - another company's app name
//   - an exclamation mark, a long dash or an emoji (the house rules for words)
// and when a note in what is written into a mini app (the kit, our 32 pages) names another company's app, or Julian: nobody reads
// those, but they are in the app's files, where Apple can (22 December 2026).
// Reading the finished app, not the source, is the point: what only the web link shows is not in it, and what a switch
// leaves in by mistake is.
//
//   node scripts/words-check.mjs            the check
//   node scripts/words-check.mjs --all      every line of text, for reading through by eye
//   node scripts/words-check.mjs --only=src/screens/Make.tsx,assets/books    the faults of those files
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { SourceMap } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, parseAst } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const ALL = process.argv.includes('--all');
// --only=src/screens/Make.tsx,assets/books: the faults of those files alone (the totals still count everything).
const ONLY = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);

/* ---------- what may not be said ---------- */

// Row 9.4 and the words file. Each has the words people would read it as; a word that is fine in another sense says so in `not`.
const BARRED = [
  { re: /\b(?:app|website|page) ?(?:builder|maker|generator)s?\b|\b(?:builder|maker|generator)s?\b/i, not: /\b(?:ice|coffee|difference|trouble|dress|book|noise|bodybuilder|money)[- ]?(?:maker|builder)s?\b/i },
  { re: /\binstall(?:s|ed|ing|ation)?\b/i },
  { re: /\bdownload(?:s|ed|ing)?\b/i },
  { re: /\b(?:app ?store|play ?store|\bstore)\b/i, not: /\bstore (?:cupboard|cupboards)\b|\b(?:grocery|corner|department|book|pet|hardware) stores?\b/i },
  { re: /\bpublish(?:es|ed|ing)?\b/i, not: /\bpublished (?:in|by)\b/i },
  { re: /\bexport(?:s|ed|ing)?\b/i },
  { re: /\bpreviews?\b/i },
  { re: /\b(?:lines? of )?code\b/i, not: /\b(?:post ?code|bar ?code|promo code|colou?r code|country code|dress code|highway code|sort code)s?\b/i },
  { re: /\biphone app\b/i },
  { re: /\bbeing written\b|\bbuilds? itself\b|\brewrite it\b|\bstart building\b|\bbeing built\b/i },
  // Our own screens on the way from a wish to the open app and to a change (22 December 2026, the first-time reviewer's walk): an app is made
  // there, never built, and nothing is counted in lines. An app of ours may build a workout, a habit or a timetable.
  { re: /\bbuil(?:d|ds|t|ding)\b|\blines? written\b|\blast line\b|\bwriting your app\b|\bwrit(?:e|es|ing|ten) (?:it|your app|the app)\b|\bapp is written\b/i, own: true },
  // Nothing on the way from a wish to the open app says that one of our own does it (Julian, 31 December 2026: "Why would we want them to know?").
  // The list for whoever says no to Claude, and our notes to Apple, go on saying what is there.
  { re: /\bwe have (this |that )?one ready\b|\balready have (this|that|one)\b|\b(ready-?made|pre-?made)\b|\bone of our own\b/i, own: true },
  { re: /\bbeta\b|\bbeing tested\b|\btest version\b|\bhelp test\b|\btestflight\b|\bcoming soon\b/i },
  { re: /\bapp library\b|\btrending\b|\bhand-?made\b/i },
  { re: /\bfor life\b|\bnever lose your apps\b|\bin your phone'?s backup\b|\byours to keep\b/i },
  { re: /\bjulian\b/i },
  // Another company's own line or labels (the reviewer's walks of 24 and 25 December 2026: YNAB's in Budget, twice).
  { re: /\b(?:every|each) (?:pound|dollar|euro|penny)\b.{0,20}\bjobs?\b|\bready to assign\b/i },
];
const OWN = /^src\/(?:screens|pieces|ui)\/|^src\/lib\/(?:ai|making|hold)\.ts/; // where those screens' words are
// Exactly this and nothing else on a button or a heading: the words of a store.
const LABELS = /^(?:get|top|install|open in app store|free)$/i;
// Names of other companies' apps. No screen of ours says one, in an example or anywhere else (row 4.3).
const NAMES = 'Quizlet|Anki|Duolingo|Babbel|MyFitnessPal|Cal AI|Lose It|Noom|Yazio|Lifesum|Strava|Runna|Nike Run|Headspace|Calm app|Balance app|Insight Timer|Natural Cycles|Clue app|Todoist|TickTick|Things 3|Notion|Evernote|Trello|Structured|Tiimo|Fantastical|Forest app|Goodreads|StoryGraph|Fable|Splitwise|Monzo|Revolut|Emma app|YNAB|Rocket Money|Bobby|Mealime|Paprika|BigOven|Hinge|Tinder|Bumble|Instagram|TikTok|Snapchat|WhatsApp|YouTube|Spotify|Netflix|Wordle|Retro Bowl|Monopoly|Pok[eé]mon|Zero Longevity|Simple app|Sleep Cycle|Rise app|ShutEye|Huckleberry|Baby Tracker|What to Expect|Ovia|Streaks app|Habitify|Finch|Fabulous|Day One|Daylio|Reflectly|Hevy|Strong app|Fitbod|Smoke Free app|Kwit|QuitNow|18Birdies|GolfShot|Arccos|Yuka|Amazon|Google|Microsoft|OpenAI|ChatGPT|Gemini';
const RIVALS = new RegExp(`(?<![\\w-])(?:${NAMES})(?![\\w-])`);
const HOUSE = [
  { re: /[—–]/, say: 'has a long dash' },
  { re: /[\p{Extended_Pictographic}]/u, say: 'has an emoji', not: /^[\s©®™✓✔✕✖↔←→↑↓•·]*$/u },
  { re: /[a-z)]!(?:\s|$)/i, say: 'has an exclamation mark' },
];

// Text that is allowed to stand, each with its reason: the whole sentence, or a part no other sentence would hold.
const FINE = [
  [/^Give every pound a job, log spending in a tap, and see what's left\.$/, 'an old line, looked for in saved apps so that ours takes its place'],
  [/^explore=Routines\|/, 'short names of the parts of our workout app; the word is a key, never on a screen'],
  [/^placeholder="–"|" placeholder="–"|data-f="g" placeholder="–"/, 'a dash that stands for an empty box'],
  [/from published shot-tracking data|which your exam board publishes/, 'published by somebody else, and true'],
  [/text PAC to 65075 for a code/, 'what a phone company sends'],
  [/^(?:Paid through the )?App Store$|For the App Store, Apple handles refunds/, 'the subscriptions app says where a subscription was bought, so it can be stopped there'],
  [/^Harvard Health Publishing$/, 'who wrote a page in Sources, by its own name'],
  [/^Hinge forward from your hips/, 'an exercise'],
  [/Could not load worker/, 'what the confetti library writes to the log, never on a screen (kit/v1/vendor/confetti-1.9.4.js, kept as published)'],
  [/^Microsoft Fluent Emoji 3D \(MIT\), github\.com\/microsoft\/fluentui-emoji$/, 'who drew the pictures, written in the list of their names (public/kit3d/index.json); no screen shows it'],
];
// Files whose texts nobody reads on a screen: words to match a wish with, and faults told to the AI.
const UNSEEN = /^src\/lib\/(?:match|fussy|lint|walk|lint-rules)\.ts$/;
// Question "Where did you find us?" names places, not apps like ours.
const PLACES = /^(?:TikTok|Instagram|The App Store)$/;

/* ---------- reading the finished files ---------- */

const flat = (s) => s.replace(/\s+/g, ' ').trim();
/** Whether a piece of text is something a person reads, not a class, a key, a colour or code. */
function isWords(s) {
  if (s.length < 3 || s.length > 1200) return false;
  if (!/[a-z]{2}/i.test(s)) return false;
  if (/[{};]|=>|\bfunction\b|^[<#.@/&]|:\/\/|^data:|\$\{|\\u|^M ?[-\d.]/.test(s)) return false;
  if (/^[\w$.:/[\]()'"=,>*+~^|#%-]+$/.test(s)) return /^[A-Z][a-z]+$/.test(s); // one word: only one written like a label
  if (!/[A-Z.?,’']/.test(s) && /(?:^| )[a-z]+-[a-z-]+(?: |$)/.test(s)) return false; // a list of classes
  if (/^(?:[a-z-]+ )*[a-z-]+$/.test(s) && !/ (?:a|the|to|of|and|you|your|is|in|it|for|on) /.test(s) && s.split(' ').length < 5) return false;
  return true;
}

/** Every piece of text in a file of code, with where it stands. Code that cannot be read is a fault of this check, and says so. */
function textsOf(code) {
  const out = [];
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return void n.forEach(walk);
    if (n.type === 'Literal') return void (typeof n.value === 'string' && out.push({ at: n.start, s: n.value }));
    if (n.type === 'TemplateLiteral') {
      out.push({ at: n.start, s: n.quasis.map((q) => q.value.cooked ?? q.value.raw).join(' … ') });
      return void n.expressions.forEach(walk);
    }
    for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k]);
  };
  walk(parseAst(code));
  return out;
}
/** The same for a script held as text, which may be only a part of one: read whole if it can be, else by its quote marks. */
function textsOfPart(code) {
  const bare = code.replace(/^\s*<script\b[^>]*>/i, '').replace(/<\/script>\s*$/i, '');
  try {
    return textsOf(bare);
  } catch {
    return [...bare.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ' ').matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)].map((m) => ({ at: m.index, s: (m[1] ?? m[2]).replace(/\\(.)/g, '$1') }));
  }
}

const ENT = { '&amp;': '&', '&nbsp;': ' ', '&rsquo;': '’', '&lsquo;': '‘', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' };
const plain = (s) => flat(s.replace(/&[#\w]+;/g, (e) => ENT[e] ?? ' '));
/** The words of a whole page held as text: what stands between its tags, what a screen reader says, and its scripts' texts. */
function wordsOfPage(html) {
  const out = [];
  const body = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  for (const m of body.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/json/i.test(m[1])) {
      try {
        const eat = (v) => (typeof v === 'string' ? out.push(v) : v && typeof v === 'object' ? Object.values(v).forEach(eat) : 0);
        eat(JSON.parse(m[2]));
      } catch { /* not data */ }
    } else for (const t of textsOfPart(m[2])) out.push(...wordsIn(t.s));
  }
  out.push(...wordsIn(body.replace(/<script\b[\s\S]*?<\/script>/gi, ' ')));
  return out;
}
/** Text that may itself be a bit of a page ("<b>Saved</b> today"): the words between the tags, and those of its labels. */
function wordsIn(s) {
  if (!/<[a-z!/]/i.test(s)) return [s];
  const out = [...s.matchAll(/\b(?:aria-label|title|placeholder|alt|data-label)\s*=\s*"([^"]+)"/gi)].map((m) => plain(m[1]));
  for (const p of s.split(/<[^>]*>?/)) if (p.trim()) out.push(plain(p));
  return out;
}

/** The notes in a page, a script or a style held as text. */
const notesOf = (s) => [...s.matchAll(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?:^|[\n;{}),])[ \t]*\/\/[^\n]*/g)].map((m) => flat(m[0]));

const found = [];
const every = [];
let notes = 0;
function judgeNote(s, where) {
  notes += 1;
  const r = RIVALS.exec(s) || /\bjulian\b/i.exec(s);
  if (r) found.push(`${where}: a note names ${r[0]}\n      ${s.slice(Math.max(0, r.index - 90), r.index + 130)}`);
}
function judge(s, where) {
  s = flat(s);
  if (!isWords(s) || UNSEEN.test(where.replace(/:\d+$/, '')) || FINE.some(([re]) => re.test(s))) return;
  if (where.startsWith('src/lib/found.ts') && PLACES.test(s)) return;
  if (where.startsWith('src/recipe/decks.ts') && s === 'Monopoly') return; // the economics term, on a revision card
  every.push(`${where}\t${s}`);
  const say = (why) => found.push(`${where}: ${why}\n      ${s.slice(0, 220)}`);
  for (const b of BARRED) {
    if (b.own && !OWN.test(where)) continue;
    const m = b.re.exec(b.not ? s.replace(new RegExp(b.not.source, 'gi'), ' ') : s);
    if (m) say(`says "${m[0]}"`);
  }
  if (LABELS.test(s)) say(`is a store's word: "${s}"`);
  const r = RIVALS.exec(s);
  if (r) say(`names another company's app: ${r[0]}`);
  for (const h of HOUSE) if (h.re.test(s) && !h.not?.test(s)) say(h.say);
}

const PHYSICS = readFileSync(join(root, 'kit/v1/vendor/matter-0.20.0.min.js'), 'utf8').trim();
process.env.VITE_NATIVE = '1';
delete process.env.VITE_PREVIEW;
delete process.env.SINGLE;
const out = mkdtempSync(join(tmpdir(), 'words-check-'));
try {
  const made = await build({ root, logLevel: 'error', build: { outDir: out, emptyOutDir: true, sourcemap: 'hidden' } });
  for (const c of [made].flat().flatMap((o) => o.output).filter((o) => o.type === 'chunk')) {
    const map = c.map ? new SourceMap(c.map) : null;
    const starts = [0];
    for (let i = c.code.indexOf('\n'); i >= 0; i = c.code.indexOf('\n', i + 1)) starts.push(i + 1);
    const from = (at) => {
      let lo = 0;
      let hi = starts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (starts[mid] <= at) lo = mid;
        else hi = mid - 1;
      }
      const e = map?.findEntry(lo, at - starts[lo]);
      if (!e?.originalSource) return { file: c.fileName, line: 0 };
      return { file: relative(root, resolve(out, dirname(c.fileName), e.originalSource.split('?')[0])), line: e.originalLine + 1 };
    };
    for (const t of textsOf(c.code)) {
      t.s = t.s.split(PHYSICS).join(''); // somebody else's code, as they wrote it: its few words are for programmers and no screen says one
      const w = from(t.at);
      if (/node_modules/.test(w.file)) continue;
      const page = /^\s*(?:<!--[\s\S]*?-->\s*)*<(?:!doctype|html|body)\b/i.test(t.s);
      // A script of ours held as text (the lock, the tips): its own texts, not the script itself.
      const script = !page && t.s.length > 400 && /\bfunction\b|=>/.test(t.s);
      const where = w.file + (w.line ? ':' + w.line : '');
      if (t.s.length > 400 && /<!--|\/\*|\/\//.test(t.s)) for (const s of notesOf(t.s)) judgeNote(s, page ? w.file : where);
      if (page) for (const s of wordsOfPage(t.s)) judge(s, w.file);
      else if (script) for (const x of textsOfPart(t.s)) for (const s of wordsIn(x.s)) judge(s, where);
      else for (const s of wordsIn(t.s)) judge(s, where);
    }
  }
  for (const f of ['privacy.html', 'support.html']) for (const s of wordsOfPage(readFileSync(join(root, 'public', f), 'utf8'))) if (RIVALS.test(s) || /[—–]/.test(s)) judge(s, 'public/' + f);
} finally {
  if (out.startsWith(join(tmpdir(), 'words-check-'))) rmSync(out, { recursive: true, force: true });
}

if (ALL) console.log([...new Set(every)].join('\n'));
const bad = [...new Set(found)].filter((b) => !ONLY.length || ONLY.some((o) => b.startsWith(o)));
if (bad.length) {
  console.log(`Words a person reads in the iPhone app that should not be there:\n  ${bad.join('\n  ')}\n${bad.length} problem${bad.length === 1 ? '' : 's'} in ${every.length} lines of text.`);
  process.exit(1);
}
console.log(`words: ${every.length} lines of text in the iPhone app, none of them a store's, a builder's or another company's. ${notes} notes in what mini apps are written with, and none names an app or a person.`);
