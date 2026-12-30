// An app, and a change to one, for less (supabase/functions/make/trim.ts and outline.ts), tried with no network and no cost
// (22 December 2026). About a minute.
//
//   node scripts/cost-check.mjs
//   node scripts/cost-check.mjs --only=trim,changes   some of the parts, by a word in their names
//   node scripts/cost-check.mjs --tables              also prints what the report's tables are made of: rules, steps, pages, changes
//   AGAINST=<commit>                                  what "as it was" is; without it, where this branch left the branch apple
//   PAGES=/some/folder                                cuts the pages kept there too. This repository is public and testers' apps must
//                                                     never be in it, so they are only counted, and never named or quoted.
//
// The function is the real one, loaded as it is, and so is the older one it is held against. The AI and the database are stood in for,
// and any other address is refused. What the phone makes of an answer is read with the phone's own code (src/lib/make.ts).
//
// TOKENS ARE COUNTED FROM LETTERS, as there is nothing here to count them with: a page is 2 letters to a token (measured on 17 December:
// 62,764 letters were 31,741 tokens), our instructions 4.05 (the figure of abuse-check.mjs: with it a code step comes to the 41,000
// tokens that the log has as its average). Rules that nobody has used for five minutes are paid for again, a quarter dearer: "afresh".
//
// What this cannot show: which parts Haiku picks, and how good what is written comes out. That is the judged round, with the real AI.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, parseAst } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const TABLES = process.argv.includes('--tables');
const ONLY = ((process.argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || '').toLowerCase().split(',').filter(Boolean);
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1e9 }).trim();
const read = (f) => readFileSync(join(root, f), 'utf8');

/* ---------- the count ---------- */

let checks = 0;
const problems = [];
let group = '';
const show = (v) => (typeof v === 'string' ? v : JSON.stringify(v)) ?? String(v);
const ok = (name, good, got = '') => {
  checks += 1;
  if (!good) problems.push(`${group}: ${name}${got === '' ? '' : `\n      got ${show(got).slice(0, 400)}`}`);
};
const same = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `${show(got)}, wanted ${show(want)}`.slice(0, 400));
async function part(name, fn) {
  if (ONLY.length && !ONLY.some((w) => name.toLowerCase().includes(w))) return;
  group = name;
  const [before, from] = [problems.length, checks];
  let more = '';
  try {
    more = (await fn()) || '';
  } catch (e) {
    problems.push(`${name}: stopped, ${String(e?.stack || e).split('\n').slice(0, 2).join(' ').slice(0, 300)}`);
  }
  const bad = problems.length - before;
  console.log(`${bad ? 'FAIL' : 'ok  '} ${name}: ${checks - from} checks${bad ? `, ${bad} failed` : ''}${more ? `. ${more}` : ''}`);
}

/* ---------- what is stood in for ---------- */

const LEAD = 'lead-code-for-these-checks-1234567890';
const S = { calls: [], rows: [], ai: {}, pick: null, parts: null, whole: '<<<<<<< SEARCH\nx\n=======\ny\n>>>>>>> REPLACE' };
const table = (t) =>
  t === 'link_codes'
    ? ['web-tester', 'app-ios'].map((code) => ({ code, owner: false, ai: true, daily_calls: 1e6, device_calls: 1e6 }))
    : t === 'settings'
      ? [{ key: 'ai', value: { on: true, daily_usd: 500, model: 'x', ...S.ai } }, { key: 'pass', value: { key: 'a-key-for-these-checks-only-0123456789abcdef' } }, { key: 'test', value: { code: LEAD, until: '2099-12-31' } }]
      : [];
/** The database client, as far as the function uses it: what it reads, and what is written to ai_calls. */
globalThis.__client = () => ({
  from: (t) => {
    const q = { test: [], one: false };
    const run = async () => {
      const hit = table(t).filter((r) => q.test.every((x) => x(r)));
      return q.one ? { data: hit[0] || null, error: null } : { data: hit, error: null, count: t === 'ai_calls' ? S.asks || 0 : hit.length };
    };
    const b = new Proxy({}, {
      get: (_o, k) =>
        k === 'then' ? (yes, no) => run().then(yes, no)
        : k === 'insert' ? (r) => (t === 'ai_calls' && S.rows.push(r), b)
        : k === 'eq' ? (c, v) => (q.test.push((r) => r[c] === v), b)
        : k === 'in' ? (c, v) => (q.test.push((r) => v.includes(r[c])), b)
        : k === 'maybeSingle' ? () => ((q.one = true), b)
        : () => b,
    });
    return b;
  },
  rpc: async (n) => ({ data: n === 'ai_today_dev' ? [{ mine: 0, spent: 0, dev: 0 }] : n === 'ai_claim' || n === 'day_count' ? true : null, error: null }),
});
let served = null;
globalThis.Deno = { env: { get: (k) => ({ ANTHROPIC_API_KEY: 'k', SUPABASE_URL: 'http://db.test', SUPABASE_SERVICE_ROLE_KEY: 'a-service-key' })[k] }, serve: (h) => (served = h) };
const wordsOf = (b) => (Array.isArray(b.system) ? b.system.map((x) => x.text).join('\n\n') : b.system);
const isPick = (b) => /^Someone is changing a small phone app that an AI wrote/.test(wordsOf(b));
const said = (text, stop = 'end_turn', usage = { input_tokens: 9000, cache_creation_input_tokens: 20000, output_tokens: 700 }, more = {}) => new Response(JSON.stringify({ content: [{ type: 'text', text }], stop_reason: stop, usage, ...more }), { status: 200 });
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith('https://api.anthropic.com/')) return new Response('no', { status: 403 });
  const body = JSON.parse(init.body);
  S.calls.push(body);
  if (body.stream) {
    const events = [{ type: 'message_start', message: { usage: { input_tokens: 1000 } } }, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: S.whole } }, { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 50 } }];
    return new Response(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(''), { status: 200 });
  }
  const small = { input_tokens: 500, output_tokens: 20 };
  if (isPick(body)) return typeof S.pick === 'function' ? S.pick(init) : said(JSON.stringify(S.pick), 'end_turn', { input_tokens: 4000, output_tokens: 60 });
  if (/^You are changing an app you wrote earlier/m.test(wordsOf(body)) && !body.output_config) return typeof S.parts === 'function' ? S.parts(init) : said(S.parts);
  if (/^Someone typed what they want a small app/.test(wordsOf(body))) return said(JSON.stringify({ does: 'x', row: 'R59', result: 'BUILD', care: false, adults: false, left: '', names: [], job: 'a small app', sort: 'tracker' }), 'end_turn', small);
  return said('{"terms":[],"names":[]}', 'end_turn', small);
};

/* ---------- the code ---------- */

const against = process.env.AGAINST || (() => {
  try {
    return git('merge-base', 'HEAD', 'apple');
  } catch {
    return 'HEAD'; // a copy without the branch the work is joined on: held against itself, so only what the settings do is tried
  }
})();
const older = mkdtempSync(join(tmpdir(), 'cost-check-'));
execFileSync('tar', ['-x', '-C', older], { input: execFileSync('git', ['archive', against, 'supabase', 'src', 'kit'], { cwd: root, maxBuffer: 1e9 }) });
const vite = await createServer({
  root, configFile: false, logLevel: 'silent', appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false, fs: { strict: false } },
  optimizeDeps: { noDiscovery: true, include: [] },
  plugins: [{ name: 'deno', enforce: 'pre', resolveId: (id) => (id.startsWith('npm:') ? '\0npm' : null), load: (id) => (id === '\0npm' ? 'export const createClient = () => globalThis.__client();' : null) }],
});
const load = (f) => vite.ssrLoadModule('/@fs' + f);
/** The app writer of one copy. (It is loaded an hour ahead: a worker that has only just started is what it is.) */
async function writer(base) {
  const clock = Date.now;
  Date.now = () => clock() + 36e5;
  await load(join(base, 'supabase/functions/make/index.ts'));
  Date.now = clock;
  return served;
}
const now = await writer(root);
const was = await writer(older);
const [Trim, Out, Store, Phone, Raised, Calm, Examples] = await Promise.all(['supabase/functions/make/trim.ts', 'supabase/functions/make/outline.ts', 'supabase/functions/make/store.ts', 'src/lib/make.ts', 'supabase/functions/make/raised.ts', 'supabase/functions/make/calm.ts', 'supabase/functions/make/examples.ts'].map((f) => load(join(root, f))));

// Words changed on purpose since then: what was, said in today's words, so that nothing else can slip through.
const SINCE = [
  ['giving every pound a job', 'planning what all their money is for'], // 25 December 2026: YNAB's own line
  ['ready to assign, giving money', 'what is left to plan, giving money'],
];
const today = (calls) => JSON.parse(SINCE.reduce((t, [old, new_]) => t.replaceAll(old, new_), JSON.stringify(calls)));
const ask = async (h, body) => {
  S.calls = [];
  S.rows = [];
  const r = await h(new Request('http://fn.test/make', { method: 'POST', headers: { origin: 'capacitor://localhost' }, body: JSON.stringify({ code: 'web-tester', device: 'phone123456', ...body }) }));
  const text = await r.text();
  return { status: r.status, text, calls: h === was ? today(S.calls) : S.calls, rows: S.rows };
};
const big = (r) => r.calls.filter((b) => b.stream);
/** What an App Store request carries: its version, its age and the pass its wish was given. */
async function store(h, wish) {
  const r = await ask(h, { kind: 'wish', wish, code: 'app-ios', age: 'adult' });
  return { code: 'app-ios', age: 'adult', pass: JSON.parse(r.text).pass };
}

/* ---------- the pages ---------- */

const pagesIn = (d) => (existsSync(join(root, d)) ? readdirSync(join(root, d)).filter((f) => f.endsWith('.html')).map((f) => ({ name: `${d.split('/').pop()}/${f.replace('.html', '')}`, html: read(join(d, f)) })) : []);
const written = pagesIn('tests/kit/builds'); // written by the AI
const ours = pagesIn('kit/models'); // our ready-made apps, as a phone sends them
const whole = pagesIn('kit/out'); // the same with the design kit written in: never sent, but they are pages
const theirs = process.env.PAGES ? readdirSync(process.env.PAGES).filter((f) => f.endsWith('.html')).map((f, i) => ({ name: `kept elsewhere ${i + 1}`, html: readFileSync(join(process.env.PAGES, f), 'utf8') })) : [];
const KIT_PAGE = written[0].html;
const OLD_PAGE = KIT_PAGE.replace(/ data-kit="\d+"/, '');

await part('every fault our own check found reaches the AI', async () => {
  const long = 'Fix exactly these faults:\n' + Array.from({ length: 9 }, (_, i) => `${i + 1}. ${'Give the words room. '.repeat(11)}`).join('\n') + '\nTHE LAST FAULT';
  S.ai = {};
  const sent = async (more) => big(await ask(now, { kind: 'edit', wish: 'a water tracker', html: KIT_PAGE, ask: long, ...more }))[0].messages[0].content;
  ok('the last fault is there', (await sent({ fix: true })).includes('THE LAST FAULT'));
  ok('what a person types keeps its limit', !(await sent({})).includes('THE LAST FAULT'));
  return `${long.length} letters of faults, all of them sent`;
});

/* ---------- tokens and money ---------- */

const PLAIN = 4.05;
const PAGE = 2;
const USD = { in: 2 / 1e6, out: 10 / 1e6, write: 2.5 / 1e6, read: 0.1 / 1e6 };
const HAIKU = { in: 0.1 / 1e6, out: 0.5 / 1e6 };
const cents = (usd) => Math.round(usd * 10000) / 100;
/** Tokens in one request to the writer: its words, and its question, of which `page` letters are the app's own text. */
const tokens = (b, page) => ({ rules: b.system.reduce((n, x) => n + x.text.length, 0) / PLAIN, asked: page / PAGE + (b.messages[0].content.length - page) / PLAIN });
const k = (n) => Math.round(n).toLocaleString('en-GB');
const line = (...xs) => TABLES && console.log('| ' + xs.join(' | ') + ' |');

/* ---------- 1. with nothing on ---------- */

const APP = '{"t":"app","name":"Tally","kind":"a counter","like":""}';
const LOOK = 'a calm night. Colours: background #0d2125, raised surfaces #16333a, text #e6f1f0, main accent #a9d8dc, second accent #f1e8cf. Type: grotesk.';
const full = (kind, html = KIT_PAGE) => ({ kind, wish: 'a small app', app: APP, look: LOOK, answers: 'Who is it for?\n- me', must: '- A big number', html, ask: 'Make the number bigger', err: 'x is not defined', art: 'a cat', imp: '', device: 'phone123456' });
const STEPS = ['ask', 'design', 'code', 'edit', 'change', 'repair', 'whole', 'build', 'draw', 'plan', 'replan'];

// What the writer of descriptions is told is its own text (make/plan.ts), changed with the format (22 December 2026, row 7.7) and by nothing
// here: held against itself instead. The rest of its request is held against what it was, like everybody's.
const apart0 = (kind, calls) => (kind === 'plan' ? calls.map((c) => (c.stream ? { ...c, system: c.system.length } : c)) : calls);
// Haiku's rules go as a block that is kept since 23 December 2026: the words are what has to be the same.
const apart = (kind, calls) => apart0(kind, calls).map((c) => (/haiku/.test(c.model) && Array.isArray(c.system) ? { ...c, system: c.system.map((x) => x.text).join('') } : c));

await part('nothing on: every step is what it was, letter for letter', async () => {
  for (const settings of [{}, { shared_cache: true }]) {
    S.ai = settings;
    for (const way of ['the web link', 'the App Store version']) {
      // The shared block was never found in the App Store version's words: that is put right (see "the shared block").
      if (settings.shared_cache && way !== 'the web link') continue;
      for (const kind of STEPS) {
        for (const page of kind === 'edit' || kind === 'change' || kind === 'repair' ? [KIT_PAGE, OLD_PAGE, 'x'.repeat(900)] : [KIT_PAGE]) {
          const [a, b] = [];
          const got = [];
          for (const h of [now, was]) {
            const more = way === 'the web link' ? {} : await store(h, 'a small app');
            const r = await ask(h, { ...full(kind, page), ...more });
            // What the shared block has done for a change and for the questions since 24 December 2026 has a part of its own, below: here, the rest.
            const own = (c) => (settings.shared_cache && c.stream && (kind === 'ask' || kind === 'edit') ? { ...c, system: 0 } : c);
            got.push({ status: r.status, text: big(r).length ? '' : r.text, calls: apart(kind, r.calls).map(own) });
          }
          same(`${way}, ${kind}${settings.shared_cache ? ', with the shared block on' : ''}: the same requests`, got[0], got[1]);
          ok(`${way}, ${kind}: there was one to compare`, got[0].calls.some((c) => c.stream) || /plan/.test(kind), got[0]);
        }
      }
    }
  }
  S.ai = {};
  // Nobody but the lead may switch anything on by asking for it.
  const [plain, asked, leads] = [await ask(now, full('design')), await ask(now, { ...full('design'), cost: { trim: true, outline: true, shared: true } }), await ask(now, { ...full('design'), test: LEAD, cost: { trim: true, shared: true } })];
  same('a phone that asks for it gets what it always got', asked.calls, plain.calls);
  ok('a test of the lead’s own gets it for that one call', big(leads)[0].system.length === 2 && wordsOf(big(leads)[0]).length < wordsOf(big(plain)[0]).length - 5000);
  same('and the next call is as before', (await ask(now, full('design'))).calls, plain.calls);
  // Sonnet 5.6 (writer.ts), only where it is asked for, asked as it wants to be, with room to think on top of what a step may write.
  const next = big(await ask(now, { ...full('code'), test: LEAD, cost: { writer: '5.6' } }))[0];
  const usual = big(await ask(now, full('code')))[0];
  same('5.6 is asked as it takes it', [next.model, next.thinking, next.output_config, next.max_tokens - usual.max_tokens, wordsOf(next) === wordsOf(usual)], ['claude-sonnet-5-6', { type: 'adaptive' }, { effort: 'low' }, 16000, true]);
  same('and 5.5 as it was', [usual.model, usual.thinking, usual.output_config], ['claude-sonnet-5-5', { type: 'between_tools' }, undefined]);
  return `held against ${against.slice(0, 7)}`;
});

/* ---------- 2. the shorter rules ---------- */

const steps = {}; // the words of each step, as the web link sends them
for (const kind of ['design', 'code', 'edit']) steps[kind] = wordsOf(big(await ask(now, full(kind)))[0]);

await part('looks: three levels of depth, for a phone that has the parts', async () => {
  for (const kind of ['design', 'code', 'edit']) same(`${kind}: every line it takes the place of is there, once`, Raised.raisedMisses(steps[kind]), []);
  const kinds = ['design', 'code'];
  S.ai = {};
  for (const kind of kinds) same(`${kind}: while it is off, a phone that has them is told what every phone is`, wordsOf(big(await ask(now, { ...full(kind), raised: true }))[0]), wordsOf(big(await ask(now, full(kind)))[0]));
  S.ai = { looks: 'raised' };
  for (const kind of kinds) {
    const [old, has] = [wordsOf(big(await ask(now, full(kind)))[0]), wordsOf(big(await ask(now, { ...full(kind), raised: true }))[0])];
    ok(`${kind}: a phone without the parts is told nothing of them`, !/ui-band|ui-raised/.test(old) && /A PAGE, NOT A PILE OF BOXES/.test(old));
    ok(`${kind}: one with them is told what is raised and what never is`, /THREE LEVELS, NOT A PILE OF BOXES/.test(has) && /LEVEL 1, the band/.test(has) && /LEVEL 3, raised/.test(has) && !/Most screens need no card at all/.test(has) && /mend them: something raised that holds a heading/.test(has));
  }
  const edit = async (html) => wordsOf(big(await ask(now, { ...full('edit'), raised: true, html }))[0]);
  ok('an app without a band is not rebuilt by a small change', !/LEVEL 1, the band/.test(await edit(OLD_PAGE)));
  // What it names has to be in the kit.
  const css = read('kit/v1/kit.css');
  const told = [...new Set(read('supabase/functions/make/raised.ts').match(/\bui-(?:band|bigfig|over|raised|tile|figs)\b/g))];
  same('every part it names is in the kit', told.filter((c) => !css.includes(`.${c} {`)), []);
  S.ai = {};
});

await part('looks: the calm level, with nothing drawn by the AI', async () => {
  const CALM = { calm: true, near: ['weight', 'calories'], lately: ['ring', 'made up'] };
  const words = async (kind, more = {}) => wordsOf(big(await ask(now, { ...full(kind), ...more }))[0]);
  // Each thing it takes the place of is in some step, as the steps go out today (short rules on) and as they went before.
  S.ai = {};
  const all = {};
  for (const kind of ['ask', 'design', 'code', 'whole']) all[kind] = await words(kind);
  S.ai = { trim: true };
  for (const kind of ['design', 'code']) all[`${kind}, short`] = await words(kind);
  same('each section and line it takes the place of is there', Calm.calmMisses(Object.values(all).join('\n')).filter((m) => Object.values(all).every((w) => Calm.calmMisses(w).includes(m))), []);
  S.ai = {};
  for (const kind of ['design', 'code']) same(`${kind}: while it is off, a phone that has it is told what every phone is`, await words(kind, CALM), all[kind]);
  // On, in every version: no step may still ask for a drawing.
  const DRAWS = /signature (?:thing|illustration)|main scene|WORLD line|DRAW line|at least forty shapes|proper illustration|like a professional illustrator|small drawing|living illustration|How should it be drawn|(?<!Never )(?<!never )draw(?:s|n)? (?:it(?!self)|the real|a scene|each one|your own)/i;
  for (const settings of [{ looks: 'calm' }, { looks: 'calm', trim: true, outline: true, shared: true, near: true, writer: '5.6' }]) {
    S.ai = settings;
    for (const version of ['the web link', 'the App Store version'])
      for (const kind of ['ask', 'design', 'code', 'whole']) {
        const more = version === 'the web link' ? {} : await store(now, 'a small app');
        const has = await words(kind, { ...CALM, ...more });
        const hit = has.split('\n').find((l) => DRAWS.test(l) && !/^- (?:Before drawing|The level is|A picture is|Things that fall)/.test(l));
        ok(`${version}, ${kind}: nothing asks for a drawing`, !hit, hit && `${hit.match(DRAWS)[0]}: ${hit.slice(0, 300)}`);
        if (kind !== 'ask') ok(`${version}, ${kind}: it is told the level, the shapes and the objects`, /THE LOOK: A CALM, FINISHED IPHONE APP/.test(has) && /CHOOSE ITS SHAPE/.test(has) && has.includes(Calm.THINGS));
      }
    ok('a phone that cannot put the pictures in is told nothing of them', !/thing:apple/.test(await words('design')));
  }
  S.ai = { looks: 'calm' };
  const design = big(await ask(now, { ...full('design'), ...CALM }))[0].messages[0].content;
  ok('the design is handed the nearest finished app, and what the last ones opened with', /A FINISHED APP AT THE LEVEL/.test(design) && design.includes(Examples.EXAMPLES.weight.css) && /SHAPES USED LATELY\nring(?:\n|$)/.test(design));
  ok('one near none of ours still gets one', /A FINISHED APP AT THE LEVEL/.test(Examples.exampleFor([], 'who has my drill')) && /A FINISHED APP AT THE LEVEL/.test(Examples.exampleFor(['constructor'], 'x')));
  const edit = async (html) => wordsOf(big(await ask(now, { ...full('edit'), calm: true, html }))[0]);
  ok('a change to an app with drawings keeps the rules it was written by', !/A CALM, FINISHED/.test(await edit(KIT_PAGE)) && /A CALM, FINISHED/.test(await edit(KIT_PAGE.replace(/\nWORLD:|\nSTYLE:/, (x) => '\nSHAPE: list' + x).replace(/\nPALETTE:/, '\nSHAPE: list\nPALETTE:'))));
  S.ai = {};
  // What it names has to be there, and the examples as new as their apps.
  const pics = new Set(JSON.parse(read('public/kit3d/index.json')).names);
  same('every object it names is in the set', Calm.THINGS.split(' ').filter((n) => !pics.has(n) || !existsSync(join(root, `public/kit3d/${n}.webp`))), []);
  same('every shape that names an app of ours has its example', Calm.SHAPES.filter((s) => s.ours && !Examples.EXAMPLES[s.ours]).map((s) => s.id), []);
  const sum = (id) => createHash('sha256').update(read(`kit/models/${id}.html`)).digest('hex').slice(0, 16);
  same('no example is older than its app (python3 scripts/calm-examples.py)', Object.keys(Examples.EXAMPLES).filter((id) => Examples.EXAMPLES[id].of !== sum(id)), []);
  return `${Calm.SHAPES.length} shapes, ${Object.keys(Examples.EXAMPLES).length} examples`;
});

await part('trim: only what is measured goes', async () => {
  const missed = Object.values(steps).map((w) => {
    const m = new Set();
    Trim.shorter(w, m);
    return m;
  });
  same('each cut finds its line in some step', [...missed[0]].filter((x) => missed.every((m) => m.has(x))), []);
  // What a cut leans on has to be there: the names of the checks, in the files that measure.
  const measuring = ['laws', 'lint', 'fussy', 'walk'].map((f) => read(`src/lib/${f}.ts`)).join('\n');
  const names = [...new Set(Trim.CUTS.flatMap((c) => c.by.match(/\b[a-z]+(?:_[a-z]+)+\b|\b(?:glow|shouty|hype|greeting|covered)\b/g) || []))];
  same('every check that takes a rule’s place is there', names.filter((n) => !new RegExp(`['"\`]${n.replace(/^walk_/, '(?:walk_)?')}['"\`]`).test(measuring)), []);
  ok('and there are many', names.length > 20, names);
  const heads = (w) => Object.fromEntries(w.split(/\n\n(?=[A-Z][A-Z ,:'’-]{7,})/).map((s) => [s.split('\n')[0], s]));
  for (const [kind, web] of Object.entries(steps)) {
    for (const [way, before] of [['web', web], ['App Store', Store.forStore(web)]]) {
      const [a, b] = [new Set(), new Set()];
      Store.storeText(web, a);
      Store.storeText(Trim.shorter(web), b);
      if (way === 'App Store') same(`${kind}: what makes the App Store version’s words still finds its lines`, [...b].filter((x) => !a.has(x)), []);
      const after = way === 'web' ? Trim.shorter(web) : Store.forStore(Trim.shorter(web));
      const [x, y] = [heads(before), heads(after)];
      const kept = Object.keys(x).filter((h) => /WHAT YOU BUILD|THE CODE IS READ|IT MUST RUN|INTERNET AND THE AI|REAL PEOPLE|WHAT BRINGS THEM BACK|BRINGING THINGS IN|WHEN IT GUIDES|HOW MUCH APP|WHAT THEY MEANT|BUILT LIKE|SAVING/.test(h));
      ok(`${kind}, ${way}: what is never built, the seal, the AI, people and what is saved are among the headings`, kept.length >= 8, kept);
      same(`${kind}, ${way}: and each is word for word`, kept.filter((h) => x[h] !== y[h]), []);
      ok(`${kind}, ${way}: shorter`, after.length < before.length - 6000, before.length - after.length);
      ok(`${kind}, ${way}: no dash or exclamation mark of ours`, !/[—!]/.test(Trim.MEASURED));
    }
  }
  same('a change to an app from before the kit keeps every rule', Trim.trimmed('edit', steps.edit, OLD_PAGE), steps.edit);
  S.ai = { trim: true };
  for (const kind of ['ask', 'change', 'repair', 'whole', 'build', 'draw']) same(`${kind}: not touched by it`, (await ask(now, full(kind))).calls, (await ask(was, full(kind))).calls);
  S.ai = {};
  if (TABLES) {
    line('rule (how it starts)', 'what holds it now', 'letters before', 'after');
    const all = Object.values(steps).join('\n').split('\n').map((l) => l.trimStart());
    const lines = { design: steps.design.split('\n'), code: steps.code.split('\n'), edit: steps.edit.split('\n') };
    for (const c of Trim.CUTS) {
      const from = Object.values(lines).find((ls) => ls.some((l) => l.trimStart().startsWith(c.at)));
      const i = from.findIndex((l) => l.trimStart().startsWith(c.at));
      const before = from.slice(i, i + 1 + (c.more || 0)).join('\n').length;
      const after = c.swap ? c.swap.reduce((t, [a, b]) => t.split(a).join(b), from[i]).length : (c.to || '').length;
      line(c.at.replace(/^- /, '').slice(0, 70), c.by, before, after || 'gone');
    }
    line('(the list of what is measured, new)', '', 0, Trim.MEASURED.length);
    ok('no line is cut twice', new Set(Trim.CUTS.map((c) => c.at)).size === Trim.CUTS.length && all.length > 0);
  }
  return Object.entries(steps).map(([n, w]) => `${n} ${k(w.length)} to ${k(Trim.shorter(w).length)} letters`).join(', ');
});

/* ---------- 3. the shared block ---------- */

await part('the shared block: the same for the design and the code, in both versions', async () => {
  const out = [];
  for (const trim of [false, true]) {
    S.ai = { shared_cache: true, trim };
    for (const way of ['web', 'App Store']) {
      const more = way === 'web' ? {} : await store(now, 'a small app');
      const [d, c] = [big(await ask(now, { ...full('design'), ...more }))[0], big(await ask(now, { ...full('code'), ...more }))[0]];
      same(`${way}${trim ? ', trimmed' : ''}: two blocks each, and the first is one and the same`, [d.system.length, c.system.length, d.system[0].text === c.system[0].text], [2, 2, true]);
      ok(`${way}${trim ? ', trimmed' : ''}: most of the rules are in it`, d.system[0].text.length > 0.85 * wordsOf(d).length, d.system.map((x) => x.text.length));
      S.ai = { trim };
      const one = wordsOf(big(await ask(now, { ...full('design'), ...more }))[0]);
      S.ai = { shared_cache: true, trim };
      same(`${way}${trim ? ', trimmed' : ''}: nothing is lost or said twice`, d.system.map((x) => x.text).join('').replace(/\s+/g, '').length, one.replace(/\s+/g, '').length);
      if (!trim) out.push(`${way} ${k(d.system[0].text.length)} letters`);
    }
  }
  S.ai = {};
  return out.join(', ');
});

/* ---------- 3b. what else is not paid for twice (24 December 2026) ---------- */

const letters = (t) => t.replace(/\s+/g, '');
await part('a change begins with the rules the new app was written by', async () => {
  for (const trim of [false, true])
    for (const way of ['web', 'App Store']) {
      const name = `${way}${trim ? ', trimmed' : ''}`;
      const more = way === 'web' ? {} : await store(now, 'a small app');
      S.ai = { shared_cache: true, trim };
      const [c, e] = [big(await ask(now, { ...full('code'), ...more }))[0], big(await ask(now, { ...full('edit', KIT_PAGE), ...more }))[0]];
      same(`${name}: the very block, and only that one is kept`, [e.system.length, e.system[0].text === c.system[0].text, !!e.system[0].cache_control, !!e.system[1].cache_control], [2, true, true, false]);
      S.ai = { trim };
      const plain = wordsOf(big(await ask(now, { ...full('edit', KIT_PAGE), ...more }))[0]);
      const at = plain.indexOf('\nWHERE IT RUNS\n') + 1;
      ok(`${name}: every rule of an edit is there`, at > 0 && e.system[0].text.includes(plain.slice(at).trim()));
      same(`${name}: and so is what is its own, word for word`, e.system[1].text, plain.slice(0, at).trim().split('(below)').join('(above)'));
      S.ai = { shared_cache: true, trim };
      same(`${name}: a change to an app from before the kit is as it was`, big(await ask(now, { ...full('edit', OLD_PAGE), ...more }))[0].system.length, 1);
    }
  S.ai = {};
});

await part('the questions: their rules are kept only when somebody else has just asked', async () => {
  S.ai = { shared_cache: true };
  const [alone] = big(await ask(now, full('ask')));
  S.asks = 1;
  const [after] = big(await ask(now, full('ask')));
  S.asks = 0;
  S.ai = {};
  const [off] = big(await ask(now, full('ask')));
  same('alone, as plain words: nothing extra is paid', [typeof alone.system, alone.system === wordsOf(off)], ['string', true]);
  same('after another one, kept for the next', [after.system.length, !!after.system[0].cache_control, wordsOf(after) === wordsOf(off)], [1, true, true]);
  same('and with the setting off, as ever', !!off.system[0].cache_control, true);
});

await part('the questions: only the nearest ready-made apps', async () => {
  const out = [];
  const kinds = [...read('src/lib/models.ts').match(/MODEL_IDS[^=]*=\s*\[([^\]]+)\]/)[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
  ok('there are thirty-two', kinds.length === 32, kinds.length);
  for (const way of ['web', 'App Store']) {
    const more = way === 'web' ? {} : await store(now, 'a small app');
    S.ai = {};
    const before = wordsOf(big(await ask(now, { ...full('ask'), ...more, near: ['meals'] }))[0]);
    S.ai = { asks: 'near' };
    same(`${way}: a phone that does not say which are near is asked as before`, wordsOf(big(await ask(now, { ...full('ask'), ...more }))[0]), before);
    const all = {};
    for (const k of kinds) all[k] = big(await ask(now, { ...full('ask'), ...more, near: [k] }))[0];
    const sys = wordsOf(all.meals);
    ok(`${way}: what goes first is the same whatever is near`, kinds.every((k) => wordsOf(all[k]) === sys));
    const none = big(await ask(now, { ...full('ask'), ...more, near: [] }))[0];
    same(`${way}: with none near nothing is said`, [wordsOf(none) === sys, /WHAT OUR READY-MADE APP/.test(JSON.stringify(none.messages))], [true, false]);
    ok(`${way}: which kinds there are, and how to know them, is all still there`, kinds.every((k) => sys.includes(`\n- "${k}": `)));
    // Nothing is lost: each line that went is in the question of its own kind, word for word.
    const gone = before.split('\n').filter((l) => !sys.includes(l));
    const asked = Object.fromEntries(kinds.map((k) => [k, letters(JSON.stringify(all[k].messages))]));
    const has = gone.filter((l) => /^ {2}[a-z]+: /.test(l));
    same(`${way}: what each of them does`, has.filter((l) => !asked[l.trim().split(':')[0]]?.includes(letters(JSON.stringify(l.slice(l.indexOf(': ') + 2)).slice(1, -1)))), []);
    same(`${way}: one for each kind`, has.length, 32);
    const withs = gone.filter((l) => /^- With "/.test(l));
    // Whatever is near, or nothing: what is never written, the columns and the first line are there for every kind, since the AI may give any.
    const rules = before.split('\n').filter((l) => /^- With "[a-z]+", /.test(l)).map((l) => l.replace(/^- With "[a-z]+", (extras that fit, for example: .+?\.(?= [A-Z]|$) ?)?/, '')).filter(Boolean);
    same(`${way}: every rule in the notes stays for every kind`, [rules.length > 15, rules.filter((x) => !sys.includes(x))], [true, []]);
    same(`${way}: and the notes on each`, withs.filter((l) => { const [, k, t] = /^- With "([a-z]+)", .(.+?\.)(?= [A-Z]|$)/.exec(l); return !asked[k].includes(letters(JSON.stringify(t).slice(1, -1))); }), []);
    ok(`${way}: every kind has extras that suit it`, kinds.every((k) => /Extrasthatfit|extrasthatfit/i.test(asked[k])), kinds.filter((k) => !/extrasthatfit/i.test(asked[k])));
    same(`${way}: nothing else has gone`, gone.filter((l) => !has.includes(l) && !withs.includes(l)).map((l) => l.slice(0, 30)), ['- With a model, always write t', '- Then the questions offer onl', '- Check every option against t']);
    ok(`${way}: the rule to offer nothing it does already stands`, /All of it is in: no option offers any of it/.test(sys) && /what our ready-made app already does and the must list/.test(sys));
    const two = big(await ask(now, { ...full('ask'), ...more, near: ['meals', 'shopping', 'budget', 'nonsense'] }))[0].messages[0].content;
    ok(`${way}: two at most, and only ones we have`, /\n"meals": /.test(two) && /\n"shopping": /.test(two) && !/\n"budget": /.test(two));
    out.push(`${way} ${k(before.length)} to ${k(sys.length)} letters, and ${k(two.length - none.messages[0].content.length)} for two near ones`);
  }
  S.ai = {};
  return out.join('; ');
});

await part('the drawings: named, not written again', async () => {
  const D = await load(join(root, 'supabase/functions/make/drawings.ts'));
  let pages = 0;
  for (const p of [...written, ...ours]) {
    const n = D.numbered(p.html);
    if (!n) continue;
    pages += 1;
    ok(`${p.name}: without the numbers it is the page`, n.html.replace(/<!--ART \d+-->/g, '') === p.html);
    ok(`${p.name}: each is one whole drawing`, n.art.every((a) => /^<svg/i.test(a) && /<\/svg\s*>$/i.test(a) && (a.match(/<svg\b[^>]*[^/]>/gi) || []).length === (a.match(/<\/svg/gi) || []).length));
  }
  // fewer since the calm designs (25 December 2026), whose pictures are files and signs, not long drawings in the page
  ok('and there were pages with some', pages > 2, pages);
  const art = ['<svg class="a">' + 'x'.repeat(300) + '</svg>', '<svg class="b">$& $1</svg>'];
  const said = '<body><div><!--ART 1--></div><!-- a note --><p>1 < 2</p><!--ART 2--><!--ART 2--><!--ART 9--><script>x="<!--ART 1-->"</script></body></html>';
  const want = `<body><div>${art[0]}</div><!-- a note --><p>1 < 2</p>${art[1]}<script>x="<!--ART 1-->"</script></body></html>`;
  for (let size = 1; size < 40; size += 1) {
    const b = D.redraw(art);
    let got = '';
    for (let i = 0; i < said.length; i += size) got += b.put(said.slice(i, i + size));
    same(`put back when it comes ${size} letters at a time`, got + b.end(), want);
  }
  // The number and the drawing too: it is there once. Another drawing right behind a number is another drawing.
  for (const [what, came, out] of [['copied with its number', `<body>\n<!--ART 1-->\n${art[0]}<p>`, `<body>\n\n${art[0]}<p>`], ['another one behind it', `<body><!--ART 1--><svg class="z"></svg><p>`, `<body>${art[0]}<svg class="z"></svg><p>`]])
    for (let size = 1; size < 30; size += 1) {
      const b = D.redraw(art);
      let got = '';
      for (let i = 0; i < came.length; i += size) got += b.put(came.slice(i, i + size));
      same(`${what}, ${size} letters at a time`, got + b.end(), out);
    }
  same('one behind a script has no number', D.numbered(`<body><script>1</script>${art[0]}</body>`), null);
  S.ai = { drawings: 'kept' };
  const page = KIT_PAGE.replace(/<body[^>]*>/, (m) => m + art[0]);
  S.whole = '<body><!--ART 1--><script>1</script></body></html>';
  const r = await ask(now, full('code', page));
  S.whole = '<<<<<<< SEARCH\nx\n=======\ny\n>>>>>>> REPLACE';
  ok('through the function: the writer is told', /THE DRAWINGS YOU KEEP/.test(big(r)[0].messages[0].content) && big(r)[0].messages[0].content.includes('<!--ART 1-->' + art[0]));
  ok('and the phone gets the drawing', r.text.includes(art[0]) && !/ART 1/.test(r.text), r.text.slice(0, 200));
  S.ai = {};
  return `${pages} pages`;
});

/* ---------- 4. the page in parts ---------- */

await part('parts: every page is cut up and joined again, letter for letter', async () => {
  const all = [...written, ...ours, ...whole, ...theirs];
  let units = 0;
  let slow = 0;
  for (const p of all) {
    const t0 = performance.now();
    const cut = Out.cutUp(p.html);
    slow = Math.max(slow, performance.now() - t0);
    ok(`${p.name}: joined, it is the page`, cut.parts.map((x) => p.html.slice(x.from, x.to)).join('') === p.html);
    ok(`${p.name}: nothing left out, and nothing empty`, cut.parts.every((x, i) => x.from === (i ? cut.parts[i - 1].to : 0) && x.to > x.from));
    // Where a part of the script begins, a statement begins (or a case of a switch): held against a real parser.
    const starts = new Set();
    for (const m of p.html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\btype\s*=\s*["']?(?!text\/javascript|module)/i.test(m[1])) continue;
      const at = m.index + m[0].indexOf('>') + 1;
      const go = (n) => {
        if (!n || typeof n !== 'object') return;
        if (typeof n.start === 'number' && /(?:Statement|Declaration|Case)$/.test(n.type || '')) starts.add(at + n.start);
        for (const x in n) if (x !== 'type') Array.isArray(n[x]) ? n[x].forEach(go) : go(n[x]);
      };
      go(parseAst(m[2], { lang: 'js', sourceType: /module/.test(m[1]) ? 'module' : 'script' }).body.length ? { body: parseAst(m[2], { lang: 'js', sourceType: /module/.test(m[1]) ? 'module' : 'script' }).body } : null);
    }
    const code = cut.parts.filter((x) => x.kind === 'script').flatMap((x) => x.units);
    units += code.length;
    const first = (u) => u.from + /^(?:\s|\/\*[\s\S]*?\*\/|\/\/[^\n]*(?:\n|$))*/.exec(p.html.slice(u.from, u.to))[0].length;
    const odd = code.filter((u) => first(u) < u.to && !starts.has(first(u)));
    same(`${p.name}: no piece of the script begins inside a statement`, odd.length, 0);
    ok(`${p.name}: a page that nobody touched is not found broken`, Out.settle(p.html, [{ from: 0, to: p.html.length }], `<<<<<<< SEARCH\n${p.html.slice(0, 60)}\n=======\n${p.html.slice(0, 60)}\n>>>>>>> REPLACE`).ok);
  }
  return `${all.length} pages (${written.length} written by the AI, ${ours.length} of ours, ${whole.length} with the kit in them${theirs.length ? `, ${theirs.length} kept elsewhere` : ''}), ${k(units)} pieces of script, at most ${Math.round(slow)} ms each`;
});

/* ---------- 5. the edits, put back ---------- */

const edit = (a, b) => `<<<<<<< SEARCH\n${a}\n=======\n${b}\n>>>>>>> REPLACE`;
await part('put back: the phone finds each edit in the whole page, and makes the page that was meant', async () => {
  let seed = 7;
  const any = (n) => (seed = (seed * 48271) % 2147483647) % n;
  let done = 0;
  let longer = 0;
  for (const p of [...written, ...ours, ...theirs]) {
    const cut = Out.cutUp(p.html);
    for (let i = 0; i < 12; i += 1) {
      const { ranges } = Out.choose(cut, '', [any(cut.parts.length), any(cut.parts.length)].map((x) => cut.parts[x].id));
      // One to three lines from somewhere in what was sent, as somebody would quote them; now and then a few words of one line.
      const r = ranges[any(ranges.length)];
      const lines = p.html.slice(r.from, r.to).split('\n');
      const at = any(lines.length);
      let find = lines.slice(at, at + 1 + any(3)).join('\n');
      if (i % 4 === 0) find = find.slice(0, 14 + any(20));
      if (!find.trim() || find.endsWith('\r')) continue;
      const places = (t, s, x) => t.split(x).length - 1 - 0 * s;
      const inside = ranges.filter((x) => p.html.slice(x.from, x.to).includes(find));
      const one = inside.length === 1 && places(p.html.slice(inside[0].from, inside[0].to), 0, find) === 1 && p.html.indexOf(find, p.html.indexOf(find, inside[0].from) + 1) !== p.html.indexOf(find, inside[0].from) + 0;
      const from = inside.length ? p.html.indexOf(find, inside[0].from) : -1;
      const got = Out.settle(p.html, ranges, edit(find, find + '\u00a0'));
      if (!one) continue;
      if (!got.ok) {
        // A cut in the middle of a name takes that name away: refusing it is right.
        const split = /[\w$]$/.test(find) && /^[\w$]/.test(p.html.slice(from + find.length));
        ok(`${p.name}: ${got.why}`, got.why === 'twice' || ((got.why === 'gone' || got.why === 'nowhere') && split), find.slice(0, 80));
        continue;
      }
      done += 1;
      const meant = p.html.slice(0, from + find.length) + '\u00a0' + p.html.slice(from + find.length);
      const phone = Phone.applyEdits(p.html, got.text);
      ok(`${p.name}: the page that was meant`, got.html === meant && phone.ok && phone.html === meant, find.slice(0, 80));
      if (p.html.split(find).length > 2) longer += 1;
    }
  }
  ok('enough of them', done > 300, done);
  ok('some stood in the whole page twice, and were made longer', longer > 5, longer);
  // Edits that build on each other, one that is off by its spaces, and one whose line ends are a computer's.
  const page = `<!doctype html><html data-kit="1"><head><title>x</title><style>\n.aa{color:red}\n.ab{color:blue}\n</style></head><body><p>One\n<p>Two\n<script>\nlet n = 1;\n  function add() { n += 1; }\nadd();\n</script></body></html>`;
  const all = [{ from: 0, to: page.length }];
  const both = Out.settle(page, all, [edit('<p>One', '<p>One and a half'), edit('<p>One and a half\n<p>Two', '<p>Three')].join('\n'));
  same('a later edit may quote what an earlier one wrote', [both.ok, both.html?.includes('<body><p>Three'), Phone.applyEdits(page, both.text).html === both.html], [true, true, true]);
  const loose = Out.settle(page, all, edit('function add() { n += 1; }   \n    add();', 'function add() { n += 2; }\nadd();'));
  same('one that is off by its spaces is found, and goes out as the page has it', [loose.ok, loose.html?.includes('  function add() { n += 2; }\nadd();'), Phone.applyEdits(page, loose.text).html === loose.html], [true, true, true]);
  const dos = page.replace(/\n/g, '\r\n');
  const crlf = Out.settle(dos, [{ from: 0, to: dos.length }], edit('<p>One\r\n<p>Two', '<p>Three').replace(/\n(?=[=>])/g, '\r\n'));
  same('and a page with a computer’s line ends', [crlf.ok, Phone.applyEdits(dos, crlf.text || '').html === crlf.html], [true, true]);
  return `${done} edits, ${longer} of them of words that stand in the page more than once`;
});

/* ---------- 6. twenty changes ---------- */

// Each: the page, what somebody would type, what I would point at in the outline alone (words of its lines; Haiku's place is taken by me),
// and what a person who knows the page would say the change touches (its own text).
const CHANGES = [
  ['builds/17dec-kit-xmas', 'Add a box for the size on each gift, and show it on the gift’s row', ['sheet #giftSheet', 'openGift(', 'giftRow('], ['id="gName"', 'function openGift', "$('gSave').onclick", 'function giftRow']],
  ['builds/17dec-kit-xmas', 'On the first screen, say how many gifts are still to wrap', ['screen #home (2 of 3)', 'renderTop('], ['id="fBought"', 'function stats', 'function renderTop']],
  ['builds/17dec-kit-xmas', 'In Secret Santa, let me say which two people must not draw each other', ['screen #santa', 'renderSanta('], ['id="saNames"', "$('saDraw').onclick", 'function renderSanta']],
  ['builds/17dec-kit-xmas', 'Group the food by meal, Christmas Eve first', ['renderFood('], ["meals=['Christmas Eve'", 'function renderFood']],
  ['builds/17dec-kit-sleep', 'Let me add a nap in the day that does not count as a night', ['screen #home (2 of 2)', 'sheet #nightSheet', 'openNight(', 'draw()', 'lastN('], ['id="addPast"', 'id="nBed"', 'function openNight', "$('#nSave').onclick", 'function draw()', 'function lastN']],
  ['builds/17dec-kit-sleep', 'Show the tags under each night in my history', ['renderHist('], ['function renderHist', "TAGS=['Caffeine'"]],
  ['builds/17dec-kit-sleep', 'Set the sleep goal in steps of half an hour', ['screen #set (2 of 2)', 'bedNote(', 'stepper('], ['id="sGoal"', "stepper('#sGoal'", 'function stepper']],
  ['builds/17dec-kit-urge', 'Make the breathing slower: in for 4, hold for 7, out for 8', ['breathe(', '.ul-breath'], ['function breathe', '.ul-breath i{']],
  ['builds/17dec-kit-urge', 'Let me choose more than one thing that set it off', ['sheet #slipS', 'openSlip(', 'renderProg('], ['id="slipch"', 'function chips()', "$('slipsave').onclick", 'function renderProg']],
  ['builds/17dec-kit-urge', 'Show how much money I have saved. I used to spend £12 a day', ['screen #home (2 of 3)', 'render()'], ['id="f1"', 'function render()', 'const clean=']],
  ['models/water', 'Add squash to the drinks I can pick', ['KINDS, TYPES'], ['var KINDS = [', 'var TYPES = {}']],
  ['models/water', 'Let me undo it when I tap the wrong cup', ['addDrink(', 'removeDrink('], ['function addDrink', 'function removeDrink']],
  ['models/water', 'Show litres in the history, not ml', ['renderHist(', 'amt(ml)'], ['function renderHist', 'var amt = ']],
  ['models/habits', 'Let me put a habit on hold for a week without losing my run', ['run(h)', 'skipped(h,k)', 'actHTML('], ['function run(h)', 'var skipped = ', 'function actHTML']],
  ['models/habits', 'When the timer ends, ring twice and a bit louder', ['chime()', 'finishTimer('], ['function chime()', 'function finishTimer()']],
  ['models/budget', 'Put the bills that are due this week at the top of the first screen', ['screen #pl', 'renderPlan(', 'dueText(', 'billsIn('], ['id="rta"', 'function renderPlan()', 'function dueText']],
  ['models/budget', 'Let me mark a bill as shared, so that only my half counts', ['sheet #sh-bill', 'openBill(', 'bi-save: click', 'billsIn(', 'renderBills('], ['id="bi-body"', 'function openBill', "$('#bi-save').onclick", 'function billsIn', 'function renderBills']],
  ['models/workouts', 'Let me write how hard each set felt, from 1 to 10', ['exBlock(', 'numIn(', 'setText(', 'wireLive('], ['function exBlock', 'function numIn', 'var setText = ', 'function wireLive']],
  ['models/workouts', 'Start the rest timer at 90 seconds for every exercise', ['startRest(', 'renderSet()', 'restMenu('], ['function startRest', "$('#s-rest').onclick", 'function restMenu']],
  ['builds/17dec-kit-xmas', 'Fix exactly these faults in how the app looks and works, and change nothing else (keep every feature, word, colour meaning, saved key and behaviour):\n1. "days to go" and "gifts bought" stand 5 points apart, and every other gap on the screen is 12: give them the same.\n2. These button or chip labels are squeezed onto two or more lines: "Still to buy".', ['screen #home (2 of 3)', 'screen #home (3 of 3)', '.cp-unit'], ['id="cpUnit"', 'id="fBought"', '.cp-unit{', 'Still to buy']],
];
const byName = new Map([...written, ...ours].map((p) => [p.name, p]));
const EDIT_USER = 2337; // tokens written by a change, on average, over eight days of the log
/** What one change costs: as it is, and by parts, each with the rules read afresh and from the cache. */
function price(p, ranges, q, today) {
  const a = tokens(today, p.html.length);
  const shownLetters = q.user.length - (today.messages[0].content.length - p.html.length);
  const b = tokens({ system: q.system, messages: [{ content: q.user }] }, shownLetters);
  const pick = Out.PICK_SYS.length / PLAIN + Out.pickAsk(Out.cutUp(p.html), 'a small app', 'a change').length / PAGE;
  const sum = (t, warm, out) => (t.rules * (warm ? USD.read : USD.write) + t.asked * USD.in + out * USD.out) * 100;
  return {
    letters: [p.html.length, shownLetters],
    asked: [a.asked, b.asked],
    all: [a.rules * 1.25 + a.asked, b.rules * 1.25 + b.asked + pick * (HAIKU.in / USD.in)],
    warm: [a.rules * 0.05 + a.asked, b.rules * 0.05 + b.asked + pick * (HAIKU.in / USD.in)],
    cents: [sum(a, false, EDIT_USER), sum(b, false, EDIT_USER) + (pick * HAIKU.in + 80 * HAIKU.out) * 100],
    centsWarm: [sum(a, true, EDIT_USER), sum(b, true, EDIT_USER) + (pick * HAIKU.in + 80 * HAIKU.out) * 100],
  };
}
const todays = async (h, p, words = 'a change', more = {}) => big(await ask(h, { ...full('edit', p.html), ask: words, ...more }))[0];
const byParts = (p, words, picked, today, design = '') => {
  const cut = Out.cutUp(p.html);
  return { cut, q: Out.byParts({ html: p.html, ask: words, system: wordsOf(today), user: today.messages[0].content, design }, cut, picked) };
};

await part('changes: what a person would say each of the twenty touches is in what is sent', async () => {
  // The server reads 260,000 letters of a page, and a change adds to it: a page of ours that is nearly there loses its end (the workout app, 25 December 2026).
  for (const p of ours) ok(`${p.name}: there is room for changes in what the server reads`, p.html.length < 250000, p.html.length);
  let alone = 0;
  let needs = 0;
  let less = 0;
  let still = 0;
  line('page', 'the change', 'picked', 'sent', 'letters of the page sent', 'without a pick');
  for (const [name, words, points, wants] of CHANGES) {
    const p = byName.get(name);
    const today = await todays(now, p, words);
    const cut = Out.cutUp(p.html);
    const outline = Out.pickAsk(cut, '', '').split('\n');
    const picked = points.map((x) => outline.find((l) => /^[TSMJ]\d+ /.test(l) && l.includes(x))?.split(' ')[0] || `not in the outline: ${x}`);
    ok(`${words.slice(0, 40)}: the outline has a line for each`, picked.every((x) => /^[TSMJ]\d+$/.test(x)), picked);
    const sent = (ids) => {
      const { ranges, letters, ids: names } = Out.choose(cut, words, ids);
      const missing = wants.filter((w) => {
        const at = p.html.indexOf(w);
        if (at < 0) problems.push(`the page has no ${w}`);
        return !ranges.some((r) => at >= r.from && at + w.length <= r.to);
      });
      return { missing, letters, names };
    };
    const got = sent(picked);
    same(`${words.slice(0, 40)}: all of it is sent`, got.missing, []);
    const { q } = byParts(p, words, picked, today);
    ok(`${words.slice(0, 40)}: and it is not the whole page`, !!q, got.letters);
    // How much of it plain code finds by itself, and with one part fewer picked: how far a pick may be off.
    const none = sent([]);
    needs += wants.length;
    alone += wants.length - none.missing.length;
    if (picked.length > 1) for (const x of picked) (less += 1), (still += sent(picked.filter((y) => y !== x)).missing.length ? 0 : 1);
    line(name, words.slice(0, 60), picked.join(' '), got.names.join(' '), `${k(got.letters)} of ${k(p.html.length)}`, `${wants.length - none.missing.length} of ${wants.length}`);
  }
  return `with no pick at all plain code sends ${alone} of the ${needs} things they touch; with one part left out of the pick, all of them in ${still} of ${less} tries`;
});

/* ---------- 7. through the function ---------- */

const XMAS = byName.get('builds/17dec-kit-xmas');
const WORDS = CHANGES[0][1];
const PICKED = { change: 'x', parts: ['M8', 'J8', 'J4'], whole: false };
const ROW = "const sub=[stLab[g.s],g.store].filter(Boolean)";
const GOOD = edit(ROW, "const sub=[stLab[g.s],g.store,g.nwSize].filter(Boolean)");
const kindOf = (b) => (isPick(b) ? 'pick' : b.stream ? 'whole' : 'parts');

await part('a change by parts, through the function: what goes out, what comes back, what is written down', async () => {
  for (const way of ['web', 'App Store']) {
    for (const trim of [false, true]) {
      S.ai = { trim };
      const more = () => (way === 'web' ? {} : store(now, 'a small app'));
      const today = await todays(now, XMAS, WORDS, await more());
      S.ai = { trim, outline: true };
      S.pick = PICKED;
      S.parts = GOOD;
      const r = await ask(now, { ...full('edit', XMAS.html), ask: WORDS, ...(await more()) });
      const calls = r.calls.filter((b) => isPick(b) || b.stream || kindOf(b) === 'parts' && /THE PARTS THIS CHANGE TOUCHES/.test(b.messages[0].content));
      const at = `${way}${trim ? ', trimmed' : ''}`;
      same(`${at}: one small question and one for the edits`, calls.map(kindOf), ['pick', 'parts']);
      const q = calls[1];
      const page = today.messages[0].content.slice(today.messages[0].content.indexOf('\n') + 1).split('\n\nHOW THIS APP IS BUILT\n')[0];
      ok(`${at}: the rules are the step’s own, whole, in a block that is kept`, wordsOf(today).endsWith(q.system[0].text) && q.system[0].cache_control?.type === 'ephemeral' && /^WHERE IT RUNS\n/.test(q.system[0].text), q.system[0].text.slice(0, 80));
      ok(`${at}: what is never built is among them`, (way === 'web' ? /WHAT YOU BUILD, AND THE LITTLE YOU DO NOT/ : /WHAT YOU BUILD, AND WHAT YOU DO NOT/).test(q.system[0].text) && /<!--declined-->/.test(q.system[1].text));
      ok(`${at}: the question is today’s, with parts in the place of the page`, today.messages[0].content.split(page).join('') === q.messages[0].content.replace(/ITS OUTLINE[\s\S]*?\n===\n\nNEW NAMES\nbegin with \w+/, ''));
      ok(`${at}: most of the page is not in it`, q.messages[0].content.length < today.messages[0].content.length * 0.72 && !q.messages[0].content.includes('function renderChk'), [q.messages[0].content.length, today.messages[0].content.length]);
      const got = Phone.applyEdits(XMAS.html, r.text.trim());
      ok(`${at}: the phone puts it in as ever`, got.ok && got.html === XMAS.html.replace(ROW, () => ROW.replace('g.store]', 'g.store,g.nwSize]')), r.text.slice(0, 200));
      const rows = r.rows.filter((x) => /^(?:app_edit|net_parts)$/.test(x.kind));
      same(`${at}: written down: the small question by itself, the change as a change`, rows.map((x) => [x.kind, x.ok, x.err, x.tokens_in, x.tokens_out, Number(x.cost_usd.toFixed(5))]), [
        ['net_parts', true, null, 4000, 60, Number((4000 * HAIKU.in + 60 * HAIKU.out).toFixed(5))],
        ['app_edit', true, null, 34000, 700, Number((34000 * USD.in + 700 * USD.out).toFixed(5))],
      ]);
      ok(`${at}: and none of their words`, !JSON.stringify(rows).includes('gift'));
    }
  }
  S.ai = { outline: true, shared_cache: true };
  const r = await ask(now, { ...full('edit', XMAS.html), ask: WORDS });
  const d = big(await ask(now, full('design')))[0];
  same('with the shared block on, a change to an app on the kit begins with the block a build has just read', r.calls[1].system[0].text, d.system[0].text);
  const old = await ask(now, { ...full('edit', XMAS.html.replace(/ data-kit="\d+"/, '')), ask: WORDS });
  ok('one from before the kit does not', /^WHERE IT RUNS\n/.test(old.calls[1].system[0].text));
  S.ai = {};
});

await part('and every way back to the whole page', async () => {
  S.ai = {};
  const today = await todays(now, XMAS, WORDS);
  const cut = Out.cutUp(XMAS.html);
  const far = cut.html.slice(cut.html.indexOf('function renderChk'), cut.html.indexOf('function renderChk') + 60).split('\n')[0];
  const never = (init) => new Promise((_y, n) => init.signal.addEventListener('abort', () => n(Object.assign(new Error('stopped'), { name: 'AbortError' }))));
  const busy = () => new Response('{"error":{"type":"overloaded_error"}}', { status: 529 });
  const timers = globalThis.setTimeout;
  globalThis.setTimeout = (f, ms, ...a) => timers(f, ms === 45000 ? 40 : ms, ...a); // its patience, made short
  const ways = [
    // [what happens, the pick, the answer by parts, why, the calls]
    ['the change is everywhere', { ...PICKED, whole: true }, GOOD, 'whole', 2],
    ['the pick names nothing', { ...PICKED, parts: [] }, GOOD, 'nothing', 2],
    ['the pick names parts there are not', { ...PICKED, parts: ['J99', 'everything'] }, GOOD, 'nothing', 2],
    ['the pick names nearly all of it', { ...PICKED, parts: cut.parts.map((p) => p.id) }, GOOD, 'most', 2],
    ['the pick cannot be read', () => said('I would look at the gifts'), GOOD, 'unread', 2],
    ['the pick is busy', busy, GOOD, 'api_529', 2],
    ['a part is missing', PICKED, '<!--more-->', 'more', 3],
    ['it wants the page written again', PICKED, '<!--rewrite-->', 'rewrite', 3],
    ['the answer is cut short', PICKED, () => said(GOOD.slice(0, 40), 'max_tokens'), 'cut', 3],
    ['no edits', PICKED, 'It is already there.', 'none', 3],
    ['an edit outside its parts', PICKED, edit(far, far + ' '), 'outside', 3],
    ['an edit of something that is nowhere', PICKED, edit('function giftRows(gift) {', 'x'), 'missing', 3],
    ['an edit that fits twice', PICKED, edit('</div>', '</div><p>x'), 'twice', 3],
    ['code that no longer closes', PICKED, edit(ROW, ROW + ";if(g.nw){"), 'broken', 3],
    ['an apostrophe that ends a string', PICKED, edit(ROW, ROW + ";const nwA='it's here';"), 'broken', 3],
    ['an id the page has already', PICKED, edit('id="gName"', 'id="gName"><input id="gWho"'), 'id', 3],
    ['a function the app has already', PICKED, edit('function giftRow(g){', 'function match(g){return true}\nfunction giftRow(g){'), 'name', 3],
    ['a call of something that is nowhere', PICKED, edit(ROW, ROW + ';nwSizeText(g)'), 'nowhere', 3],
    ['a function given another name while others call it', PICKED, edit('function giftRow(g){', 'function nwGiftRow(g){'), 'gone', 3],
    ['a box taken out while something still reads it', PICKED, edit('id="gName"', 'id="nwName"'), 'gone', 3],
    ['the answer takes too long', PICKED, never, 'slow', 3],
    ['the writer is busy', PICKED, busy, null, 3],
  ];
  for (const trim of [false, true]) {
    S.ai = { trim };
    const before = await todays(now, XMAS, WORDS);
    S.ai = { trim, outline: true };
    for (const [what, pick, parts, why, n] of ways) {
      S.pick = pick;
      S.parts = parts;
      const r = await ask(now, { ...full('edit', XMAS.html), ask: WORDS });
      const last = r.calls.at(-1);
      same(`${what}: the whole page is asked for after all`, [r.calls.length, kindOf(last), r.status, r.text], [n, 'whole', 200, S.whole]);
      same(`${what}: the very question of today`, last.messages, before.messages);
      const head = wordsOf(before).slice(0, wordsOf(before).indexOf('WHERE IT RUNS')).trim();
      same(`${what}: in today’s words, the rules first`, last.system.map((x) => x.text), [wordsOf(before).slice(wordsOf(before).indexOf('WHERE IT RUNS')), head.split('(below)').join('(above)')]);
      const said2 = r.rows.filter((x) => x.kind === 'net_parts').map((x) => x.err);
      same(`${what}: and it is written down why`, said2, why === null ? [null] : n === 2 ? [why] : [null, why]);
      if (n === 3 && why && why !== 'slow') ok(`${what}: with what it cost`, r.rows.find((x) => x.err === why).cost_usd > 0.05 && r.calls[1].system[0].text === last.system[0].text);
      if (why === 'slow') ok('given up on: written down as something, not as nothing', r.rows.find((x) => x.err === 'slow').cost_usd > 0.04);
    }
  }
  globalThis.setTimeout = timers;
  S.ai = { outline: true };
  S.pick = PICKED;
  for (const [what, parts, want] of [
    ['a change that is not made', '<!--declined:care-->', '<!--declined:care-->'],
    ['Claude’s own stop', () => said('', 'refusal', undefined, { stop_details: { category: 'x' } }), /declined/],
  ]) {
    S.parts = parts;
    const r = await ask(now, { ...full('edit', XMAS.html), ask: WORDS });
    ok(`${what}: passed on as it is, and not asked twice`, !r.calls.some((b) => b.stream) && (typeof want === 'string' ? r.text === want : want.test(r.text)), r.text);
  }
  const small = await ask(now, full('edit', 'x'.repeat(900)));
  S.ai = {};
  same('a small app: nothing is asked first, and all is as today', small.calls, (await ask(was, full('edit', 'x'.repeat(900)))).calls);
  S.ai = { outline: true };
  for (const kind of STEPS.filter((x) => x !== 'edit')) {
    const a = await ask(now, full(kind));
    S.ai = {};
    same(`${kind}: not touched by it`, apart(kind, a.calls), apart(kind, (await ask(was, full(kind))).calls));
    if (kind === 'plan') same('plan: nor a word of what its writer is told', a.calls, (await ask(now, full(kind))).calls);
    S.ai = { outline: true };
  }
  S.ai = {};
  return `${ways.length} ways`;
});

/* ---------- 8. what it comes to ---------- */

await part('what a change costs, for each page', async () => {
  // A change to one screen or one sheet, for every one the app has (in an app from before the kit: one piece of its markup): that part and
  // the two pieces of script that work on it most.
  const typical = (p, today, design) => {
    const cut = Out.cutUp(p.html);
    const outline = Out.pickAsk(cut, '', '').split('\n');
    const lineFor = (id) => outline.find((l) => l.startsWith(id + ' ')) || '';
    const got = [];
    const marks = cut.parts.filter((x) => x.kind === 'markup' && x.name && x.name !== 'notes');
    const screens = marks.filter((x) => /^(?:screen|sheet) /.test(x.name));
    for (const m of screens.length ? screens : marks) {
      const ids = [...new Set([...p.html.slice(m.from, m.to).matchAll(/\sid="([\w-]+)"/g)].map((x) => '#' + x[1]))];
      const js = cut.parts.filter((x) => x.kind === 'script').map((x) => ({ id: x.id, n: ids.filter((i) => lineFor(x.id).split(/[ |]/).includes(i)).length })).sort((a, b) => b.n - a.n).slice(0, 2).map((x) => x.id);
      const { q } = byParts(p, 'a change', [m.id, ...js], today, design);
      got.push(q ? price(p, null, q, today) : null);
    }
    return got;
  };
  const mean = (xs) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const rows = [];
  S.ai = {};
  for (const p of [...written, ...ours, ...theirs]) {
    if (p.html.length < 20000) continue;
    const today = await todays(now, p);
    const got = typical(p, today, '').filter(Boolean);
    if (!got.length) continue;
    rows.push({ p, n: got.length, asked: [got[0].asked[0], mean(got.map((x) => x.asked[1]))], all: [got[0].all[0], mean(got.map((x) => x.all[1]))], warm: [got[0].warm[0], mean(got.map((x) => x.warm[1]))], cents: [got[0].cents[0], mean(got.map((x) => x.cents[1]))], centsWarm: [got[0].centsWarm[0], mean(got.map((x) => x.centsWarm[1]))] });
  }
  line('page', 'letters', 'its question, tokens now', 'by parts', 'all that goes in, now', 'by parts', 'by parts, rules in the cache', 'US cents now', 'by parts', 'by parts, rules in the cache');
  for (const r of rows) line(r.p.name, k(r.p.html.length), k(r.asked[0]), k(r.asked[1]), k(r.all[0]), k(r.all[1]), k(r.warm[1]), r.cents[0].toFixed(1), r.cents[1].toFixed(1), r.centsWarm[1].toFixed(1));
  ok('less for every page', rows.every((r) => r.all[1] < r.all[0] && r.cents[1] < r.cents[0]), rows.filter((r) => r.cents[1] >= r.cents[0]).map((r) => r.p.name));
  const avg = (key, i) => mean(rows.map((r) => r[key][i]));
  line('all of them', k(mean(rows.map((r) => r.p.html.length))), k(avg('asked', 0)), k(avg('asked', 1)), k(avg('all', 0)), k(avg('all', 1)), k(avg('warm', 1)), avg('cents', 0).toFixed(1), avg('cents', 1).toFixed(1), avg('centsWarm', 1).toFixed(1));
  return `${rows.length} pages: ${avg('cents', 0).toFixed(1)} cents now, ${avg('cents', 1).toFixed(1)} by parts, ${avg('centsWarm', 1).toFixed(1)} when the rules are in the cache`;
});

await part('what an app costs, on the same twelve wishes', async () => {
  const wishes = JSON.parse(read('kit/plan/wishes.json')).wishes;
  // What the steps write and what the code step is given of the design cannot be known without the AI: the averages of the log.
  const WRITES = { ask: 1556, design: 5717, code: 20175 };
  const designed = KIT_PAGE.replace(/<script>[\s\S]*<\/script>/, '').slice(0, WRITES.design * PAGE);
  const total = { now: 0, trim: 0, shared: 0, both: 0 };
  line('wish', 'step', 'rules, tokens', 'trimmed', 'question, tokens', 'US cents now', 'trimmed', 'shared block', 'both');
  const sums = { ask: [0, 0, 0, 0], design: [0, 0, 0, 0], code: [0, 0, 0, 0] };
  for (const w of wishes) {
    const said1 = { wish: w.typed, answers: `Who is it for?\n- ${w.who}\n\nWhat should it feel like?\n- ${w.taste}`, must: w.wants.map((x) => '- ' + x).join('\n'), app: APP, look: LOOK };
    for (const kind of ['ask', 'design', 'code']) {
      const by = {};
      for (const [name, settings] of [['now', {}], ['trim', { trim: true }], ['shared', { shared_cache: true }], ['both', { trim: true, shared_cache: true }]]) {
        S.ai = settings;
        const b = big(await ask(now, { kind, ...said1, html: kind === 'code' ? designed : '' }))[0];
        const kept = Array.isArray(b.system);
        const t = (kept ? b.system : [{ text: b.system }]).map((x) => x.text.length / PLAIN);
        const asked = (kind === 'code' ? designed.length / PAGE : 0) + (b.messages[0].content.length - (kind === 'code' ? designed.length : 0)) / PLAIN;
        // The code step finds the shared block in the cache: the design step, a moment before, put it there.
        const usd = t.reduce((n, x, i) => n + x * (!kept ? USD.in : kind === 'code' && t.length === 2 && i === 0 ? USD.read : USD.write), 0) + asked * USD.in + WRITES[kind] * USD.out;
        by[name] = { rules: t.reduce((a, c) => a + c, 0), asked, usd };
        total[name] += usd / wishes.length;
      }
      ['now', 'trim', 'shared', 'both'].forEach((n, i) => (sums[kind][i] += by[n].usd / wishes.length));
      line(w.key, kind, k(by.now.rules), k(by.trim.rules), k(by.now.asked), ...['now', 'trim', 'shared', 'both'].map((n) => cents(by[n].usd).toFixed(1)));
    }
  }
  S.ai = {};
  for (const [kind, x] of Object.entries(sums)) line('all twelve', kind, '', '', '', ...x.map((n) => cents(n).toFixed(1)));
  ok('neither costs more', total.trim < total.now && total.shared < total.now && total.both < total.shared, total);
  return `an app: ${cents(total.now).toFixed(1)} cents now, ${cents(total.trim).toFixed(1)} trimmed, ${cents(total.shared).toFixed(1)} with the shared block, ${cents(total.both).toFixed(1)} with both`;
});

/* ---------- the end ---------- */

await vite.close();
rmSync(older, { recursive: true, force: true });
if (problems.length) {
  console.log(`\n${problems.length} problem${problems.length > 1 ? 's' : ''}:`);
  for (const p of problems.slice(0, 40)) console.log(`  - ${p}`);
}
console.log(`\ncost: ${checks} checks, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
