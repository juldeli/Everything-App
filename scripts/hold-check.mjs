// A build that goes on when the phone cannot listen: the server's half (supabase/functions/make/hold.ts, row 10.2 of
// tests/launch.md), with no network and no cost. About a minute.
//
//   node scripts/hold-check.mjs
//   node scripts/hold-check.mjs --only=Stop,SQL   some of the parts, by a word in their names
//   node scripts/hold-check.mjs --serve=8892   the same server on that port of this machine, for tests/survive.py (see the end)
//   SUPABASE_DIR=/some/other/supabase          that copy instead, to see these cases fail on older code
//
// The function is the real one (supabase/functions/make), loaded as it is. The AI and the database are stood in for: the AI writes a
// letter at a time, as fast as it is told to, and the database is lists in memory. The SQL runs on a real Postgres of its own, thrown
// away afterwards; where this machine has none that part is left out, and said so.
//
// What this cannot show: that Supabase keeps a worker on when its phone has gone (EdgeRuntime.waitUntil). That needs one call on the
// live server; the report of 22 December has the lines for it.
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, chownSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createServer as listen } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const base = resolve(process.env.SUPABASE_DIR || join(root, 'supabase'));
const PORT = Number((process.argv.find((a) => a.startsWith('--serve=')) || '').split('=')[1]) || 0;
const ONLY = ((process.argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || '').toLowerCase().split(',').filter(Boolean);
const wanted = (name) => !ONLY.length || ONLY.some((w) => name.toLowerCase().includes(w));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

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
  if (!wanted(name)) return;
  group = name;
  const [before, from] = [problems.length, checks];
  try {
    await fn();
  } catch (e) {
    problems.push(`${name}: stopped, ${String(e?.stack || e).split('\n').slice(0, 2).join(' ').slice(0, 300)}`);
  }
  // Whatever is still being written is stopped first, or it would free a place in the next part's lists.
  S.tables.builds = [];
  S.tables.chains = [];
  for (let i = 0; i < 200 && !(S.ai.every((x) => x.over) && S.kept.every((k) => k.over)); i += 1) await wait(50);
  const bad = problems.length - before;
  console.log(`${bad ? 'FAIL' : 'ok  '} ${name}: ${checks - from} checks${bad ? `, ${bad} failed` : ''}`);
}

/* ---------- what is stood in for ---------- */

const LONG_PAGE = `<!doctype html><!--\nNAME: Tally\nIDEA: Counts.\n--><html lang="en-GB"><head><title>Tally</title><style>p{margin:0}</style></head><body>${'<p>One more line of it, with a £ and a café and a \u{1F34B} in it.</p>\n'.repeat(90)}<script>let n = 0;</script></body></html>`;
const LOOKS = '{"t":"app","name":"Tally","kind":"a counter"}\n{"t":"look","id":"l1","name":"Plain"}\n{"t":"q","id":"q1","when":"design","ask":"How many?","pick":"one","opts":[]}\n';
const S = {};
const ordinary = () =>
  Object.assign(S, {
    tables: {
      link_codes: ['web-tester', 'app-ios', ...(process.env.ALSO ? [process.env.ALSO] : [])].map((code) => ({ code, owner: false, ai: true, daily_calls: 600, device_calls: 30, note: '' })),
      settings: [
        { key: 'ai', value: { on: true, daily_usd: 50, model: 'claude-haiku-5-5' } },
        { key: 'pass', value: { key: 'a-key-for-these-checks-only-0123456789abcdef' } },
      ],
      ai_calls: [],
      ai_inflight: [],
      net_cache: [],
      builds: [],
      chains: [],
    },
    ages: [], // and the age group that went with it
    calls: [], // what our server asked itself: [function, kind, whether it signed for it]
    busy: 0, // how many of the copies are too old for a long step
    broken: new Set(), // tables that cannot be reached
    writes: 0, // times a row of builds was put away
    ai: [], // every page the AI was asked to write: { kind, stopped }
    small: [], // every small question
    texts: { ask: LOOKS, design: LONG_PAGE.replace(/<script>.*<\/script>/s, ''), code: LONG_PAGE, change: LONG_PAGE, edit: '<!--rewrite-->' },
    takes: 1500, // how long the AI takes over one page
    slowStart: 0, // before its first letter
    kept: [], // what the worker was told to stay for
  });
ordinary();

const KEY = { chains: 'id', builds: 'job', ai_inflight: 'device', net_cache: 'key', settings: 'key' };
/** The database client, as far as the function uses it. */
function client() {
  const from = (table) => {
    const q = { op: 'select', test: [], one: false, rows: null, back: false };
    const run = async () => {
      await wait(1);
      if (S.broken.has(table)) return { data: null, error: { code: 'XX000', message: 'broken' }, count: null };
      const all = (S.tables[table] ||= []);
      const hit = all.filter((r) => q.test.every((t) => t(r)));
      const at = new Date().toISOString();
      if (q.op === 'insert' || q.op === 'upsert') {
        for (const r of [].concat(q.rows)) {
          const i = KEY[table] ? all.findIndex((x) => x[KEY[table]] === r[KEY[table]]) : -1;
          if (i >= 0 && q.op === 'insert') return { data: null, error: { code: '23505', message: 'duplicate key' } };
          const row = { at, ...(table === 'builds' ? { state: 'writing', text: '' } : {}), ...r };
          if (i >= 0) all[i] = row;
          else all.push(row);
        }
        return { data: null, error: null };
      }
      if (q.op === 'update') {
        if (table === 'builds') S.writes += JSON.stringify(q.rows) ? 1 : 0; // written out, as it is on its way to a real one
        for (const r of hit) Object.assign(r, q.rows);
        return { data: q.back ? hit.map((r) => ({ ...r })) : null, error: null };
      }
      if (q.op === 'delete') {
        S.tables[table] = all.filter((r) => !hit.includes(r));
        return { data: q.back ? hit.map((r) => ({ ...r })) : null, error: null, count: hit.length };
      }
      return q.one ? { data: hit[0] ? { ...hit[0] } : null, error: null } : { data: hit, error: null, count: hit.length };
    };
    const b = {
      select: () => ((q.back = q.op !== 'select'), b),
      insert: (rows) => ((q.op = 'insert'), (q.rows = rows), b),
      upsert: (rows) => ((q.op = 'upsert'), (q.rows = rows), b),
      update: (rows) => ((q.op = 'update'), (q.rows = rows), b),
      delete: () => ((q.op = 'delete'), b),
      eq: (k, v) => (q.test.push((r) => r[k] === v), b),
      neq: (k, v) => (q.test.push((r) => r[k] !== v), b),
      in: (k, v) => (q.test.push((r) => v.includes(r[k])), b),
      gte: (k, v) => (q.test.push((r) => r[k] >= v), b),
      lt: (k, v) => (q.test.push((r) => r[k] < v), b),
      order: () => b,
      limit: () => b,
      maybeSingle: () => ((q.one = true), b),
      then: (yes, no) => run().then(yes, no),
    };
    return b;
  };
  const rpc = async (name, a) => {
    await wait(1);
    if (name === 'ai_today_dev') {
      const mine = S.tables.ai_calls.filter((r) => r.code === a.p_code && !r.kind.startsWith('net_'));
      return { data: [{ mine: mine.length, dev: mine.filter((r) => r.device === a.p_device).length, spent: S.tables.ai_calls.reduce((n, r) => n + (r.cost_usd || 0), 0) }], error: null };
    }
    if (name === 'ai_claim') {
      // One build at a time for each phone, as in 20261222_1_live_schema.sql.
      const had = S.tables.ai_inflight.find((r) => r.device === a.p_device);
      if (had && Date.now() - Date.parse(had.started) < 400_000) return { data: null, error: null };
      S.tables.ai_inflight = S.tables.ai_inflight.filter((r) => r !== had);
      S.tables.ai_inflight.push({ device: a.p_device, kind: a.p_kind, started: new Date().toISOString() });
      return { data: true, error: null };
    }
    if (name === 'ai_salt_today') return { data: 'salt'.repeat(16), error: null };
    if (name === 'day_count') {
      const key = a.p_what + ' ' + a.p_who;
      const n = (S.day ||= {})[key] || 0;
      if (a.p_add >= 0 && n + Math.max(a.p_room, a.p_add) > a.p_most) return { data: false, error: null };
      S.day[key] = Math.max(0, n + a.p_add);
      return { data: true, error: null };
    }
    return { data: null, error: null };
  };
  return { from, rpc };
}
globalThis.__client = client;

// Which step a page is being written for, by how much the function lets the AI write (the plan in make/index.ts).
const KIND = { 4000: 'ask', 11000: 'design', 44000: 'code', 12000: 'edit', 52000: 'change' };
const event = (e) => new TextEncoder().encode(`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`);
/** The AI writing one page, in 60 pieces over S.takes. It stops when it is told to, as the real one does. */
function written(body, signal) {
  const kind = KIND[body.max_tokens] || 'other';
  const me = { kind, stopped: false, over: false, body };
  S.ai.push(me);
  const text = typeof S.texts[kind] === 'function' ? S.texts[kind](body) : S.texts[kind] ?? LONG_PAGE;
  const many = Array.from(text);
  const n = Math.max(1, Math.ceil(many.length / 60));
  return new ReadableStream({
    async start(c) {
      const off = () => {
        if (me.over) return;
        me.over = me.stopped = true;
        try {
          c.error(new DOMException('aborted', 'AbortError'));
        } catch {
          /* over already */
        }
      };
      signal?.addEventListener('abort', off);
      const put = (e) => me.over || c.enqueue(event(e));
      put({ type: 'message_start', message: { usage: { input_tokens: 1000 } } });
      await wait(S.slowStart);
      for (let i = 0; i < many.length && !me.over; i += n) {
        put({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: many.slice(i, i + n).join('') } });
        await wait(S.takes / 60);
      }
      put({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: Math.round(text.length / 3) } });
      if (!me.over) c.close();
      me.over = true;
    },
  });
}
const small = (o) => new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(o) }], stop_reason: 'end_turn', usage: { input_tokens: 500, output_tokens: 20 } }), { status: 200 });
const outside = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  const own = /^http:\/\/db\.test\/functions\/v1\/(make-[a-d])$/.exec(String(url));
  if (own) {
    const h = new Headers(init.headers);
    h.set('cf-connecting-ip', '203.0.113.9'); // our own server's address
    S.ages.push(JSON.parse(init.body).age);
    S.calls.push([own[1], JSON.parse(init.body).kind, !!h.get('x-chain')]);
    if (S.busy > 0) return (S.busy -= 1), new Response('{"ok":false,"why":"retry"}', { status: 409 });
    return make(new Request(String(url), { method: 'POST', headers: h, body: init.body }));
  }
  if (String(url) !== 'https://api.anthropic.com/v1/messages') throw new Error('no network here: ' + url);
  const body = JSON.parse(init.body);
  if (body.stream) return new Response(written(body, init.signal), { status: 200 });
  const sys = Array.isArray(body.system) ? body.system.map((x) => x.text).join('\n') : String(body.system || '');
  S.small.push(sys.slice(0, 60));
  if (/^Someone typed what they want a small app/.test(sys)) return small({ does: 'counts', row: 'R59', result: 'BUILD', care: false, adults: false, left: '', names: [], job: 'a counter for press-ups', sort: 'tracker' });
  if (/The person may be 13/.test(sys)) return small({ app: 'a counter', words: '', row: 'fine', care: false, adults: false });
  if (/^You check a phone app/.test(sys)) return small({ app: 'a counter', verdict: 'fine' });
  return small({ terms: [], names: [] });
};
globalThis.EdgeRuntime = {
  waitUntil: (p) => {
    const one = { over: false };
    S.kept.push(one);
    void p.then(() => (one.over = true));
  },
};
console.error = () => undefined; // what the functions write to their log

/* ---------- the function itself ---------- */

let served = null;
globalThis.Deno = { env: { get: (k) => ({ ANTHROPIC_API_KEY: 'a-key', SUPABASE_URL: 'http://db.test', SUPABASE_SERVICE_ROLE_KEY: 'a-service-key' })[k] }, serve: (h) => (served = h) };
const vite = await createServer({
  root,
  configFile: false,
  logLevel: 'silent',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false, fs: { strict: false } },
  optimizeDeps: { noDiscovery: true, include: [] },
  // The one import only Deno understands.
  plugins: [{ name: 'deno', enforce: 'pre', resolveId: (id) => (id.startsWith('npm:') ? '\0npm' : null), load: (id) => (id === '\0npm' ? 'export const createClient = () => globalThis.__client();' : null) }],
});
// A worker turns long steps away once it is old. This one is born in an hour's time, so it never is; `old` was born long ago.
const clock = Date.now;
const load = async (name, born) => {
  Date.now = () => clock() + born;
  served = null;
  await vite.ssrLoadModule('/@fs' + join(base, 'functions', name));
  Date.now = clock;
  return served;
};
const make = await load('make/index.ts', 36e5);
const ai = PORT ? await load('ai/index.ts', 36e5) : null;

/** One request, as a phone sends it. */
const post = (body, by = make) => by(new Request('http://fn.test/make', { method: 'POST', headers: { origin: 'capacitor://localhost' }, body: JSON.stringify({ code: 'web-tester', device: 'phone123456', wish: 'a counter for my press-ups', html: LONG_PAGE, ask: 'make it green', ...body }) }));
const all = async (res) => ({ status: res.status, text: await res.text(), held: res.headers.get('x-job') });
const pick = async (job, more = {}) => (await post({ kind: 'pick-up', job, ...more })).json();
let count = 0;
const name = () => `job-${String((count += 1)).padStart(4, '0')}-abcdefghijklmnop`;
const row = (job) => S.tables.builds.find((r) => r.job === job);
const until = async (so, ms = 9000) => {
  const t0 = Date.now();
  while (!so() && Date.now() - t0 < ms) await wait(40);
  return so();
};
/** A phone that asks, reads until it has `letters`, and goes: the line is gone, and nobody says anything. */
async function leave(body, letters) {
  const res = await post(body);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let got = '';
  while (got.length < letters) {
    const { value, done } = await reader.read();
    if (done) break;
    got += dec.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => undefined);
  return got;
}

if (PORT) await serve();
else {
  await check();
  await sql();
  await vite.close();
  console.log(`hold: ${problems.length} problems (${checks} checks)`);
  for (const p of problems) console.log('  - ' + p);
  process.exit(problems.length ? 1 : 0);
}

async function check() {
  await part('a phone that leaves', async () => {
    for (const [kind, at] of [['ask', 60], ['design', 0], ['code', 700], ['change', 700]]) {
      ordinary();
      const whole = await all(await post({ kind }));
      same(`${kind}: with no name, it comes whole and is kept nowhere`, [whole.status, whole.text === S.texts[kind], whole.held, S.tables.builds.length], [200, true, null, 0]);
      ordinary();
      const job = name();
      const had = await leave({ kind, job }, at);
      ok(`${kind}: it was still being written when the phone left`, S.ai.length === 1 && !S.ai[0].over && had.length < whole.text.length);
      same(`${kind}: it is written to its end`, [await until(() => row(job)?.state === 'done'), S.ai[0].stopped], [true, false]);
      const r = await pick(job);
      same(`${kind}: and the phone picks it up, the same to the letter`, [r.ok, r.state, r.from, r.text === whole.text], [true, 'done', 0, true]);
      same(`${kind}: the AI was asked once, and it is written down as one that went well`, [S.ai.length, S.tables.ai_calls.filter((c) => c.kind.startsWith('app_')).map((c) => [c.kind, c.ok, c.err])], [1, [['app_' + kind, true, null]]]);
      const rest = await pick(job, { from: had.length });
      same(`${kind}: only what it does not have is sent`, [rest.from, had + rest.text === whole.text], [had.length, true]);
      ok(`${kind}: the worker was told to stay until then`, S.kept.length > 0 && (await until(() => S.kept.every((k) => k.over))), S.kept.length);
      same(`${kind}: the place for one build at a time is free`, S.tables.ai_inflight.length, 0);
      await post({ kind: 'drop', job });
      same(`${kind}: and when the phone has it, nothing stays`, S.tables.builds.length, 0);
    }
  });

  await part('a phone that stays', async () => {
    ordinary();
    S.takes = 3000;
    const job = name();
    const res = await post({ kind: 'code', job });
    same('it is told that it may leave', [res.headers.get('x-job'), res.headers.get('access-control-expose-headers')], ['held', 'X-Job']);
    const r = await all(res);
    same('it gets it as it comes, whole', [r.status, r.text === LONG_PAGE], [200, true]);
    same('and it is there to be picked up the moment the last letter is out', [(await pick(job)).state, (await pick(job)).text === LONG_PAGE], ['done', true]);
    ok('it was put away seldom while the phone was reading', S.writes <= 2, S.writes);
    same('asking for the rest calls no AI and is no build', [S.ai.length, S.tables.ai_calls.length], [1, 1]);
  });

  await part('while it is being written', async () => {
    ordinary();
    S.takes = 7000;
    const job = name();
    void leave({ kind: 'code', job }, 1);
    await until(() => row(job)?.text.length > 0);
    const a = await pick(job);
    await until(() => row(job)?.text.length > a.text.length);
    const b = await pick(job, { from: a.text.length });
    ok('the phone hears that it is, and what there is so far', a.state === 'writing' && a.text.length > 0 && a.text.length < LONG_PAGE.length && LONG_PAGE.startsWith(a.text), [a.state, a.text.length]);
    ok('and then more of it', b.from === a.text.length && LONG_PAGE.startsWith(a.text + b.text) && b.text.length > 0, [b.state, b.from, b.text.length]);
    same('nobody else is given it', [await pick(job, { device: 'someoneelse1' }), await pick(name())], [{ ok: true, state: 'failed', why: 'none' }, { ok: true, state: 'failed', why: 'none' }]);
    await post({ kind: 'drop', job, device: 'someoneelse1' });
    ok('and nobody else can stop it', !!row(job) && !S.ai[0].stopped);
    same('the same name again starts nothing', [(await post({ kind: 'code', job })).status, (await (await post({ kind: 'code', job })).json()).why, S.ai.length], [409, 'have', 1]);
  });

  await part('what comes after it, with no phone', async () => {
    const lean = LONG_PAGE.replace(/<script>.*<\/script>/s, '');
    const code = { kind: 'code', code: 'web-tester', wish: 'a counter for my press-ups', app: 'Tally: a counter', look: 'Plain', answers: 'How many?\n- Two' };
    const design = { kind: 'design', code: 'web-tester', wish: 'a counter for my press-ups', app: 'Tally: a counter', look: 'Plain' };
    const next = async (b) => (await post({ kind: 'next', ...b })).json();
    const mind = async () => (await post({ kind: 'mind', device: undefined, code: undefined })).json();
    const all2 = (d, c) => [{ job: d, body: design }, { job: c, body: code }];

    // Handed over while the design is being written.
    ordinary();
    S.takes = 1200;
    let [d, c] = [name(), name()];
    await leave({ ...design, job: d }, 10);
    same('a chain is taken', await next({ id: c, steps: all2(d, c), wait: 0 }), { ok: true });
    await wait(200);
    same('nothing begins while the design is still being written', S.ai.map((x) => x.kind), ['design']);
    ok('as it ends, the code begins, and is written to its end', await until(() => row(c)?.state === 'done'));
    same('each once, asked for by our server with its own mark', [S.ai.map((x) => x.kind), S.calls.map((x) => x.slice(1))], [['design', 'code'], [['code', true]]]);
    ok('from that very design', JSON.stringify(S.ai[1].body.messages).includes('One more line of it') && JSON.stringify(S.ai[1].body.messages).includes('How many?'));
    same('the phone picks it up, whole', (await pick(c)).text === LONG_PAGE, true);
    same('a phone that asks for it itself is told that it is there', [(await post({ ...code, job: c, html: lean })).status, S.ai.length], [409, 2]);
    ok('the chain is over', await until(() => S.tables.chains[0]?.state === 'done'));
    same('and somebody who comes back is told that it had begun', await (await post({ kind: 'back', id: c })).json(), { ok: true, started: true });
    await post({ kind: 'drop', job: c });
    same('when the phone has it, nothing of the chain stays', S.tables.chains.length, 0);

    // The design was over already; and a phone and our server at the same moment.
    ordinary();
    S.takes = 600;
    [d, c] = [name(), name()];
    await all(await post({ ...design, job: d }));
    const [a] = await Promise.all([next({ id: c, steps: all2(d, c), wait: 0 }), post({ ...code, job: c, html: lean }), mind(), mind()]);
    ok('asked for by the phone, the chain and the minder at once', a.ok && (await until(() => row(c)?.state === 'done')));
    same('it is written once', S.ai.map((x) => x.kind), ['design', 'code']);

    // A question left open: a minute, unless somebody comes back.
    ordinary();
    S.takes = 600;
    [d, c] = [name(), name()];
    await all(await post({ ...design, job: d }));
    await next({ id: c, steps: all2(d, c), wait: 60 });
    await mind();
    await wait(300);
    same('with a question left open nothing begins for a minute', S.ai.length, 1);
    same('somebody who comes back before is told so', await (await post({ kind: 'back', id: c })).json(), { ok: true, started: false });
    await mind();
    await wait(300);
    same('and then it never begins by itself', [S.ai.length, S.tables.chains.length], [1, 0]);
    await next({ id: c, steps: all2(d, c), wait: 60 });
    same('nobody else can take it off, or begin it', [await (await post({ kind: 'back', id: c, device: 'someoneelse1' })).json(), S.tables.chains.length], [{ ok: true, started: false }, 1]);
    S.tables.chains[0].due = new Date(Date.now() - 1000).toISOString();
    await mind();
    ok('put away again, and the minute over: it begins', await until(() => row(c)?.state === 'done'));

    // Whoever was writing has stopped.
    ordinary();
    S.takes = 600;
    [d, c] = [name(), name()];
    const old = new Date(Date.now() - 45000).toISOString();
    S.tables.builds.push({ job: d, device: 'phone123456', kind: 'design', state: 'done', text: lean, at: old }, { job: c, device: 'phone123456', kind: 'code', state: 'writing', text: 'half', at: old });
    await next({ id: c, steps: all2(d, c), wait: 0 });
    ok('a step that stopped half way is begun again', (await until(() => row(c)?.state === 'done')) && row(c).text === LONG_PAGE);
    ordinary();
    [d, c] = [name(), name()];
    S.tables.builds.push({ job: d, device: 'phone123456', kind: 'design', state: 'done', text: lean, at: old });
    S.tables.chains.push({ id: c, device: 'phone123456', steps: all2(d, c), state: 'waiting', step: 1, tries: 3, due: old, at: old, made: old });
    await mind();
    await until(() => S.tables.chains[0].state === 'off');
    same('but not for ever', [S.tables.chains[0].state, S.ai.length], ['off', 0]);

    // No copy was free, or the design was turned down, or the day's money is gone.
    ordinary();
    S.takes = 300;
    S.busy = 4;
    [d, c] = [name(), name()];
    S.tables.builds.push({ job: d, device: 'phone123456', kind: 'design', state: 'done', text: lean, at: new Date().toISOString() });
    await next({ id: c, steps: all2(d, c), wait: 0 });
    await until(() => S.tables.chains[0].tries === 0 && S.calls.length === 4);
    await wait(100);
    same('no copy was free: nothing is counted, and it waits', [S.calls.length, S.tables.chains[0].state, S.tables.chains[0].tries, S.ai.length], [4, 'waiting', 0, 0]);
    await mind();
    ok('for the minder, a minute later', await until(() => row(c)?.state === 'done'));
    for (const [why, text] of [['turned down', '<!--declined-->'], ['cut short', '<!doctype html><html><head><style>p{']]) {
      ordinary();
      [d, c] = [name(), name()];
      S.tables.builds.push({ job: d, device: 'phone123456', kind: 'design', state: 'done', text, at: new Date().toISOString() });
      await next({ id: c, steps: all2(d, c), wait: 0 });
      await until(() => S.tables.chains[0].state === 'off');
      same(`a design that was ${why}: nothing is written from it`, [S.tables.chains[0].state, S.calls.length], ['off', 0]);
    }
    ordinary();
    S.tables.settings[0].value.daily_usd = 0;
    [d, c] = [name(), name()];
    S.tables.builds.push({ job: d, device: 'phone123456', kind: 'design', state: 'done', text: lean, at: new Date().toISOString() });
    await next({ id: c, steps: all2(d, c), wait: 0 });
    ok('with the day\'s money gone it stops, and the phone will hear why', (await until(() => S.tables.chains[0].state === 'off')) && !S.ai.length && !row(c));

    // The build is left; and a day later.
    ordinary();
    S.takes = 1500;
    [d, c] = [name(), name()];
    await leave({ ...design, job: d }, 10);
    await next({ id: c, steps: all2(d, c), wait: 0 });
    await post({ kind: 'drop', job: d });
    await post({ kind: 'drop', job: c });
    await wait(2500);
    same('Stop ends both, and nothing comes after', [S.tables.builds.length, S.tables.chains.length, S.ai.length], [0, 0, 1]);
    const long = new Date(Date.now() - 25 * 3600_000).toISOString();
    S.tables.builds.push({ job: d, device: 'phone123456', kind: 'design', state: 'done', text: lean, at: long });
    S.tables.chains.push({ id: c, device: 'phone123456', steps: all2(d, c), state: 'done', step: 1, tries: 1, due: long, at: long, made: long });
    await mind();
    ok('after a day nothing is left of it', await until(() => !S.tables.chains.length && !S.tables.builds.length));
    const hour = new Date(Date.now() - 40 * 60_000).toISOString();
    S.tables.builds.push({ job: c, device: 'phone123456', kind: 'code', state: 'done', text: LONG_PAGE, at: hour });
    S.tables.chains.push({ id: c, device: 'phone123456', steps: all2(d, c), state: 'done', step: 1, tries: 1, due: hour, at: hour, made: hour });
    await mind();
    ok('until then it is kept from the job that empties the table after an hour', await until(() => row(c)?.at > hour));
    // For the address it comes from, as if the phone had asked by itself; and only with a link we know.
    ordinary();
    S.day = {};
    S.tables.settings[0].value.daily_usd = 2; // so an address has 252 cents: half the day, and two apps past it to finish what has begun
    const from = async (kind, id, steps, ip) => (await make(new Request('http://fn.test/make', { method: 'POST', headers: { origin: 'capacitor://localhost', 'cf-connecting-ip': ip }, body: JSON.stringify({ kind, id, steps, wait: 60, device: 'phone' + id.slice(4, 8) }) }))).json();
    const cents = () => Object.entries(S.day).filter(([k]) => k.startsWith('cents ')).map(([, n]) => n);
    [d, c] = [name(), name()];
    same('a chain counts for the address it comes from', [await from('next', c, all2(d, c), '198.51.100.7'), cents()], [{ ok: true }, [52]]);
    const small = name();
    await from('next', small, [{ job: small, body: design }], '198.51.200.7');
    const before = cents()[1];
    await from('next', small, all2(name(), small), '198.51.200.7');
    ok('what is added to one that was handed over counts too', before > 0 && cents()[1] === 52, [before, cents()]);
    S.day = { [Object.keys(S.day).find((k) => k.startsWith('cents '))]: 52 };
    same('handed over twice, once', [(await from('next', c, all2(d, c), '198.51.100.7')).ok, cents()], [true, [52]]);
    same('and somebody who comes back before it began has it back', [(await from('back', c, undefined, '198.51.100.7')).started, cents()], [false, [0]]);
    // Five at once give it back once, and a design our server has written is paid for, whatever is thrown away or handed over again.
    const mine = () => cents()[0];
    const ours = () => S.tables.chains.find((r) => r.id === c);
    [d, c] = [name(), name()];
    S.day = { [Object.keys(S.day).find((k) => k.startsWith('cents '))]: 100 };
    await from('next', c, all2(d, c), '198.51.100.7');
    await Promise.all([1, 2, 3, 4, 5].map(() => from('back', c, undefined, '198.51.100.7')));
    same('five who come back at once are given it back once', mine(), 100);
    await from('next', c, all2(d, c), '198.51.100.7');
    ours().step = 0; // our server began the design, and the phone has thrown it away
    await from('next', c, all2(d, c), '198.51.100.7');
    same('a design begun by our server stays paid for', mine(), 169);
    await from('back', c, undefined, '198.51.100.7');
    same('and only what never began is given back', mine(), 117);
    S.tables.builds.push({ job: d, device: 'phone' + c.slice(4, 8), kind: 'design', state: 'done', text: lean, at: new Date().toISOString() });
    await from('next', c, all2(d, c), '198.51.100.7');
    same('what the phone had begun itself is not counted again', mine(), 152);
    S.tables.builds = [];
    ours().due = new Date(Date.now() - 1000).toISOString();
    const began = S.ai.length;
    await mind();
    await until(() => ours().state === 'off');
    same('nor written for nothing when it was thrown away', S.ai.length, began);
    await from('back', c, undefined, '198.51.100.7');
    S.day = { [Object.keys(S.day).find((k) => k.startsWith('cents '))]: 0 };
    S.tables.chains = [];
    const took = [];
    for (let i = 0; i < 6; i += 1) ([d, c] = [name(), name()]), took.push((await from('next', c, all2(d, c), '198.51.100.7')).ok);
    same('past its share an address hands nothing more over', took, [true, true, true, true, false, false]);
    [d, c] = [name(), name()];
    same('another address does', (await from('next', c, all2(d, c), '198.51.200.8')).ok, true);
    same('nobody without a link we know', await from('next', d, [{ job: d, body: { ...design, code: 'made-up' } }], '198.51.200.9'), { ok: false, why: 'no_code' });
    // From the App Store version: the age group is looked at, and is not kept, as the privacy page says (28 December 2026).
    ordinary();
    S.takes = 300;
    [d, c] = [name(), name()];
    const grown = (age) => all2(d, c).map((x) => ({ ...x, body: { ...x.body, code: 'app-ios', store: true, age } }));
    same('nobody under 18 hands anything over', [(await next({ id: c, steps: grown('teen'), wait: 60 })).why, S.tables.chains.length], ['age', 0]);
    await next({ id: c, steps: grown('adult'), wait: 60 });
    same('an age group is not kept with what is handed over', [S.tables.chains.length, /"age"|adult/.test(JSON.stringify(S.tables.chains))], [1, false]);
    const [wentTo, wentAge] = [S.calls.length, S.ages.length];
    S.tables.chains[0].due = new Date(Date.now() - 1000).toISOString();
    await mind();
    await until(() => S.calls.length > wentTo);
    same('and the step is still let in', S.ages.slice(wentAge), ['adult']);
    ordinary();
    for (const bad of [{ id: 'short', steps: all2(d, 'short') }, { id: c, steps: [] }, { id: c, steps: [{ job: c, body: { ...code, kind: 'ask' } }] }, { id: d, steps: all2(d, c) }, { id: c, steps: all2(c, c) }]) same('a chain that is none is refused', (await post({ kind: 'next', ...bad })).status, 400);
  });

  await part('the page is cut as the phone cuts it', async () => {
    const phone = await vite.ssrLoadModule('/src/lib/make.ts');
    const { pageOf } = await vite.ssrLoadModule('/@fs' + join(base, 'functions/make/chain.ts'));
    for (const t of [LONG_PAGE, 'A note first.\n' + LONG_PAGE, '```html\n' + LONG_PAGE + '\n```', '<html><head><style>a{}</style></head><body>x', '<!doctype html><head></head><body>', '<!--declined-->', LONG_PAGE + '\n<!--declined:care-->', '']) {
      const d = phone.designOf(t);
      same(JSON.stringify(t.slice(0, 30)), pageOf(t), d.ok ? d.html : '');
    }
  });

  await part('one build at a time for each phone', async () => {
    ordinary();
    S.takes = 30000;
    const job = name();
    await leave({ kind: 'code', job }, 100);
    const [t0, second] = [Date.now(), await all(await post({ kind: 'code', job: name() }))];
    same('written on without its phone, a build still keeps another one out, which is told so after eight seconds, as ever', [second.status, JSON.parse(second.text).why, Date.now() - t0 > 7000, S.tables.builds.length], [429, 'busy', true, 1]);
    same('asking for the rest of it takes no place and counts as nothing', [(await pick(job)).state, S.tables.ai_inflight.length, S.tables.ai_calls.length], ['writing', 1, 0]);
    await post({ kind: 'drop', job });
    const next = post({ kind: 'code', job: name() });
    ok('stopped, and begun again at once: the new one waits for the place and gets it', (await until(() => S.ai.length === 2, 9000)) && S.ai[0].stopped && (await next).status === 200);
    (await next).body.cancel();
  });

  await part('Stop', async () => {
    ordinary();
    S.takes = 20000;
    const job = name();
    await leave({ kind: 'code', job }, 200);
    const t0 = Date.now();
    await post({ kind: 'drop', job });
    same('what is kept goes at once', S.tables.builds.length, 0);
    ok('the AI is told to stop within three seconds', (await until(() => S.ai[0].stopped, 4000)) && Date.now() - t0 < 3000, Date.now() - t0);
    await until(() => S.tables.ai_calls.length);
    same('what it cost until then is written down, and its place is free', [S.tables.ai_calls.map((c) => [c.kind, c.ok, c.err, c.cost_usd > 0]), S.tables.ai_inflight.length], [[['app_code', false, 'left', true]], 0]);
    await wait(2600);
    same('and nothing of it comes back', S.tables.builds.length, 0);
    // Stopped before the first letter: the function is still looking things up, or waiting for the AI.
    ordinary();
    S.takes = 20000;
    S.slowStart = 4000;
    const early = name();
    void leave({ kind: 'design', job: early }, 1).catch(() => undefined); // it still listens, and hears that its line broke
    await until(() => row(early));
    await post({ kind: 'drop', job: early });
    ok('stopped before a letter was written: the same', (await until(() => S.ai[0]?.stopped, 6000)) && !S.tables.builds.length, S.ai);
    // Stopped by another tab of the same phone, or gone with the table, while this one still reads: a broken line, never half as if it were all.
    for (const kind of ['design', 'code']) {
      ordinary();
      S.takes = 9000;
      const both = name();
      const res = await post({ kind, job: both });
      setTimeout(() => void post({ kind: 'drop', job: both }), 1000);
      const got = await res.text().catch(() => 'broken');
      ok(`${kind}: whoever still reads it is not handed half of it as if it were whole`, got === 'broken', got.length);
    }
  });

  await part('whoever was writing has stopped', async () => {
    ordinary();
    const old = new Date(Date.now() - 45000).toISOString();
    const started = new Date(Date.now() - 200000).toISOString();
    const job = name();
    S.tables.builds.push({ job, device: 'phone123456', kind: 'code', state: 'writing', text: 'half a page', at: old });
    S.tables.ai_inflight.push({ device: 'phone123456', kind: 'code', started });
    same('the phone is told', await pick(job), { ok: true, state: 'failed', why: 'lost' });
    same('and the next try does not have to wait 400 seconds for its place', S.tables.ai_inflight.length, 0);
    S.tables.ai_inflight.push({ device: 'phone123456', kind: 'code', started: new Date().toISOString() });
    await pick(job);
    same('the place of a build begun since is left alone', S.tables.ai_inflight.length, 1);
  });

  await part('turned away', async () => {
    ordinary();
    const job = name();
    const no = await all(await post({ kind: 'code', job, code: 'nobody' }));
    same('a link nobody knows: the same answer as ever, and nothing kept', [no.status, no.text, S.tables.builds.length, no.held], [403, '{"ok":false,"why":"no_code"}', 0, null]);
    const tired = await load('make/index.ts?old', -36e5);
    const retry = await all(await post({ kind: 'code', job }, tired));
    same('a tired copy sends it to the next', [retry.status, JSON.parse(retry.text).why, S.tables.builds.length], [409, 'retry', 0]);
    same('which takes it under the same name', (await all(await post({ kind: 'code', job }))).text === LONG_PAGE, true);
    same('a name that is none is ignored', [(await all(await post({ kind: 'code', job: 'short' }))).held, S.tables.builds.length], [null, 1]);
    same('and there is nothing to pick up under it', [(await post({ kind: 'pick-up', job: 'short' })).status, (await post({ kind: 'drop' })).status], [400, 400]);
    same('a short step is not kept', [(await all(await post({ kind: 'check', job: name() }))).held, S.tables.builds.length], [null, 1]);
  });

  await part('as it always was', async () => {
    ordinary();
    S.takes = 20000;
    await leave({ kind: 'code' }, 200);
    ok('a phone that sends no name and leaves: the writing stops, and nothing is kept', (await until(() => S.ai[0].stopped, 2000)) && !S.tables.builds.length);
    ordinary();
    S.broken.add('builds');
    const r = await all(await post({ kind: 'code', job: name() }));
    same('with nowhere to keep it (the table is not there yet): the phone gets it all, and is not told that it may leave', [r.status, r.text === LONG_PAGE, r.held], [200, true, null]);
    ordinary();
    S.takes = 6000;
    const res = await post({ kind: 'code', job: name() });
    setTimeout(() => S.broken.add('builds'), 1000);
    const t0 = Date.now();
    same('the database goes away half way: a phone that stays gets it all', (await all(res)).text === LONG_PAGE, true);
    ok('and does not wait for the database', Date.now() - t0 < 7500, Date.now() - t0);
  });

  await part('the App Store version', async () => {
    ordinary();
    const me = { code: 'app-ios', age: 'adult' };
    const job = name();
    await leave({ kind: 'ask', job, ...me }, 0);
    await until(() => row(job)?.state === 'done');
    const r = await pick(job, me);
    const first = JSON.parse(r.text.split('\n')[0]);
    ok('what is picked up begins with its pass, as what is sent does', first.t === 'pass' && first.pass.length > 20 && r.text.includes('"Tally"'), r.text.slice(0, 80));
    const code = name();
    await leave({ kind: 'code', job: code, pass: first.pass, ...me }, 100);
    same('and with it the page is written on without the phone', [await until(() => row(code)?.state === 'done'), S.small.length], [true, 1]);
    const none = await all(await post({ kind: 'code', job: name(), wish: 'another wish', ...me }));
    same('without one it is turned away, and nothing is kept of that', [none.status, JSON.parse(none.text).why, S.tables.builds.length], [403, 'pass', 2]);
  });

  await part('what it asks of a worker, which has two seconds of computing in all', async () => {
    const spend = async (job) => {
      ordinary();
      S.texts.code = LONG_PAGE.replace('</body>', '<p>More of it, and more.</p>\n'.repeat(5000) + '</body>'); // the longest page there is
      S.takes = 5000;
      await wait(300);
      const from = process.cpuUsage();
      const r = await all(await post({ kind: 'code', ...(job ? { job } : {}) }));
      const t = process.cpuUsage(from);
      return [Math.round((t.user + t.system) / 1000), r.text.length, S.writes];
    };
    await spend(''); // the first time is slower, whatever it does
    await spend(name());
    const plain = await spend('');
    const held = await spend(name());
    console.log(`     ${held[1].toLocaleString('en-GB')} letters: ${plain[0]} ms without a name, ${held[0]} ms with one, put away ${held[2]} times (this machine, the stand-in for the AI included)`);
    ok('it is a small part of it', held[0] - plain[0] < 700, [plain, held]);
  });
}

/* ---------- the SQL ---------- */

async function sql() {
  if (!wanted('the table, and the job that empties it (SQL)')) return;
  const bin = [process.env.PGBIN, ...(existsSync('/usr/lib/postgresql') ? readdirSync('/usr/lib/postgresql').sort((a, b) => b - a).map((v) => `/usr/lib/postgresql/${v}/bin`) : [])].find((d) => d && existsSync(join(d, 'initdb')));
  if (!bin) return console.log('left out: the two SQL files, because this machine has no Postgres (set PGBIN to its bin folder)');
  const dir = mkdtempSync(join(tmpdir(), 'hold-pg-'));
  // Postgres will not run as root: there it runs as its own user.
  const asRoot = process.getuid?.() === 0;
  if (asRoot) {
    const [uid, gid] = ['-u', '-g'].map((f) => Number(execFileSync('id', [f, 'postgres'], { encoding: 'utf8' })));
    chownSync(dir, uid, gid);
    chmodSync(dir, 0o755);
  }
  const pg = (cmd, args) => (asRoot ? execFileSync('runuser', ['-u', 'postgres', '--', join(bin, cmd), ...args], { stdio: 'pipe' }) : execFileSync(join(bin, cmd), args, { stdio: 'pipe' }));
  const q = (text, user = 'deploy') => {
    const r = spawnSync(join(bin, 'psql'), ['-h', dir, '-U', user, '-d', 'postgres', '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-f', '-'], { input: text, encoding: 'utf8', env: { ...process.env, PGOPTIONS: '-c client_min_messages=error' } });
    if (r.status !== 0) throw new Error((r.stderr || r.error || 'psql').toString().trim().split('\n').slice(0, 2).join(' '));
    return r.stdout.trim();
  };
  const said = (f) => {
    try {
      return f(), 'let in';
    } catch (e) {
      return /permission denied/.test(e.message) ? 'shut' : /duplicate key/.test(e.message) ? 'twice' : /check constraint/.test(e.message) ? 'refused' : e.message;
    }
  };
  const file = (f) => readFileSync(join(base, 'migrations', f), 'utf8');
  let started = false;
  try {
    pg('initdb', ['-D', join(dir, 'data'), '-U', 'postgres', '-A', 'trust', '--no-sync', '-E', 'UTF8', '--locale=C.UTF-8']);
    pg('pg_ctl', ['-D', join(dir, 'data'), '-w', '-l', join(dir, 'log'), '-o', `-c listen_addresses='' -c unix_socket_directories='${dir}' -c fsync=off -c timezone=UTC -c max_connections=20`, 'start']);
    started = true;
    await part('the table, and the job that empties it (SQL)', async () => {
      q(`create role anon; create role authenticated; create role service_role bypassrls; create role deploy login createrole;
         alter schema public owner to deploy; grant usage on schema public to anon, authenticated, service_role;
         alter default privileges for role deploy in schema public grant all on tables to anon, authenticated, service_role;
         create schema cron; grant usage on schema cron to deploy;
         create table cron.job (jobname text primary key, schedule text, command text);
         create function cron.schedule(a text, b text, c text) returns bigint language sql security definer as $f$
           insert into cron.job values (a, b, c) on conflict (jobname) do update set schedule = b, command = c returning 1::bigint $f$;
         grant select on cron.job to deploy;`, 'postgres');
      const files = ['20261222_9_builds.sql', '20261222_9b_builds_old.sql'];
      for (const f of [...files, ...files]) q(file(f));
      q(`create schema net; create table net.asked (url text, body jsonb); create function net.http_post(url text, body jsonb, timeout_milliseconds integer) returns bigint language sql as 'insert into net.asked values (url, body) returning 1::bigint'; grant usage on schema net to deploy; grant all on net.asked to deploy`, 'postgres');
      for (const f of ['20261226_1_chains.sql', '20261226_1_chains.sql']) q(file(f));
      const link = (id, more = '') => q(`insert into public.chains (id, device, steps${more && ', ' + more.split('=')[0]}) values ('${id.repeat(24)}', 'phone9', '[]'${more && ', ' + more.split('=')[1]})`);
      const asked = () => q('select public.chains_tick(); select count(*) from net.asked').split('\n').pop();
      same('the minder asks nothing while there is nothing to do', [asked(), link('x', "due=now() + interval '1 minute'"), asked()], ['0', '', '0']);
      link('y');
      same('and asks, with nothing in the call, when there is', [asked(), q('select body from net.asked limit 1')], ['1', '{"kind": "mind"}']);
      for (const who of ['anon', 'authenticated']) same(`the chains are shut to the key in the app (${who})`, [said(() => q(`set role ${who}; select * from public.chains`, 'postgres')), said(() => q(`set role ${who}; select public.chains_tick()`, 'postgres'))], ['shut', 'shut']);
      q("delete from public.chains; delete from cron.job where jobname = 'chains'", 'postgres');
      same('one job, every ten minutes, however often the files are run', q('select jobname, schedule from cron.job'), 'builds-old|*/10 * * * *');
      const add = (job, device, at) => `insert into public.builds (job, device, kind, text, at) values ('${job}', '${device}', 'code', 'a page', now() - interval '${at}')`;
      const [a, b, c] = ['a', 'b', 'c'].map((x) => x.repeat(24));
      q(`set role service_role; ${add(a, 'phone1', '61 minutes')}; ${add(b, 'phone1', '59 minutes')}; ${add(c, 'phone2', '0 minutes')}`, 'postgres');
      same('our own functions may write to it, one row for each name', said(() => q(`set role service_role; ${add(a, 'phone1', '0 minutes')}`, 'postgres')), 'twice');
      same('a short name, and a state that is none, are refused', [said(() => q(add('short', 'phone1', '0 minutes'))), said(() => q(`update public.builds set state = 'zebra' where job = '${b}'`))], ['refused', 'refused']);
      for (const who of ['anon', 'authenticated']) same(`shut to the key in the app (${who})`, [said(() => q(`set role ${who}; select * from public.builds`, 'postgres')), said(() => q(`set role ${who}; ${add('d'.repeat(24), 'x', '0 minutes')}`, 'postgres'))], ['shut', 'shut']);
      q(q('select command from cron.job'));
      same('the job takes what is over an hour old, and nothing else', q('select string_agg(left(job, 1), \'\' order by job) from public.builds'), 'bc');
      const forget = /create or replace function public\.forget_phone[\s\S]*?\n\$\$;/.exec(existsSync(join(base, 'migrations/20261222_6_apple.sql')) ? file('20261222_6_apple.sql') : '');
      if (forget) {
        q(`create table public.ai_calls (device text, wish text, result text, gap text); ${forget[0]}`);
        same('"Delete my data" takes a phone\'s rows as well', [q("select public.forget_phone('phone1x'); select public.forget_phone('phone2')"), q('select count(*) from public.builds')], ['0\n1', '1']);
      }
      q('update public.builds set text = text, at = now()');
    });
  } catch (e) {
    problems.push('the SQL files: ' + String(e?.stderr || e?.message || e).slice(0, 300));
  } finally {
    if (started) pg('pg_ctl', ['-D', join(dir, 'data'), '-m', 'immediate', 'stop']);
    if (dir.startsWith(join(tmpdir(), 'hold-pg-'))) rmSync(dir, { recursive: true, force: true });
  }
}

/* ---------- the same server, for a browser (tests/survive.py) ---------- */

// The phone's page sends what it would send to Supabase here instead. Beside our functions there is /test, for the test itself:
//   POST /test  { texts, takes, slowStart, old, off, hangup, cuts: [{ kind, at }], settings, forget }   how to behave from now on. `old`: a
//               server that does not know this yet. `off`: no network at all; `hangup` ends what is on its way as well. A cut breaks the line of the next step of that kind: `at` letters
//               in; or 'unsent', before it gets here; 'before', once it is here and before a word comes back; 'after', after the last
//               letter. With `dead` the line is not broken: from there on nothing more comes down it, and nobody says so.
//   GET /test   what has been asked of the AI so far (and the very words), what is kept, and what the phone sent.
async function serve() {
  const T = { old: false, off: false, cuts: [], sent: [], cut: 0 };
  const lines = new Set(); // answers that are on their way
  const open = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  const server = listen(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const text = Buffer.concat(chunks).toString('utf8');
    const url = new URL(req.url, 'http://x');
    const js = (o, status = 200) => (res.writeHead(status, { ...open, 'content-type': 'application/json' }), res.end(JSON.stringify(o)));
    if (url.pathname === '/test') {
      if (req.method === 'GET') return js({ ai: S.ai.map((x) => [x.kind, x.stopped, JSON.stringify(x.body.messages)]), builds: S.tables.builds.map((r) => [r.kind, r.state, r.text.length]), chains: S.tables.chains.map((r) => [r.state, r.step, r.tries]), locks: S.tables.ai_inflight.length, calls: S.tables.ai_calls.map((c) => c.kind), sent: T.sent, cut: T.cut });
      const o = JSON.parse(text || '{}');
      if (o.forget) (ordinary(), Object.assign(T, { old: false, off: false, cuts: [], sent: [], cut: 0, answer: null }));
      if (o.texts) Object.assign(S.texts, o.texts);
      for (const k of ['takes', 'slowStart']) if (k in o) S[k] = o[k];
      for (const k of ['old', 'off', 'cuts']) if (k in o) T[k] = o[k];
      if (o.settings) Object.assign(S.tables.settings[0].value, o.settings);
      if (o.clear) S.tables.builds = []; // what the job of the database does with an old row
      if (o.broken) S.broken = new Set(o.broken); // tables that are not there
      if ('answer' in o) T.answer = o.answer; // what a kind of step is answered with, instead of being written: { kind: { status, body } }
      if (o.minute) (S.tables.chains.forEach((r) => (r.due = new Date(Date.now() - 1000).toISOString())), await post({ kind: 'mind' })); // a minute has gone by, and the database's minder asks
      if (o.hangup) for (const l of lines) l.destroy(); // the signal goes, and every line with it
      return js({ ok: true });
    }
    if (req.method === 'OPTIONS') return (res.writeHead(204, open), res.end());
    let b = {};
    try {
      b = JSON.parse(text);
    } catch {
      /* not ours */
    }
    const fn = url.pathname.split('/').pop();
    if (T.off) return (T.sent.push([fn, b.kind, 'off']), req.socket.destroy());
    if (T.answer?.[b.kind]) return (T.sent.push([fn, b.kind, 'answered']), js(T.answer[b.kind].body, T.answer[b.kind].status));
    const cut = fn.startsWith('make') ? T.cuts.findIndex((c) => c.kind === b.kind) : -1;
    const { at = null, dead = false } = cut >= 0 ? T.cuts.splice(cut, 1)[0] : {};
    T.sent.push([fn, b.kind, at === null ? '' : `cut ${at}`, b.job || '']);
    if (at !== null) T.cut += 1;
    if (at === 'unsent') return req.socket.destroy();
    if (!fn.startsWith('make') && fn !== 'ai') return js({ ok: true });
    if (T.old) {
      // As the function was before: it does not read a name, and has never heard of the two questions.
      if (b.kind === 'pick-up' || b.kind === 'drop') return js({ ok: false, why: 'bad_request' }, 400);
      delete b.job;
    }
    const answer = (fn === 'ai' ? ai : make)(new Request('http://fn.test' + url.pathname, { method: 'POST', headers: { origin: 'http://127.0.0.1:8791' }, body: JSON.stringify(b) }));
    if (at === 'before') return (setTimeout(() => req.socket.destroy(), 60), void answer.then((r) => r.body?.cancel()));
    const r = await answer;
    if (res.destroyed) return void r.body?.cancel();
    res.writeHead(r.status, { ...Object.fromEntries(r.headers), ...open });
    if (!r.body) return res.end();
    const reader = r.body.getReader();
    lines.add(res);
    res.on('close', () => (lines.delete(res), void reader.cancel().catch(() => undefined))); // the phone went away
    let n = 0;
    for (;;) {
      const { value, done } = await reader.read().catch(() => ({ done: true }));
      if (done) break;
      n += value.length;
      if (!res.write(value)) await new Promise((ok_) => (res.once('drain', ok_), res.once('close', ok_)));
      if (typeof at !== 'number' || n < at) continue;
      if (dead) return; // the line stands, and nothing comes down it any more
      return res.destroy();
    }
    if (at === 'after') return (await wait(150), res.destroy()); // every letter is there, and the line breaks before it says so
    res.end();
  });
  server.keepAliveTimeout = 300000;
  server.listen(PORT, '127.0.0.1', () => console.log(`hold: listening on ${PORT}`));
  void outside;
}
