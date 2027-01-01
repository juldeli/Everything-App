// Our own apps in American words, for a phone set to the United States (30 December 2026). The pages are written in British English; this reads every piece of
// text in them (a piece of text is a whole string of the script, or a line of the page), puts the American word in, and writes what changed to src/lib/american-pages.ts,
// which src/lib/make.ts lays over the page as it opens. Whole strings only, so no name in the code, no class and nothing saved is ever touched.
//
//   node scripts/american-pages.mjs            write src/lib/american-pages.ts again, after a ready-made app has changed
//   node scripts/american-pages.mjs --check    say what is out of step, or still British
//   node scripts/american-pages.mjs --show     every change, to read
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parseAst } from 'vite';

const SKIP = {
  // Written for British exams, health pages and calendars, or already American by themselves
  countdown: /bank holiday|Holidays|special days|Federal/,
  revision: /GCSE|Organisation|A level/,
  shopping: /Colour|colour|Chemist|till|^(Yoghurt|Porridge oats|Nappies|Nappy bags|Nappy cream|Cotton wool)$/,
  budget: /^(?!Mum$)/, // has its own list, by name
  water: /^NHS/,
  pregnancy: /NHS/,
};
// [app or '', British, American]. The first letter keeps its size.
const WORDS = [
  // The NHS is not theirs: its pages stand in Sources, named, and a line that quotes it says so in general. Pregnancy and Baby have American sources of their own.
  ['', /\bthe NHS says\b/, 'health services say'], ['', /\bsays the NHS\b/, 'say health services'], ['', /\bthe NHS suggests\b/, 'health services suggest'], ['', /\bfrom the NHS(?=$| and)/, 'from health services'], ['', /\bthe NHS and others\b/, 'health services'], ['', /\bthe NHS\u2019s\b/, 'health services\u2019'], ['', /\bthe NHS's\b/, 'health services\u2019'],
  ['chores', /\bpocket money\b/, 'allowance'], ['chores', /\bput a wash on\b/, 'do a load of laundry'], ['chores', /\bhang out the washing\b/, 'hang up the laundry'], ['chores', /(?<=data-g=\")Washing\b/, 'Laundry'], ['chores', /\ba lie-in\b/, 'sleeping in'], ['chores', /\bdo the food shop\b/, 'do the grocery shopping'], ['chores', /\bfold the washing\b/, 'fold the laundry'], ['chores', /\bown washing\b/, 'own laundry'], ['chores', /\btake the bins out\b/, 'take the trash out'],
  ['chores', /\bhoover\b/, 'vacuum'], ['chores', /\bjobs\b/, 'chores'], ['chores', /\bjob\b/, 'chore'], ['chores', /\bholidays\b/, 'vacations'],
  ['todo', /\btake the bins out\b/, 'take the trash out'], ['todo', /\bbins out\b/, 'trash out'], ['todo', /\btrousers\b/, 'pants'], ['todo', /\bpost cards abroad\b/, 'mail cards abroad'], ['todo', /\bsort out the post redirect\b/, 'forward your mail'], ['todo', /\bthe GP\b/, 'your doctor'], ['todo', /\bkettle\b/, 'coffee maker'],
  ['budget', /^council tax$/, 'property tax'], ['budget', /^TV licence$/, 'streaming'], ['budget', /\bpetrol\b/, 'gas'], ['budget', /\bcinema\b/, 'movies'],
  ['water', /^squash$/, 'fruit punch'], ['water', /^fizzy drink$/, 'soda'], ['water', /^fizz-free week$/, 'soda-free week'], ['water', /^no fizzy, cola or energy drinks for 7 days$/, 'no soda, cola or energy drinks for 7 days'],
  ['quit', /\bbin it\b/, 'throw it out'], ['running', /\btrainers\b/, 'shoes'], ['savings', /\bfortnightly\b/, 'every 2 weeks'],
  ['split', /\bflat\b/, 'apartment'], ['split', /\btoilet roll and bin bags\b/, 'toilet paper and trash bags'], ['split', /\bkeeps the sums\b/, 'does the math'],
  ['brief', /\baeroplane\b/, 'airplane'], ['journal', /\bphone mum\b/, 'call Mom'], ['countdown', /\bhalf term\b/, 'spring break'], ['countdown', /\bpaper 1\b/, 'exam'], ['countdown', /\bpaper 2\b/, 'exam'],
  ['calories', /\bjacket potato\b/, 'baked potato'], ['calories', /\bprawn mayo\b/, 'shrimp salad'], ['calories', /\bcrisps\b/, 'chips'], ['focus', /\bmaths revision\b/, 'math homework'], ['', /\blasagne\b/, 'lasagna'],
  ['meals', /\bjacket potatoes\b/, 'baked potatoes'], ['meals', /\bjacket potato\b/, 'baked potato'], ['meals', /\bbeef mince\b/, 'ground beef'], ['meals', /\blamb mince\b/, 'ground lamb'], ['meals', /\bmince\b/, 'beef'], ['flashcards', /\bfor the A-level\b/, 'for the exam'], ['flashcards', /\bGCSE physics\b/, 'physics'], ['meals', /\btinned\b/, 'canned'], ['meals', /\bprawns\b/, 'shrimp'], ['meals', /\bprawn\b/, 'shrimp'], ['meals', /\bcourgettes\b/, 'zucchini'], ['meals', /\bcourgette\b/, 'zucchini'],
  ['meals', /(?<!ground )\bcoriander\b/, 'cilantro'], ['meals', /\bspring onions\b/, 'scallions'], ['meals', /\bkitchen roll\b/, 'paper towels'], ['meals', /\btins, jars\b/, 'cans, jars'], ['meals', /\bsweetcorn\b/, 'corn'], ['meals', /\bporridge oats\b/, 'rolled oats'],
  ['', /\bporridge\b/, 'oatmeal'], ['', /\byoghurt\b/, 'yogurt'], ['', /\btakeaways\b/, 'takeout'], ['', /\btakeaway\b/, 'takeout'], ['', /\bbroadband\b/, 'internet'],
  ['', /\bfavourites\b/, 'favorites'], ['', /\bfavourite\b/, 'favorite'], ['', /\bcolours\b/, 'colors'], ['', /\bcolour\b/, 'color'], ['', /\bpractise\b/, 'practice'], ['', /\bmaths\b/, 'math'], ['', /\bmum\b/, 'mom'],
  ['', /\bnappies\b/, 'diapers'], ['', /\bnappy\b/, 'diaper'], ['', /\bcotton wool\b/, 'cotton balls'], ['', /\blabour\b/, 'labor'], ['', /\bneighbours\b/, 'neighbors'], ['', /\bneighbour\b/, 'neighbor'], ['', /\bcentre\b/, 'center'], ['', /\bkilometres\b/, 'kilometers'], ['', /\bmetres\b/, 'meters'], ['', /\bmetre\b/, 'meter'], ['', /\blitres\b/, 'liters'], ['', /\blitre\b/, 'liter'],
  ['', /\bcancelled\b/, 'canceled'], ['', /\bcancelling\b/, 'canceling'], ['', /\bgrey(?= numbers)\b/, 'gray'], ['', /\bfirst holiday\b/, 'first vacation'], ['', /\bholiday reads\b/, 'vacation reads'], ['', /\ba summer holiday\b/, 'a summer vacation'], ['', /\ba holiday\b/, 'a vacation'], ['', /^holiday$/, 'vacation'], ['', /\blike holiday\b/, 'like Vacation'],
  ['', /\buntick\b/, 'uncheck'], ['', /\bticks\b(?= (from|weeks))/, 'checks'], ['', /\bticked\b/, 'checked'], ['', /\bticking\b/, 'checking'], ['', /\btick\b/, 'check'],
];
const EDGE = /[\w\-_#]/;
/** The changes one piece of text needs: [from, to, the new words]. */
function changes(app, text) {
  if (/^[a-z0-9_:.#\-]+$/.test(text.trim()) || SKIP[app]?.test(text)) return []; // the name of something
  if (/\|/.test(text) && !/~/.test(text)) return []; // a pattern our lists are sorted by: it knows both words
  const from = /~/.test(text) ? text.indexOf('|') + 1 : 0; // a recipe starts with its own name, which is saved
  const out = [];
  for (const [of, re, to] of WORDS) {
    if (of && of !== app) continue;
    for (const m of text.matchAll(new RegExp(re.source, 'gi'))) {
      const a = m.index, b = a + m[0].length;
      if (a < from || EDGE.test(text[a - 1] || ' ') || /[\w\-_=]/.test(text[b] || ' ') || out.some(([x, y]) => a < y && b > x)) continue;
      out.push([a, b, /^[A-Z]/.test(m[0]) ? to[0].toUpperCase() + to.slice(1) : to]);
    }
  }
  return out;
}
const moved = (list, by) => list.map(([a, b, t]) => [a + by, b + by, t]);
/** What a tag says out loud, and nothing else in it. */
const tag = (app, t) => [...t.matchAll(/((?:aria-label|placeholder|title|alt)=")([^"]*)/g)].flatMap((m) => moved(changes(app, m[2]), m.index + m[1].length));
/** The same for a string that holds pieces of a page. */
function inPage(app, s) {
  if (!/[<>]|="/.test(s)) return changes(app, s);
  const first = s.search(/[<>]/);
  if (first < 0) return tag(app, s);
  const at = s[first] === '>' ? first + 1 : 0;
  return [...tag(app, s.slice(0, at)), ...[...s.slice(at).matchAll(/<[^>]*>?|[^<]+/g)].flatMap((m) => moved(m[0][0] === '<' ? tag(app, m[0]) : changes(app, m[0]), at + m.index))];
}
const blank = (m) => ' '.repeat(m.length);

const dir = new URL('../kit/models/', import.meta.url), out = {}, show = [];
for (const f of readdirSync(dir).filter((x) => /^[a-z]+\.html$/.test(x)).sort()) {
  const app = f.slice(0, -5), t = readFileSync(new URL(f, dir), 'utf8'), all = [];
  for (const m of t.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi)) {
    if (/application\/json/.test(m[1])) continue;
    const js = m[2], start = m.index + m[1].length;
    (function walk(n) {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) return n.forEach(walk);
      if (n.type === 'Literal' && typeof n.value === 'string') all.push(...moved(inPage(app, js.slice(n.start + 1, n.end - 1)), start + n.start + 1));
      for (const k in n) if (k !== 'key' || n.computed) walk(n[k]);
    })(parseAst(js));
  }
  const page = t.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, blank).replace(/<!--[\s\S]*?-->/g, blank);
  for (const m of page.matchAll(/>([^<>]*[a-z][^<>]*)(?=<)/gi)) all.push(...moved(changes(app, m[1]), m.index + 1));
  for (const m of page.matchAll(/<[a-z][^>]*>/gi)) all.push(...moved(tag(app, m[0]), m.index));
  if (!all.length) continue;
  all.sort((a, b) => a[0] - b[0]);
  const to = (x, y) => all.reduceRight((s, [a, b, w]) => (a >= x && b <= y ? s.slice(0, a - x) + w + s.slice(b - x) : s), t.slice(x, y));
  // The shortest piece round each change that stands nowhere in the page but where the same change is wanted.
  const pairs = new Map(), done = new Set();
  for (const [a, b] of all) {
    if (done.has(a)) continue;
    for (let n = 2; ; n += 2) {
      const cuts = ([x, y]) => all.some(([p, q]) => (p < x && q > x) || (p < y && q > y));
      const w = [Math.max(0, a - n), Math.min(t.length, b + n)];
      if (cuts(w)) continue;
      const old = t.slice(...w), now = to(...w), at = [];
      for (let i = t.indexOf(old); i >= 0; i = t.indexOf(old, i + 1)) at.push(i);
      if (!at.every((i) => to(i, i + old.length) === now)) continue;
      at.forEach((i) => all.forEach(([p, q]) => p >= i && q <= i + old.length && done.add(p)));
      pairs.set(old, now);
      break;
    }
  }
  out[app] = [...pairs];
  if (out[app].reduce((s, [x, y]) => s.split(x).join(y), t) !== to(0, t.length)) throw new Error(`american: ${app} does not come out as it should`);
  show.push(`## ${app}`, ...all.map(([a, b]) => `  ${t.slice(Math.max(0, a - 40), b + 40).replace(/\s+/g, ' ')}\n    ${to(a, b)}`));
}
const text = `// Written by scripts/american-pages.mjs: do not change it by hand. Pieces of the text of our own apps, British and then American.
export const AMERICAN: Record<string, [string, string][]> = ${JSON.stringify(out)};
`;
const file = new URL('../src/lib/american-pages.ts', import.meta.url);
if (process.argv.includes('--show')) console.log(show.join('\n'));
else if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== text) {
    console.error('american-pages: src/lib/american-pages.ts is out of step with kit/models. Run node scripts/american-pages.mjs');
    process.exit(1);
  }
  console.log(`american-pages: ${Object.values(out).flat().length} pieces of text, 0 problems`);
} else writeFileSync(file, text);
