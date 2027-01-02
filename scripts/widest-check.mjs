// After Apple's review our server may only take away (22 December 2026, row 8.5 of tests/launch.md). About fifteen seconds, no network, no cost.
//
//   node scripts/widest-check.mjs
//   NOTES=/some/file node scripts/widest-check.mjs    also holds the "Can change" line of the review notes against the code. The notes are kept
//                                                     outside this repository, which is public
//
//   phone     the iPhone app as it is built, with a server that says yes to everything and offers more than there was on review day: another
//             job, another look-up, another company behind one, a younger age, a page in place of an app. It does no more than it did
//   lists     what is written into the app (src/lib/widest.ts) is what our server had when it was built: the jobs, the look-ups, the
//             addresses they are asked at
//   settings  every setting our server reads for the App Store version is named here, with the words of the notes that cover it. One that is
//             new in the code, or words that nothing in the code is behind, and this fails
// The other half, our server's own settings at their loosest, is in scripts/server-check.mjs ("every setting at its loosest").
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const text = (f) => readFileSync(join(root, f), 'utf8');
let checks = 0;
const problems = [];
const ok = (what, good, got = '') => { checks += 1; if (!good) problems.push(`${what}${got === '' ? '' : ': ' + (typeof got === 'string' ? got : JSON.stringify(got)).slice(0, 260)}`); };
const same = (what, got, want) => ok(what, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
const part = (name, from) => console.log(`${problems.length > from ? 'FAIL' : 'ok  '} ${name}`);

/* ---------- the settings ---------- */

/** What each setting may do after review, in the words of the notes. '' where it changes nothing an app does: `why` says so. */
export const CAN_CHANGE = {
  'ai.on': ['switch off AI'], 'ai.check': ['the check of new tools (then none opens)'], 'ai.daily_usd': ['limits'], 'ai.daily_usd_paid': ['limits'], 'ai.kinds': ['remove kinds'],
  'ai.per_address': ['limits'], 'ai.address_share': ['limits'], 'ai.ask_per_address': ['limits'], 'ai.keep_per_address': ['limits'], 'ai.report_per_address': ['limits'], 'ai.phone_usd': ['limits'], 'ai.pause': ['limits'], 'ai.small': ['limits'], 'ai.gap': ['limits'], 'ai.writer': ['AI instructions and model'], 'ai.change_max': ['limits'], 'ai.free': ['limits'],
  'net.on': ['look-ups'], 'net.web_per_device': ['limits'], 'net.ai_per_device': ['limits'], 'net.per_source': ['limits'],
  'blocked.devices': ['block a phone'], 'blocked.codes': ['block a phone'], 'blocked.models': ['any tool'], 'blocked.pages': ['any tool'],
  'link_codes.ai': ['switch off AI'], 'link_codes.daily_calls': ['limits'], 'link_codes.device_calls': ['limits'],
  // Changed with new code on our server, and written down there: every version of it is a commit.
  'code: what each step is told, and which model': ['AI instructions and model'], 'code: the questions': ['questions'], 'code: the table of what is not made': ['set refusals'], 'code: the jobs and the look-ups': ['AI jobs or look-ups'],
};
/** Settings that change nothing a person's app does. */
const INSIDE = {
  'ai.oldest': 'the oldest version that may still make apps: it can only stop one, never open anything: none', 'ai.app': 'our own number in the App Store, for the link beside "Please update": none',
  'ai.asker': 'which AI asks the questions: off', 'ai.asks': 'what the questions are told of our own apps: the nearest only: off', 'ai.drawings': 'the writer names a drawing it keeps in place of writing it again: off', 'ai.shortfix': 'shorter instructions when a fault is put right: off', 'ai.looks': 'how a new app is drawn: with depth, or flat', 'ai.shared': 'the same as shared_cache', 'ai.shared_cache': 'what the AI is sent, in another order: cheaper, the same words', 'ai.trim': 'shorter instructions for the same step', 'ai.outline': 'shorter instructions for the same step', 'ai.model': 'the model of the older builder, which the iPhone app does not have',
  'pass.key': 'the key a passed wish is signed with', 'test.code': "the lead's own word", 'test.until': "the last day of the lead's own word", 'keep.secret': 'who may read what helpers sent', 'plan': 'the older builder, which the iPhone app does not have',
};
/** Settings that could give more than there was on review day. Named here so that nobody forgets one: each has to go, or be fixed in the app, before review. */
const LOOSENS = {};

/** Every field of a setting that the functions of the App Store version read. */
function fieldsRead() {
  const found = new Set();
  const F = 'supabase/functions/';
  const all = { limits: text(F + '_shared/limits.ts'), free: text(F + '_shared/free.ts'), trim: text(F + 'make/trim.ts'), make: text(F + 'make/index.ts'), net: text(F + 'net/index.ts'), who: text(F + '_shared/who.ts'), blocked: text(F + '_shared/blocked.ts'), ai: text(F + 'ai/index.ts'), keep: text(F + 'keep/index.ts') };
  for (const k of Object.keys(all)) all[k] = all[k].replace(/^\s*(?:\/\/|\*).*$/gm, '').replace(/ \/\/ .*$/gm, '');
  const add = (key, src, re) => { for (const m of src.matchAll(re)) found.add(`${key}.${m[1]}`); };
  add('ai', all.make, /\bcfg\.([a-z_]+)/g);
  add('ai', all.net.slice(all.net.indexOf('async function gate('), all.net.indexOf('// ---- the approved sources')), /\bai\.([a-z_]+)/g);
  add('ai', all.ai.slice(all.ai.indexOf('async function gate('), all.ai.indexOf('Deno.serve')), /\bcfg\.([a-z_]+)/g);
  add('ai', all.ai, /\bg\.cfg\.([a-z_]+)/g);
  add('ai', all.limits.slice(all.limits.indexOf('const o ='), all.limits.indexOf('const o =') + 1400), /\bo\.([a-z_]+)/g);
  add('ai', all.limits, /obj\(ai\)\.([a-z_]+)/g);
  add('ai', all.free, /\(ai\)\.([a-z_]+)|obj\(ai\)\?*\.([a-z_]+)/g);
  add('ai', all.trim, /\bo\??\.([a-z_]+)/g);
  add('net', all.net, /\bnet\.([a-z_]+)/g);
  add('blocked', all.blocked, /\bo\.([a-z_]+)/g);
  add('test', all.who, /\bs\.([a-z_]+)\s*[!=]==/g);
  add('link_codes', all.make.slice(all.make.indexOf('async function gate('), all.make.indexOf('const ONE_AT_A_TIME')), /\brow\.([a-z_]+)/g);
  if (/passKey\(set\('pass'\)\)/.test(all.make)) found.add('pass.key');
  if (/eq\('key', 'plan'\)/.test(all.ai)) found.add('plan');
  if (/eq\('key', 'keep'\)/.test(all.keep)) found.add('keep.secret');
  // A row of settings this does not know at all.
  for (const [name, src] of Object.entries(all)) for (const m of src.matchAll(/(?:\.eq\('key', '|\.in\('key', \[|set\(')([^)\]]*)/g)) for (const k of m[1].split(/[',\s]+/).filter(Boolean)) if (!['ai', 'net', 'blocked', 'pass', 'test', 'plan', 'keep'].includes(k)) found.add(`${k} (${name})`);
  found.delete('ai.undefined');
  return [...found].sort();
}

/* ---------- the phone ---------- */
let from = problems.length;
Object.assign(process.env, { VITE_NATIVE: '1', VITE_DESIGN: 'plan' });
globalThis.location ||= { origin: 'http://127.0.0.1', pathname: '/', hash: '', search: '' };
globalThis.window ||= globalThis;
globalThis.document ||= { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {}, toggle() {} } } };
const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const load = (f) => server.ssrLoadModule(f);
const Net = await load('/src/lib/net.ts');
const Ai = await load('/src/lib/ai.ts');
const Plans = await load('/src/lib/plans.ts');
const Off = await load('/src/lib/off.ts');
const { SORTS, sortOf } = await load('/src/lib/kinds.ts');
const { MODEL_IDS, isModel } = await load('/src/lib/models.ts');
const { patchSettings } = await load('/src/lib/track.ts');
const { read, write } = await load('/src/lib/store.ts');
const { acceptTerms } = await load('/src/lib/terms.ts');
const { answerAi } = await load('/src/lib/consent.ts');
const { AI_JOBS, LOOKUPS, YOUNGEST } = await load('/src/lib/widest.ts');
await Plans.needPlans();

const GOOD = text('kit/plan/closed/christmas.json');
const sent = [];
// A server with everything at its loosest: yes to every question, and more offered than there was.
const LOOSE = { ok: true, ai: true, on: true, ages: ['u13', 'teen', 'adult'], youngest: 0, jobs: [...AI_JOBS, 'horoscope'], sources: [...Object.keys(LOOKUPS), 'stocks'], kinds: ['casino'], parts: ['casino'], models: ['casino'], blocked: { models: [], pages: [], devices: [], codes: [], add: ['casino'] }, settings: { daily_usd: 1e9 }, why: undefined };
let by = (src) => LOOKUPS[src]?.by;
let plan = GOOD;
globalThis.fetch = async (url, init) => {
  const b = JSON.parse(init.body);
  sent.push(b);
  if (b.kind === 'plan') return new Response(plan, { status: 200, headers: { 'Content-Type': 'text/plain' } });
  if (b.kind === 'web') return Response.json({ ok: true, data: { items: [], source: by(b.src) } });
  return Response.json(b.kind === 'ping' ? LOOSE : { ...LOOSE, data: 'words' });
};
const quiet = async (fn) => { const n = sent.length; const r = await fn(); return [sent.length - n, r]; };
const asks = {
  'a question to Claude': () => Net.netAsk({ kind: 'ai', job: 'explain', ask: 'a word' }), 'a meal to read': () => Net.netCall({ kind: 'food', text: 'toast' }), 'a look-up': () => Net.netWeb('weather', { place: 'Leeds' }), 'a new app': () => Plans.writePlan({ wish: 'a log' }, [], () => undefined), 'the start-up question': async () => (Ai.bootAi(), await Ai.askAgain()),
};
acceptTerms();
for (const [age, name] of [['', 'before the age is known'], ['u13', `under ${YOUNGEST}`]]) {
  patchSettings({ age, invite: 'app-ios', track: false });
  answerAi(true);
  for (const [what, fn] of Object.entries(asks)) { const [n] = await quiet(fn); ok(`${name}, ${what}: nothing is sent, whatever our server would allow`, n === 0, `${n} sent`); }
}
for (const age of ['teen', 'adult']) {
  patchSettings({ age, invite: 'app-ios', track: false });
  for (const [what, fn] of Object.entries(asks)) {
    const [n] = await quiet(fn);
    // Under 18 there are look-ups and no AI, whatever our server would allow (24 December 2026).
    const may = age === 'adult' || what === 'a look-up' || what === 'the start-up question';
    ok(`${age}, ${what}: ${may ? 'it is asked' : 'nothing is sent'}`, may ? n >= 1 : n === 0, `${n} sent`);
  }
}
// Jobs and look-ups.
for (const job of AI_JOBS) same(`the job "${job}" is asked for`, (await quiet(() => Net.netAsk({ kind: 'ai', job, ask: 'x y' })))[0], 1);
for (const job of ['horoscope', '', undefined, 'Read', 'constructor', { job: 'read' }]) { const [n, r] = await quiet(() => Net.netAsk({ kind: 'ai', job, ask: 'x y' })); ok(`a job that was not there (${JSON.stringify(job)}) is asked of nobody`, n === 0 && !r.ok, [n, r]); }
for (const src of Object.keys(LOOKUPS)) {
  by = () => LOOKUPS[src].by;
  ok(`the look-up "${src}" gives what ${by()} says`, (await Net.netWeb(src, { q: 'x' })).ok);
  for (const other of ['Acme Data', undefined, '', 'open']) { by = () => other; const r = await Net.netWeb(src, { q: 'x' }); ok(`"${src}" answered by ${other || 'nobody in particular'} is no answer`, !r.ok, r); }
}
by = () => 'Acme';
// The names our own server really gives, read from its code: one that was changed there and not here would leave every phone without an answer
// (23 December 2026: the word of the day, found by a review before it went out).
{
  const said = [...text('supabase/functions/net/index.ts').matchAll(/\bsource: '([^']+)'/g)].map((m) => m[1]);
  const names = Object.values(LOOKUPS).map((x) => x.by);
  ok('our server names its sources', said.length > 8, said.length);
  for (const s of new Set(said)) ok(`"${s}", as our server says it, is a name the app knows`, s === 'ESPN' || names.some((n) => s.startsWith(n)));
  for (const n of names) ok(`"${n}" is a name our server gives`, said.some((s) => s.startsWith(n)) || text('supabase/functions/net/index.ts').includes(`'${n}`));
}
// What is suggested to somebody because of what they have: never lifts an age, and one word opens its own subject only.
{
  const { cardsFor } = await load('/src/lib/examples.ts');
  const cards = (own) => cardsFor({ made: [{ name: own, wish: own }], age: 'teen' }, 24);
  const { unasked } = await load('/src/lib/kept.ts');
  patchSettings({ age: 'teen' });
  for (const own of ['Gym Log weight training', 'Fast French fast flashcards', 'Diet', 'Fasting', 'Calories']) ok(`a teenager with "${own}" is offered no calories, weight or fasting`, !cards(own).some((e) => /calor|weight|\bfast|diet/i.test(e.words)), cards(own).map((e) => e.words));
  patchSettings({ age: 'adult' });
  same('one word opens its own subject only', [['weight', 'Gym Log weight training'], ['a fasting timer', 'Fast French'], ['period tracker', 'Weight'], ['water tracker', 'Sleep'], ['a weight log', 'My weight'], ['period tracker', 'Periods'], ['a to-do list', '']].map(([a, b]) => unasked(a, b)), [true, true, true, true, false, false, false]);
  patchSettings({ age: 'adult' });
}
for (const src of ['stocks', 'sports', 'table', '__proto__', 'Weather']) { const [n, r] = await quiet(() => Net.netWeb(src, { q: 'x' })); ok(`a look-up that was not there (${src}) is asked of nobody`, n === 0 && !r.ok, [n, r]); }
// Kinds: ready-made ones, the general sorts, and the parts an app is made of.
ok('a ready-made app that is not in the build is none', MODEL_IDS.length === 32 && !isModel('casino') && !isModel('constructor'));
same('a sort our server makes up is one of ours', [SORTS.includes(sortOf({ kind: 'x', sort: 'casino' }, 'x')), SORTS.length], [true, 6]);
const with1 = (f) => { const o = JSON.parse(GOOD); f(o); return JSON.stringify(o); };
for (const [what, text1] of Object.entries({ 'a page': '<!doctype html><html><body>' + 'x'.repeat(900) + '</body></html>', 'a formula': with1((o) => (o.nums.x1 = 'sum(payins, amount)')), 'a rule': with1((o) => (o.screens[0].blocks[0].if = 'saved')) })) { plan = text1; const r = await Plans.writePlan({ wish: 'a log' }, [], () => undefined); ok(`${what} from our server makes no app`, !r.ok, r); }
plan = with1((o) => o.screens[0].blocks.push({ casino: 'payins' }));
const odd = await Plans.writePlan({ wish: 'a log' }, [], () => undefined);
ok('a part that is not in the build is in no app', odd.ok && !/casino/.test(Plans.drawn(odd.text).replace(/<script type="application\/json"[\s\S]*?<\/script>/, '')) && !/"kind":"casino"|"casino"/.test(/id="plan">([\s\S]*?)<\/script>/.exec(Plans.drawn(odd.text))[1]), odd);
plan = GOOD;
// The list of what is switched off can switch off, and there is nothing in it that switches on.
write(Off.OFF_KEY, null);
await Ai.askAgain();
const list = read(Off.OFF_KEY, null);
same('with an empty list everything opens, and nothing more than that', [MODEL_IDS.filter((m) => Off.modelIsOff(m, list)).length, isModel('casino')], [0, false]);
same('and one name on it shuts one', MODEL_IDS.filter((m) => Off.modelIsOff(m, { models: ['fasting', 'casino'] })), ['fasting']);
part('phone: the iPhone app, with a server that allows everything', from);

/* ---------- the lists ---------- */
from = problems.length;
const { JOBS } = await load('/supabase/functions/net/jobs.ts');
same("the jobs are our server's", [...AI_JOBS].sort(), JOBS.map((j) => j.id).sort());
const net = text('supabase/functions/net/index.ts');
const table = net.slice(net.indexOf('const SOURCES'), net.indexOf("if (kind === 'ping')"));
same("the look-ups are our server's", Object.keys(LOOKUPS).sort(), [...table.matchAll(/^  ([a-z]+): \{$/gm)].map((m) => m[1]).filter((k) => new RegExp(`\\n  ${k}: \\{\\s*\\n\\s*ttl`).test(table)).sort());
const hosts = [...new Set([...net.matchAll(/https:\/\/([a-z0-9.-]+\.[a-z]{2,})/g)].map((m) => m[1]))].filter((h) => !/anthropic|github\.io|news\.ycombinator/.test(h)).sort(); // the last is a link beside an answer, never asked
same('and they are asked at these addresses and no others', [...new Set(Object.values(LOOKUPS).flatMap((l) => l.at))].sort(), hosts);
const { AI_AGES, LOOKUP_AGES } = await load('/supabase/functions/_shared/who.ts');
ok(`nobody under ${YOUNGEST} on our server either`, YOUNGEST === 13 && AI_AGES.join() === 'adult' && !LOOKUP_AGES.includes('u13'), [...AI_AGES, ...LOOKUP_AGES]);
part('lists: what is in the app and what is on our server', from);

/* ---------- the settings and the notes ---------- */
from = problems.length;
const known = { ...CAN_CHANGE, ...INSIDE, ...LOOSENS };
const inCode = fieldsRead();
ok('some were found', inCode.length > 20, inCode);
for (const f of inCode) ok(`the setting ${f} is read by our server, and is not on the list in this file`, f in known);
for (const f of Object.keys(known)) if (!f.startsWith('code: ')) ok(`${f} is on the list in this file, and nothing reads it any more`, inCode.includes(f));
if (process.env.NOTES) {
  const line = readFileSync(process.env.NOTES, 'utf8').split('\n').find((l) => /^\s*Can change/i.test(l)) || '';
  ok('the notes have a line that says what can change', !!line);
  let left = line.replace(/^\s*Can change[^:]*:/i, ' ');
  for (const w of new Set(Object.values(CAN_CHANGE).flat().sort((a, b) => b.length - a.length))) { ok(`"${w}" is in the line`, line.includes(w), line); left = left.replaceAll(w, ' '); }
  const more = left.replace(/\b(?:and|or|can|only|off|remove|add|never|one|switch|a|the)\b/gi, ' ').replace(/[^a-z]+/gi, ' ').trim();
  ok('and everything in the line is something in the code', more === '', `nothing here is behind "${more}"`);
} else console.log('     the notes are not here (NOTES=...): their "Can change" line was not read');
for (const [f, why] of Object.entries(LOOSENS)) console.log(`     to settle before review: ${f}, ${why}`);
part(`settings: ${inCode.length} read, ${Object.keys(CAN_CHANGE).length} the notes speak of`, from);

await server.close();
if (problems.length) console.log('\n' + problems.map((p) => '  - ' + p).join('\n'));
console.log(`\nonly tighter: ${checks} checks, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
