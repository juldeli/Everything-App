// Somebody who means to run up the AI bill, played for nothing (22 December 2026, orders D8). Julian, the evening before: "someone may just
// run a bunch of experiments that run up the AI bill."
//
//   node scripts/abuse-check.mjs               every rule, then every play, and the table of what each one cost (about two minutes)
//   node scripts/abuse-check.mjs --rules       only the rules, one by one (this is what scripts/server-check.mjs runs)
//   node scripts/abuse-check.mjs --only=lent   the plays with that word in their names
//   node scripts/abuse-check.mjs --rush=50,200,500   not somebody who means it: so many new people typing a wish within one minute, by the
//                                              real clock (about four minutes each). --with='{"small":120}' sets limits, --cap=20 the day's money
//   SUPABASE_DIR=/some/other/supabase          that copy instead, to see these cases on older code
//
// WHAT IS REAL: the functions (supabase/functions), loaded as they are; the SQL files, on a Postgres of their own, thrown away afterwards; and
// that many connections ask it at once, so a race here is a race.
// WHAT IS STOOD IN FOR: the AI, which writes letter by letter and charges as Claude does (below); the shop; the App Store, which says no; the
// sources of the look-ups, which only count; and the time, which stands still until everything has been answered and then goes to the
// next thing somebody waits for. So a day of a program that never sleeps takes seconds, and comes out the same every time.
//
// HOW IT CHARGES. By the prices in make/index.ts. Our instructions count 4.05 letters a token, an app's page two, other alphabets one token a
// byte; the instructions are kept for five minutes, as the API keeps them. That gives 41,000 tokens in for a code step, which is what
// ai_calls has as its average, and it writes 20,000, also the average. "most": it writes all it is allowed to, every time.
//
// The bill is what the AI charged, added up here. The log is what our functions wrote down of it (ai_calls). Every limit goes by the log, so
// money that is in the bill and not in the log is money no limit sees.
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, chownSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const base = resolve(process.env.SUPABASE_DIR || join(root, 'supabase'));
const RULES = process.argv.includes('--rules');
const ONLY = ((process.argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || '').toLowerCase().split(',').filter(Boolean);

/* ---------- the count ---------- */

let checks = 0;
const problems = [];
let group = '';
const show = (v) => (typeof v === 'string' ? v : JSON.stringify(v)) ?? String(v);
const ok = (name, good, got = '') => {
  checks += 1;
  if (!good) problems.push(`${group}: ${name}${got === '' ? '' : `\n      got ${show(got).slice(0, 400)}`}`);
};
const numbers = []; // what a part measured, printed under its line
const same = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `${show(got)}, wanted ${show(want)}`.slice(0, 400));
async function part(name, fn) {
  if (ONLY.length && !ONLY.some((w) => name.toLowerCase().includes(w))) return;
  group = name;
  const [before, from, t0] = [problems.length, checks, real.now()];
  try {
    await fn();
  } catch (e) {
    problems.push(`${name}: stopped, ${String(e?.stack || e).split('\n').slice(0, 3).join(' ').slice(0, 500)}`);
  }
  const bad = problems.length - before;
  console.log(`${bad ? 'FAIL' : 'ok  '} ${name}: ${checks - from} checks${bad ? `, ${bad} failed` : ''}${process.env.TIMES ? ` (${((real.now() - t0) / 1000).toFixed(1)} s)` : ''}`);
  for (const n of numbers.splice(0)) console.log('     ' + n);
}

/* ---------- time ---------- */

const real = { now: Date.now, set: setTimeout, clear: clearTimeout, every: setInterval, stop: clearInterval, soon: setImmediate, Date };
let busy = 0; // trips to the database, and sums the machine does beside us
let calm = [];
const during = (p) => {
  busy += 1;
  return p.finally(() => {
    busy -= 1;
    if (!busy) calm.splice(0).forEach((f) => f());
  });
};
const clock = { at: 0, waits: new Map(), n: 0 };
const START = real.Date.UTC(2026, 11, 28, 9, 0); // a Monday morning after everything here was written
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** From here on time only moves when nobody has anything left to do. */
function takeTime() {
  clock.at = START;
  globalThis.setTimeout = (f, ms = 0, ...a) => (clock.waits.set((clock.n += 1), { at: clock.at + Math.ceil(Math.max(0, ms)), f: () => f(...a) }), clock.n);
  globalThis.setInterval = (f, ms = 0, ...a) => {
    const id = (clock.n += 1);
    const again = () => clock.waits.set(id, { at: clock.at + Math.ceil(Math.max(1, ms)), f: () => (again(), f(...a)) });
    again();
    return id;
  };
  globalThis.clearTimeout = globalThis.clearInterval = (id) => void clock.waits.delete(id);
  globalThis.Date = class extends real.Date {
    constructor(...a) {
      a.length ? super(...a) : super(clock.at);
    }
    static now() {
      return clock.at;
    }
  };
}
/** Runs some work to its end, moving time on whenever everybody waits. */
async function run(work) {
  let over = false;
  let bad = null;
  let out;
  work.then((x) => ((out = x), (over = true)), (e) => ((bad = e), (over = true)));
  for (;;) {
    for (let quiet = 0; quiet < 4; quiet += 1) {
      await new Promise((r) => real.soon(r));
      if (busy) (await new Promise((r) => calm.push(r)), (quiet = -1));
    }
    if (over) break;
    let next = Infinity;
    for (const w of clock.waits.values()) if (w.at < next) next = w.at;
    if (next === Infinity) throw new Error('nothing is left to wait for, and it is not over');
    clock.at = Math.max(clock.at, next);
    for (const [id, w] of [...clock.waits]) if (w.at <= clock.at && clock.waits.delete(id)) w.f();
  }
  if (bad) throw bad;
  return out;
}

/* ---------- the database: a real one ---------- */

const bin = [process.env.PGBIN, ...(existsSync('/usr/lib/postgresql') ? readdirSync('/usr/lib/postgresql').sort((a, b) => b - a).map((v) => `/usr/lib/postgresql/${v}/bin`) : []), '/opt/homebrew/opt/postgresql@17/bin', '/usr/local/opt/postgresql@17/bin'].find((d) => d && existsSync(join(d, 'initdb')));
const quote = (t) => `'${String(t).replace(/\u0000/g, '').replace(/'/g, "''")}'`;

/** One line to the database, speaking its own language (there is no driver among our packages). One question at a time. */
class Line {
  constructor(path, user, db) {
    this.todo = [];
    this.left = Buffer.alloc(0);
    this.free = false;
    this.socket = connect(path);
    this.socket.on('data', (d) => this.hear(d));
    this.socket.on('error', () => undefined);
    const who = Buffer.from(`user\0${user}\0database\0${db}\0\0`);
    const head = Buffer.alloc(8);
    head.writeInt32BE(who.length + 8, 0);
    head.writeInt32BE(196608, 4);
    this.socket.write(Buffer.concat([head, who]));
  }
  ask(sql) {
    return during(
      new Promise((yes, no) => {
        this.todo.push({ sql, yes, no, rows: [], bad: null });
        this.next();
      }),
    );
  }
  next() {
    if (!this.free || !this.todo.length) return;
    this.free = false;
    const text = Buffer.from(this.todo[0].sql + '\0');
    const head = Buffer.alloc(5);
    head.write('Q');
    head.writeInt32BE(text.length + 4, 1);
    this.socket.write(Buffer.concat([head, text]));
  }
  hear(d) {
    this.left = Buffer.concat([this.left, d]);
    while (this.left.length >= 5) {
      const size = this.left.readInt32BE(1) + 1;
      if (this.left.length < size) return;
      const what = String.fromCharCode(this.left[0]);
      const body = this.left.subarray(5, size);
      this.left = this.left.subarray(size);
      const q = this.todo[0];
      if (what === 'D') {
        const row = [];
        let at = 2;
        for (let i = body.readInt16BE(0); i > 0; i -= 1) {
          const n = body.readInt32BE(at);
          at += 4;
          row.push(n < 0 ? null : body.toString('utf8', at, at + n));
          at += Math.max(0, n);
        }
        q.rows.push(row);
      } else if (what === 'E' && q) {
        const said = Object.fromEntries(body.toString('utf8').split('\0').filter(Boolean).map((x) => [x[0], x.slice(1)]));
        q.bad = Object.assign(new Error(said.M), { code: said.C });
      } else if (what === 'Z') {
        this.free = true;
        if (q && this.asked) (this.todo.shift(), q.bad ? q.no(q.bad) : q.yes(q.rows));
        this.asked = true;
        this.next();
      }
    }
  }
}

let pgDir = '';
const pg = (cmd, args, input) => {
  const asRoot = process.getuid?.() === 0; // Postgres will not run as root: there it runs as its own user
  const [c, a] = asRoot && cmd !== 'psql' ? ['runuser', ['-u', 'postgres', '--', join(bin, cmd), ...args]] : [join(bin, cmd), args];
  const r = spawnSync(c, a, { input, encoding: 'utf8', env: { ...process.env, PGOPTIONS: '-c client_min_messages=error' } });
  if (r.status !== 0) throw new Error(`${cmd}: ${(r.stderr || String(r.error)).trim().split('\n').slice(0, 3).join(' ')}`);
  return r.stdout;
};
const psql = (db, sql, user = 'deploy') => pg('psql', ['-h', pgDir, '-U', user, '-d', db, '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-f', '-'], sql).trim();
/** Our own files in the order they run. The first two of 11 December run the other way round than their names: one fills in what the other makes. */
const place = (f) => f.replace('app_ios_on', 'app_storex');
const FILES = readdirSync(join(base, 'migrations')).filter((f) => f.endsWith('.sql')).sort((a, b) => (place(a) < place(b) ? -1 : 1));
const migration = (f) => readFileSync(join(base, 'migrations', f), 'utf8');
/** The same file with a clock that can be moved. */
const moved = (sql) => sql.replace(/\bnow\(\)/g, 'test.now()').replace(/\bcurrent_date\b/g, '(test.now())::date');

function startDatabase() {
  pgDir = mkdtempSync(join(tmpdir(), 'abuse-pg-'));
  if (process.getuid?.() === 0) {
    const [uid, gid] = ['-u', '-g'].map((f) => Number(execFileSync('id', [f, 'postgres'], { encoding: 'utf8' })));
    chownSync(pgDir, uid, gid);
    chmodSync(pgDir, 0o755);
  }
  pg('initdb', ['-D', join(pgDir, 'data'), '-U', 'postgres', '-A', 'trust', '--no-sync', '-E', 'UTF8', '--locale=C.UTF-8']);
  pg('pg_ctl', ['-D', join(pgDir, 'data'), '-w', '-l', join(pgDir, 'log'), '-o', `-c listen_addresses='' -c unix_socket_directories='${pgDir}' -c fsync=off -c synchronous_commit=off -c full_page_writes=off -c timezone=UTC -c max_connections=60`, 'start']);
  psql('postgres', 'create role anon; create role authenticated; create role service_role bypassrls; create role deploy login createrole;', 'postgres');
}
/** What the database has before any file of ours: the rights new things start with, the two extensions stood in for, and the clock. */
const SETUP = `
  alter schema public owner to deploy;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges for role deploy in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges for role deploy in schema public grant all on functions to anon, authenticated, service_role;
  alter default privileges for role deploy in schema public grant all on sequences to anon, authenticated, service_role;
  create schema cron; grant usage on schema cron to deploy;
  create table cron.job (jobid bigint generated always as identity, jobname text unique, schedule text, command text, active boolean default true);
  create function cron.schedule(a text, b text, c text) returns bigint language sql security definer as $f$
    insert into cron.job (jobname, schedule, command) values (a, b, c) on conflict (jobname) do update set schedule = b, command = c returning jobid $f$;
  grant select on cron.job to deploy;
  create schema net; grant usage on schema net to deploy, service_role;
  create table net.http_request_queue (id bigint generated always as identity, url text, body jsonb, headers jsonb, timeout_milliseconds integer);
  create table net._http_response (id bigint, status_code integer, content_type text, headers jsonb, content text, timed_out boolean, error_msg text, created timestamptz not null default now());
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{"Content-Type": "application/json"}', timeout_milliseconds integer default 5000) returns bigint language sql security definer as $f$
    insert into net.http_request_queue (url, body, headers, timeout_milliseconds) values (url, body, headers, timeout_milliseconds) returning id $f$;
  grant select, insert, update on all tables in schema net to deploy;
  create schema test; grant usage on schema test to public;
  create function test.now() returns timestamptz language sql stable as $f$ select coalesce(nullif(pg_catalog.current_setting('test.now', true), '')::timestamptz, pg_catalog.now()) $f$;`;
function makeDatabase(db, files = FILES, turn = moved) {
  psql('postgres', `create database ${db}`, 'postgres');
  psql(db, SETUP, 'postgres');
  for (const f of files) psql(db, turn(migration(f)));
}

/** The database as the functions see it: the calls of its client that they use, turned into the SQL that Supabase makes of them. */
function openDatabase(db, lines = 12) {
  const all = Array.from({ length: lines }, () => new Line(join(pgDir, '.s.PGSQL.5432'), 'postgres', db));
  const stamp = () => `set test.now = '${new real.Date(clock.at || real.now()).toISOString()}'; `;
  const least = () => all.reduce((a, b) => (b.todo.length < a.todo.length ? b : a));
  const self = { sent: null, seen: [], fails: null }; // fails: a test for one kind of trip, to have it come back with an error
  const ask = (sql, as = 'service_role') => (self.sent?.push(sql), least().ask(`${stamp()}set role ${as}; ${sql}`));
  const keys = new Map();
  const about = async (what, sql) => {
    if (!keys.has(what)) keys.set(what, (await ask(sql, 'postgres'))[0] || null);
    return keys.get(what);
  };
  const lit = (v) => (v === null || v === undefined ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v) : typeof v === 'object' ? quote(JSON.stringify(v)) + '::jsonb' : quote(v));
  const sorry = (e) => ({ data: null, error: { code: e.code, message: e.message }, count: null });
  const { seen } = self; // every trip, for the checks that want none
  const from = (table) => {
    const q = { op: 'select', cols: '*', test: [], tail: '', one: false, head: false, count: false, back: '', rows: null };
    const go = async () => {
      seen.push(`${q.op} ${table}`);
      if (self.fails?.(`${q.op} ${table}`)) return sorry({ code: '57014', message: 'it took too long' });
      const T = `public."${table}"`;
      const where = q.test.length ? ' where ' + q.test.join(' and ') : '';
      const back = /^(update|delete)$/.test(q.op) ? q.back.split(',').map((c) => 'x.' + c.trim()).join(', ') : q.back;
      const made = (sql) => ask(q.back ? `with r as (${sql} returning ${back}) select coalesce(json_agg(r), '[]') from r` : `with r as (${sql} returning 1) select count(*) from r`);
      try {
        let got;
        if (q.op === 'select' && q.head) return { data: null, error: null, count: Number((await ask(`select count(*) from ${T} x${where}`))[0][0]) };
        if (q.op === 'select') got = JSON.parse((await ask(`select coalesce(json_agg(t), '[]') from (select ${q.cols} from ${T} x${where}${q.tail}) t`))[0][0]);
        else {
          let sql = `delete from ${T} x${where}`;
          if (q.op !== 'delete') {
            const rows = [].concat(q.rows);
            const cols = [...new Set(rows.flatMap((r) => Object.keys(r).filter((k) => r[k] !== undefined)))].map((k) => `"${k}"`);
            const given = quote(JSON.stringify(q.op === 'update' ? rows[0] : rows));
            if (q.op === 'update') sql = `update ${T} x set ${cols.map((c) => `${c} = r.${c}`).join(', ')} from json_populate_record(null::${T}, ${given}) r${where}`;
            else sql = `insert into ${T} (${cols}) select ${cols} from json_populate_recordset(null::${T}, ${given})`;
            if (q.op === 'upsert') {
              const [key] = await about('key ' + table, `select string_agg('"' || a.attname || '"', ', ') from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey) where i.indrelid = '${T}'::regclass and i.indisprimary`);
              sql += ` on conflict (${key}) do update set ${cols.map((c) => `${c} = excluded.${c}`).join(', ')}`;
            }
          }
          const r = (await made(sql))[0][0];
          if (!q.back) return { data: null, error: null, count: Number(r) };
          got = JSON.parse(r);
        }
        return { data: q.one ? got[0] || null : got, error: null, count: got.length };
      } catch (e) {
        return sorry(e);
      }
    };
    const is = (op) => (k, v) => (q.test.push(v === null ? `x."${k}" is null` : `x."${k}" ${op} ${lit(v)}`), b);
    const b = {
      select: (cols, o) => (q.op === 'select' ? ((q.cols = cols || '*'), (q.head = !!o?.head)) : (q.back = cols || '*'), b),
      insert: (rows) => ((q.op = 'insert'), (q.rows = rows), b),
      upsert: (rows) => ((q.op = 'upsert'), (q.rows = rows), b),
      update: (row) => ((q.op = 'update'), (q.rows = row), b),
      delete: () => ((q.op = 'delete'), b),
      eq: is('='), neq: is('<>'), gte: is('>='), gt: is('>'), lt: is('<'), lte: is('<='),
      in: (k, v) => (q.test.push(`x."${k}" in (${v.map(lit).join(', ')})`), b),
      order: (k, o) => ((q.tail += ` order by "${k}"${o?.ascending === false ? ' desc' : ''}`), b),
      limit: (n) => ((q.tail += ` limit ${n}`), b),
      maybeSingle: () => ((q.one = true), b),
      then: (yes, no) => go().then(yes, no),
    };
    return b;
  };
  const rpc = async (name, args = {}) => {
    seen.push('rpc ' + name);
    if (self.fails?.('rpc ' + name)) return sorry({ code: '57014', message: 'it took too long' });
    try {
      const f = await about('fn ' + name, `select proretset, prorettype = 'void'::regtype from pg_proc where proname = ${quote(name)} and pronamespace = 'public'::regnamespace`);
      if (!f) return { data: null, error: { code: 'PGRST202', message: 'no such function' }, count: null };
      const call = `public.${name}(${Object.entries(args).map(([k, v]) => `${k} => ${lit(v)}`).join(', ')})`;
      if (f[1] === 't') return await ask(`select ${call}`), { data: null, error: null };
      const r = await ask(f[0] === 't' ? `select coalesce(json_agg(t), '[]') from ${call} t` : `select to_json(${call})`);
      return { data: r[0][0] === null ? null : JSON.parse(r[0][0]), error: null };
    } catch (e) {
      return sorry(e);
    }
  };
  return Object.assign(self, { client: () => ({ from, rpc }), ask, one: async (sql) => (await ask(sql, 'postgres')).map((r) => r.join('|')).join('\n'), close: () => all.forEach((l) => l.socket.destroy()) });
}

/* ---------- the AI: it writes, and it charges ---------- */

const PRICE = { sonnet: { in: 2e-6, out: 10e-6, write: 1.25, read: 0.05 }, haiku: { in: 0.1e-6, out: 0.5e-6, write: 1.25, read: 0.1 } };
/** What each step writes as a rule, in tokens, by the most it may (the table of `max` in make/index.ts). */
const USUAL = { 4000: 1500, 6000: 2800, 7000: 2800, 11000: 5000, 12000: 1500, 16000: 7000, 44000: 20000, 52000: 20000 };
const letters = new TextEncoder();
const tokens = (t, prose) => {
  const all = letters.encode(t).length;
  const plain = t.replace(/[^\x00-\x7f]/g, '').length;
  return Math.ceil(plain / (prose ? 4.05 : 2) + (all - plain));
};
const AI = { usd: 0, calls: 0, most: false, kept: new Map(), fails: null, under: 0, top: 0 };
const charge = (usd) => {
  AI.usd += usd;
};
/** What goes in: our instructions, kept for five minutes where we ask for that, and what this person sent. */
function goesIn(b, p) {
  const parts = Array.isArray(b.system) ? b.system : [{ text: String(b.system || '') }];
  const use = { input_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
  for (const x of parts) {
    const n = tokens(x.text, true);
    const key = b.model + x.text.length + x.text.slice(-200);
    const warm = x.cache_control && AI.kept.get(key) > Date.now() - 300000;
    if (x.cache_control) AI.kept.set(key, Date.now());
    use[!x.cache_control ? 'input_tokens' : warm ? 'cache_read_input_tokens' : 'cache_creation_input_tokens'] += n;
  }
  for (const m of b.messages) {
    for (const c of Array.isArray(m.content) ? m.content : [{ type: 'text', text: m.content }]) use.input_tokens += c.type === 'image' ? 1600 : tokens(c.text || '', false);
  }
  charge((use.input_tokens + use.cache_creation_input_tokens * p.write + use.cache_read_input_tokens * p.read) * p.in);
  return use;
}
/** An answer of the shape that was asked for, saying nothing wrong. */
const shaped = (s) =>
  s.enum ? s.enum[0] : s.type === 'object' ? Object.fromEntries(Object.entries(s.properties || {}).map(([k, v]) => [k, shaped(v)])) : s.type === 'array' ? [] : s.type === 'boolean' ? false : s.type === 'number' || s.type === 'integer' ? 1 : 'fine';
function small(b) {
  const sys = Array.isArray(b.system) ? b.system.map((x) => x.text).join('') : String(b.system || '');
  const no = AI.refuse?.(b); // "care": somebody who may be hurting
  if (/^Someone typed what they want a small app/.test(sys)) return no ? { does: 'x', row: no === 'care' ? 'R14' : 'R27', result: 'REFUSE', care: no === 'care', adults: false, left: '', names: [], job: '', sort: 'other' } : { does: 'x', row: 'R59', result: 'BUILD', care: false, adults: false, left: '', names: [], job: '', sort: 'tracker' };
  // Two readers begin with the same words: the App Store version's names a row, the web link's gives a verdict.
  if (/^You check a phone app/.test(sys)) return b.output_config.format.schema.properties.verdict ? { app: 'a small app', verdict: no ? (no === 'care' ? 'care' : 'no') : 'fine' } : { app: 'a small app', words: no ? 'Today' : '', act: 'does', row: no ? (no === 'care' ? 'R14' : 'R27') : 'fine', care: no === 'care', adults: false };
  if (/^Someone wants a phone app made for them/.test(sys)) return { terms: [], names: [] };
  if (/^Someone has opened an app that makes phone apps/.test(sys)) return { no: false, care: false, mode: 'life', apps: ['focus', 'todo', 'sleep'].map((model) => ({ model, name: 'Night Planner', line: 'What there is to do before bed.', wish: 'a planner for the evening' })) };
  return shaped(b.output_config?.format?.schema || { type: 'string' });
}
const event = (e) => letters.encode(`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`);
async function claude(b, signal) {
  AI.calls += 1;
  const p = /haiku/.test(b.model) ? PRICE.haiku : PRICE.sonnet;
  if (AI.fails === 'credit') return new Response(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.' } }), { status: 400 });
  if (AI.fails) return new Response(JSON.stringify({ error: { type: 'overloaded_error', message: 'busy' } }), { status: AI.fails });
  const use = goesIn(b, p);
  if (!b.stream) {
    const text = JSON.stringify(small(b));
    const out = AI.most ? b.max_tokens : Math.min(b.max_tokens, 40 + Math.ceil(text.length / 3));
    charge(out * p.out);
    await wait(900);
    return new Response(JSON.stringify({ content: [{ type: 'text', text }], stop_reason: 'end_turn', usage: { ...use, output_tokens: out } }), { status: 200 });
  }
  const all = AI.most ? b.max_tokens : Math.min(b.max_tokens, USUAL[b.max_tokens] || 20000);
  const first = b.max_tokens === 4000 ? '{"t":"app","name":"Plant Care","kind":"plant care"}\n' : '<!doctype html><html lang="en-GB" data-kit="1" data-ai="1"><head><title>Mine</title><!--KIT--></head><body><script>\n';
  const more = b.max_tokens === 4000 ? (n) => (JSON.stringify({ t: 'must', items: ['one more line of it'] }) + '\n').repeat(Math.max(1, Math.round(n / 48))) : (n) => 'let a=1; '.repeat(Math.max(1, Math.round(n / 9)));
  const PIECES = 6;
  let gone = false;
  AI.under += 1;
  AI.top = Math.max(AI.top, AI.under);
  const end = () => (gone ||= !!(AI.under -= 1, true));
  let line = null;
  signal?.addEventListener('abort', () => {
    if (gone) return;
    end();
    line?.error(new DOMException('This operation was aborted', 'AbortError')); // what fetch does to whoever is reading
  });
  const body = new ReadableStream({
    async start(c) {
      line = c;
      const put = (e) => {
        try {
          c.enqueue(event(e));
        } catch {
          /* nobody listens */
        }
      };
      await wait(1500); // it reads what it was sent first: whoever hangs up now has been charged for that, and never hears how much
      if (gone) return;
      put({ type: 'message_start', message: { usage: use } });
      for (let i = 0; i < PIECES && !gone; i += 1) {
        await wait((all / PIECES / 175) * 1000); // about 175 tokens a second
        if (gone) break;
        if (AI.hangs?.(b, i)) return void (AI.under -= 1); // never another word: the worker it was for is about to die
        charge((all / PIECES) * p.out);
        put({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: (i ? '' : first) + more((all / PIECES) * 2) } });
      }
      if (gone) return;
      end();
      put({ type: 'message_delta', delta: { stop_reason: AI.most && all === b.max_tokens ? 'max_tokens' : 'end_turn' }, usage: { output_tokens: all } });
      try {
        c.close();
      } catch {
        /* nobody listens */
      }
    },
    cancel: () => void (gone || end()),
  });
  return new Response(body, { status: 200 });
}

/** The shop, as RevenueCat answers for a name: `plans` holds the names that bought something. */
const shop = { plans: new Map(), asked: 0 };
const looked = { apple: 0, sources: new Map() };
const outside = async (url, init) => {
  const at = new URL(String(url));
  if (at.hostname === 'api.anthropic.com') return claude(JSON.parse(init.body), init.signal);
  if (at.hostname === 'api.revenuecat.com') {
    shop.asked += 1;
    const has = shop.plans.get(decodeURIComponent(at.pathname.split('/').pop()));
    return new Response(JSON.stringify({ subscriber: { subscriptions: has ? { 'com.juldeli.everything.yearly': has } : {} } }), { status: 200 });
  }
  if (at.hostname === 'itunes.apple.com') return (looked.apple += 1), new Response('no', { status: 403 });
  looked.sources.set(at.hostname, (looked.sources.get(at.hostname) || 0) + 1);
  await wait(200);
  return new Response(JSON.stringify({ results: [], hits: [], products: [], docs: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
};

/* ---------- the functions themselves ---------- */

const env = { ANTHROPIC_API_KEY: 'a-key', SUPABASE_URL: 'http://db.test', SUPABASE_SERVICE_ROLE_KEY: 'a-service-key', REVENUECAT_KEY: 'a-shop-key' };
let served = null;
let server = null;
const handlers = {};
async function loadFunctions(client) {
  globalThis.Deno = { env: { get: (k) => env[k] }, serve: (h) => (served = h) };
  globalThis.EdgeRuntime = { waitUntil: (p) => void Promise.resolve(p).catch(() => undefined) };
  globalThis.fetch = outside;
  globalThis.__client = client;
  // What the machine works out beside us (signing a pass, the code of an address) is work too: time waits for it.
  const P = Object.getPrototypeOf(crypto.subtle);
  for (const k of ['sign', 'verify', 'importKey', 'digest']) {
    const f = P[k];
    P[k] = function (...a) {
      return during(f.apply(this, a));
    };
  }
  server = await createServer({
    root,
    configFile: false,
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, fs: { strict: false } },
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [{ name: 'deno', enforce: 'pre', resolveId: (id) => (id.startsWith('npm:') ? '\0npm' : null), load: (id) => (id === '\0npm' ? 'export const createClient = () => globalThis.__client();' : null) }],
  });
  for (const name of ['make', 'ai', 'net', 'keep', 'report']) handlers[name] = await loadOne(name);
}
/** One function, as a worker that is never too old: Supabase starts a new one when it is. */
async function loadOne(name, tag = '') {
  served = null;
  Date.now = () => START + 1e13; // (time is still the real one here: every copy is loaded before takeTime)
  await server.ssrLoadModule('/@fs' + join(base, 'functions', name, 'index.ts') + tag);
  Date.now = real.now;
  return served;
}
const file = (p) => server.ssrLoadModule('/@fs' + join(base, 'functions', p));

/* ---------- who asks ---------- */

/** One request, from a phone or a program, and the address it comes from. `leave`: hangs up after so many letters. */
async function post(fn, who, body, o = {}) {
  const req = new Request('http://fn.test/' + fn, {
    method: 'POST',
    headers: { origin: 'capacitor://localhost', ...(who.ip ? { 'cf-connecting-ip': who.ip } : {}), ...(who.says ? { 'x-forwarded-for': who.says, 'x-real-ip': who.says } : {}) },
    body: JSON.stringify({ code: who.code || 'app-ios', device: who.name, ...(who.code && !who.code.startsWith('app-') ? {} : { store: true, age: 'adult' }), ...body }),
  });
  const res = await (o.by || handlers[fn])(req);
  let text = '';
  if (o.leave === 0 && res.status === 200) await res.body?.cancel(); // before the first word
  else if (o.leave && res.body) {
    const r = res.body.getReader();
    const dec = new TextDecoder();
    for (;;) {
      const { value, done } = await r.read();
      if (done) break;
      text += dec.decode(value, { stream: true });
      if (text.length >= o.leave) {
        await r.cancel();
        break;
      }
    }
  } else text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* a page */
  }
  const why = res.status === 200 ? '' : `${json?.why || res.status}${json?.of ? ` (${json.of})` : ''}`;
  if (why) tally(why);
  return { status: res.status, text, json, why };
}
let told = new Map(); // how often each reason was given
const tally = (why) => told.set(why, (told.get(why) || 0) + 1);

const PAGE = `<!doctype html><!--\nNAME: Water Log\nIDEA: A glass that fills.\n--><html lang="en-GB" data-kit="1" data-ai="1"><head><title>Water Log</title><!--KIT--><style>.wl-hero{position:absolute;color:#123456}</style></head><body><h1>Today</h1><button aria-label="Add a glass">Add</button><script>const KEY='water:v1';let n=3;document.title=\`You drank \${n} glasses\`;</script></body></html>`;
/** An app of so many letters. */
const pageOf = (n, letter = 'let a=1; ') => PAGE.replace('let n=3;', () => 'let n=3;' + letter.repeat(Math.max(0, Math.ceil((n - PAGE.length) / letter.length))));
const APP43 = pageOf(43000); // as long as the longest app the AI wrote in tests/kit/builds
const WISH = 'a plant diary';
let made = 0;
const phone = (more = {}) => ({ name: 'phone-' + String((made += 1)).padStart(8, '0'), ip: '198.51.100.7', ...more });
const passOf = (r) => {
  try {
    return JSON.parse(r.text.split('\n')[0]).pass;
  } catch {
    return undefined;
  }
};
const written = (r) => r.status === 200 && r.text.length > 2000;

/**
 * An ordinary person: says what they want, answers, gets their app, opens it, changes it once. Every step as the phone sends it.
 * Gives why it stopped, or '' when all of it went through.
 */
async function person(who, o = {}) {
  const fine = (x) => (who.code && !who.code.startsWith('app-') ? x.json?.safe : x.json?.passed) === true; // the web link's word for it, and the App Store version's
  let r = await post('make', who, { kind: 'suggest', said: 'my plants keep dying', day: true });
  r = await post('make', who, { kind: 'ask', wish: WISH });
  if (r.why) return 'ask: ' + r.why;
  const pass = passOf(r);
  await wait(9000); // picks a look
  r = await post('make', who, { kind: 'design', wish: WISH, pass, app: 'Plant Diary', look: 'Fresh cut' });
  if (r.why) return 'design: ' + r.why;
  if (o.between) await o.between();
  await wait(12000); // the last of the questions
  r = await post('make', who, { kind: 'code', wish: WISH, pass, app: 'Plant Diary', look: 'Fresh cut', answers: 'Which plants?\n- Houseplants', html: pageOf(20000) });
  if (r.why) return 'code: ' + r.why;
  r = await post('make', who, { kind: 'edit', wish: WISH, html: APP43, ask: 'The words on two buttons run off their edge.' }); // the look check's fix
  if (r.why && !o.unfixed) return 'fix: ' + r.why; // (refused, the app opens as it was: fixLook in src/lib/make.ts)
  r = await post('make', who, { kind: 'check', wish: WISH, html: PAGE, pass });
  if (!fine(r)) return 'check: ' + (r.why || 'not passed');
  await post('make', who, { kind: 'free', opened: [{ what: 'build', one: 'a' + who.name }] });
  if (o.build) return '';
  await wait(600000);
  r = await post('make', who, { kind: 'edit', wish: WISH, html: APP43, ask: 'make it green' });
  if (r.why) return 'change: ' + r.why;
  r = await post('make', who, { kind: 'check', wish: WISH, html: PAGE });
  if (!fine(r)) return 'check of the change: ' + (r.why || 'not passed');
  await post('make', who, { kind: 'free', opened: [{ what: 'fix', one: 'b' + who.name }] });
  return '';
}
/** A program that has our phone's way of asking, and none of its manners: the dearest step there is, as often as it is let. */
let wise = false; // it has been told that a new name gets no pass that way, and does not ask again
async function grab(who, kind = 'build') {
  if (!who.pass) {
    let r = wise ? { why: 'budget (stranger)' } : await post('make', who, { kind: 'wish', wish: WISH }); // a pass for a fifteenth of a cent
    wise ||= r.why === 'budget (stranger)';
    who.pass = r.json?.pass;
    if (!who.pass) who.pass = passOf((r = await post('make', who, { kind: 'ask', wish: WISH })));
    if (!who.pass) return r;
  }
  const r = await post('make', who, { kind, wish: WISH, pass: who.pass, html: APP43, ask: 'make it green', err: 'x is not defined' });
  if (r.why !== 'pass') return r;
  who.pass = undefined; // it was yesterday's
  return grab(who, kind);
}

/* ---------- a day ---------- */

/** What the lead would switch on (the report says why these numbers), with the free app counted and plans on sale. */
export const ALL_ON = { change_max: 28000, gap: 8, per_address: 30, address_share: 0.5, daily_usd_paid: 12, phone_usd: { free: 1.1, trial: 1.9, paid: 12 }, small: 120, free: { builds: 1, fixes: 1 } };
let db = null;
let tables = [];
let days = 0;
/** A new morning with nothing in it: today's settings and `ai` on top of them, and what the link everybody has allows. The two limits for an address
 *  that are on by themselves for making are off here, so that the others can be seen alone; `ours`: as it is with nothing set. */
async function morning(ai = {}, o = {}) {
  days += 1;
  clock.at = START + days * 864e5;
  clock.waits.clear();
  Object.assign(AI, { usd: 0, calls: 0, most: o.most === true, fails: null, hangs: null, refuse: null, under: 0, top: 0 });
  AI.kept.clear();
  shop.plans.clear();
  shop.asked = looked.apple = 0;
  looked.sources.clear();
  told = new Map();
  wise = false;
  await db.ask(`truncate ${tables.join(', ')}`, 'postgres');
  const value = { on: true, daily_usd: o.cap ?? 6.19, model: 'claude-haiku-5-5', ...(o.ours ? {} : { per_address: 0, address_share: 0 }), ...ai };
  await db.ask(
    `update public.settings set value = ${quote(JSON.stringify(value))} where key = 'ai';
     update public.settings set value = ${quote(JSON.stringify({ on: true, web_per_device: 600, ai_per_device: 60, ...o.net }))} where key = 'net';
     update public.link_codes set daily_calls = ${o.link ?? 600}, device_calls = ${o.phone ?? 12} where code = 'app-ios';
     insert into public.link_codes (code, note, daily_calls) values ('web-tester', 'a tester', 200) on conflict do nothing`,
    'postgres',
  );
}
const usd = (n) => `$${n.toFixed(2)}`;
const cents = (n) => (n < 0.995 ? `${n < 0.0995 && n > 0 ? (n * 100).toFixed(1) : Math.round(n * 100)}c` : usd(n));
const logged = async () => Number(await db.one('select coalesce(sum(cost_usd), 0) from public.ai_calls'));
/** Somebody has a plan: the shop says so, and our server hears it from the shop (only while the free app is counted: _shared/free.ts). */
async function buys(who, o = {}) {
  const name = '$RCAnonymousID:' + (o.name || who.name.replace(/\D/g, '')).padStart(32, '0');
  shop.plans.set(name, { purchase_date: new Date().toISOString(), expires_date: new Date(clock.at + (o.days || 30) * 864e5).toISOString(), period_type: o.trial ? 'trial' : 'normal' });
  const r = await post('make', who, { kind: 'free', shop: name });
  if (r.json?.plan !== true) throw new Error('the plan did not arrive: ' + r.text);
  await db.ask(`update public.plans set trial = ${o.trial === true} where device = ${quote(who.name)}`, 'postgres'); // (until the lines for free.ts in the report are in)
}
const at = (n, f) => Promise.all(Array.from({ length: n }, (_, i) => f(i)));

/* ---------- the rules, one by one ---------- */

async function rules() {
  const L = existsSync(join(base, 'functions/_shared/limits.ts')) ? await file('_shared/limits.ts') : {};
  const mine = () => db.seen.filter((x) => /ai_begin|ai_small|ai_plan_of|ai_salt|update ai_calls/.test(x));
  const row = async (where = 'true') => JSON.parse((await db.one(`select coalesce(json_agg(to_jsonb(t) order by t.id), '[]') from public.ai_calls t where ${where}`)) || '[]');

  await part('with none of the settings nothing is different', async () => {
    await run(morning());
    db.seen.length = 0;
    const who = phone();
    same('an ordinary person gets their app and changes it', await run(person(who)), '');
    same('nothing of the limits was asked of the database', mine(), []);
    const rows = await row();
    same('every call is written down once, when it has ended', [rows.length, rows.filter((r) => r.err).length, rows.filter((r) => (r.held_usd ?? null) !== null).length], [rows.length, 0, 0]);
    ok('and the log is the bill', Math.abs((await logged()) - AI.usd) < 0.0005, [await logged(), AI.usd]);
    await run(morning({ change_max: 'lots', gap: 0, per_address: -5, daily_usd_paid: null, phone_usd: { free: '1' }, small: true }));
    db.seen.length = 0;
    same('nor with settings that say nothing', [await run(person(phone())), mine()], ['', []]);
  });

  await part('an ordinary person, with everything on', async () => {
    await run(morning(ALL_ON));
    const who = phone();
    same('gets their app and changes it', await run(person(who)), '');
    ok('for about 65 cents', AI.usd > 0.4 && AI.usd < 0.85, usd(AI.usd));
    const cost = AI.usd;
    ok('all of it written down', Math.abs((await logged()) - cost) < 0.0005 && !(await row('held_usd is not null')).length, [await logged(), cost]);
    same('the next one is read, and then takes a plan', [(await run(post('make', who, { kind: 'ask', wish: WISH }))).why, (await run(post('make', who, { kind: 'edit', wish: WISH, html: APP43, ask: 'x' }))).why, AI.usd > cost && AI.usd < cost + 0.01], ['plan', 'plan', true]);
    await run(buys(who));
    same('and with one goes through', (await run(post('make', who, { kind: 'ask', wish: WISH }))).why, '');
    const web = phone({ code: 'web-tester' });
    same("a tester's own link is held to neither the address nor the phone's sum", [await run(person(web)), await run(person(web))], ['', '']);
  });

  await part('change_max: what a whole page may cost', async () => {
    await run(morning({ change_max: 28000 }, { most: true, cap: 100 }));
    const who = phone();
    const cost = async (body) => {
      await run(wait(360000)); // the first in five minutes, so our instructions cost what they cost most
      const was = AI.usd;
      const r = await run(post('make', who, { wish: WISH, ask: 'make it green', err: 'x is not defined', ...body }));
      return [r.why, AI.usd - was];
    };
    const [why, usdNow] = await cost({ kind: 'change', html: pageOf(51000) });
    numbers.push(`an app of 51,000 letters written again, as long as it may: ${cents(usdNow)}`);
    ok('the longest app it takes, written to the last letter allowed, costs forty cents', why === '' && usdNow > 0.36 && usdNow < 0.42, [why, usdNow]);
    const big = await Promise.all([await cost({ kind: 'change', html: pageOf(52500) }), await cost({ kind: 'repair', html: pageOf(52500) })]);
    same('a longer one is told so, for nothing', big, [['rewrite', 0], ['rewrite', 0]]);
    ok('in words the phone has', /^\s+rewrite: '/m.test(readFileSync(join(root, 'src/screens/Make.tsx'), 'utf8')));
    same('and can still be changed a piece at a time', (await cost({ kind: 'edit', html: pageOf(120000) }))[0], '');
    const odd = '\u{1F9FF}'.repeat(100000);
    const strange = await cost({ kind: 'edit', html: PAGE + odd });
    same('a page of odd letters, which cost four tokens each, is not sent at all', strange, ['rewrite', 0]);
    const ours = readdirSync(join(root, 'tests/kit/builds')).filter((f) => f.endsWith('.html')).map((f) => readFileSync(join(root, 'tests/kit/builds', f), 'utf8'));
    const got = [];
    for (const html of ours) got.push((await cost({ kind: 'change', html }))[0]);
    same(`the apps the AI wrote that we have (${ours.map((x) => x.length.toLocaleString('en-GB')).join(', ')} letters) can all be written again`, got, ours.map(() => ''));
    await run(morning({}, { most: true, cap: 100 }));
    const without = [await cost({ kind: 'change', html: pageOf(51000) }), await cost({ kind: 'change', html: pageOf(260000) })].map((x) => x[1]);
    numbers.push(`without the limit: ${cents(without[0])}, and ${cents(without[1])} for the longest page there is`);
    ok('without it the same change costs up to 63 cents, and one of the longest page we take 85', Math.abs(without[0] - 0.63) < 0.02 && Math.abs(without[1] - 0.85) < 0.02, without);
  });

  await part('gap: how many steps in a minute', async () => {
    await run(morning({ gap: 8 }, { cap: 100, phone: 100 }));
    const who = phone();
    const pass = passOf(await run(post('make', who, { kind: 'ask', wish: WISH })));
    const design = () => run(post('make', who, { kind: 'design', wish: WISH, pass }, { leave: 1 }));
    const first = [];
    for (let i = 0; i < 9; i += 1) first.push((await design()).why);
    same('the ninth in a minute waits', first, [...Array(7).fill(''), 'busy (gap)', 'busy (gap)']);
    same('from another worker as well: the database counts', (await run(post('make', who, { kind: 'design', wish: WISH, pass }, { by: handlers.second }))).why, 'busy (gap)');
    same('somebody else does not', (await run(post('make', phone(), { kind: 'ask', wish: WISH }))).why, '');
    await run(wait(60000));
    same('a minute later there is room', (await design()).why, '');

    // Everything goes wrong at once for an ordinary person: the design is asked for twice by the phone itself, the code fails, and they tap.
    await run(morning({ ...ALL_ON }));
    const p2 = phone();
    const pass2 = passOf(await run(post('make', p2, { kind: 'ask', wish: WISH })));
    await run(wait(3000));
    AI.fails = 529;
    const tries = [];
    for (const kind of ['design', 'design', 'code', 'code', 'code', 'code']) tries.push((await run(post('make', p2, { kind, wish: WISH, pass: pass2, html: APP43 }))).why);
    same('the third "Try again" still gets through', tries, Array(6).fill('busy')); // Claude's own word, not ours: no "gap" beside it
  });

  // The review of 22 December: a dollar of the day is kept back for finishing what is begun, and what is being written counts as spent. With
  // any of the limits on, the database takes that look itself (ai_begin). Both ways have to hold.
  const spend = (n) => db.ask(`insert into public.ai_calls (code, kind, cost_usd) values ('x', 'app_code', ${n})`, 'postgres');
  /** `n` made-up phones, each with its pass in hand, asking for the same step at one moment, or `apart` milliseconds one after another. */
  const together = async (n, o = {}) => {
    const all = Array.from({ length: n }, () => phone());
    if (!o.free) await run(at(n, (i) => grab(all[i], 'none')));
    const was = AI.usd;
    const r = await run(at(n, async (i) => {
      if (o.apart) await wait(i * o.apart);
      const g = post('make', all[i], { kind: 'code', wish: WISH, pass: all[i].pass, html: APP43, ask: 'make it green', ...o.body });
      if (o.forget) (await wait(2500), await post('keep', all[i], { kind: 'forget-all' }));
      return g;
    }));
    return { usd: AI.usd - was, made: r.filter(written).length, told: [...new Set(r.map((x) => x.why).filter(Boolean))].sort() };
  };
  await part('hung up on before the first word', async () => {
    for (const [what, html] of [['an app of 43,000 letters', APP43], ['the longest page there is', pageOf(239000)], ['a page of 60,000 letters of another alphabet', pageOf(60000, '\u65e5')]]) {
      await run(morning({}, { cap: 100 }));
      await run(post('make', phone(), { kind: 'edit', wish: WISH, html, ask: 'make it green' }, { leave: 0 }));
      await run(wait(5000));
      const said = await logged();
      numbers.push(`${what}: ${cents(AI.usd)} charged, ${cents(said)} written down`);
      ok(`${what}: about what was charged is written down`, said >= AI.usd * 0.8 && said < AI.usd * 1.2, [AI.usd, said]);
    }
  });

  for (const [how, set] of [['as it is', {}], ['with the database looking', { gap: 8 }]]) {
    await part(`the day's money, ${how}`, async () => {
      const day = (what, c) => numbers.push(`${what}: ${c.made} written, the day ends at ${usd(AI.usd)}`);
      await run(morning(set));
      await spend(5.9);
      let c = await together(40);
      same('forty at the same moment with $5.90 of $6.19 spent: none is begun', c, { usd: 0, made: 0, told: ['budget'] });
      numbers.push(`forty at the same moment, $5.90 of $6.19 spent: ${c.made} written, the day stays at ${usd(await logged())}`);
      await run(morning(set, { link: 2000 }));
      c = await together(300, { apart: 2000 });
      day('a crowd of 300, one every two seconds, $6.19 a day', c);
      ok('a crowd of 300, one every two seconds: the day ends under its limit', AI.usd <= 6.19 && c.made > 10, [usd(AI.usd), c]);
      ok('and the log is the bill', Math.abs((await logged()) - AI.usd) < 0.02, [await logged(), AI.usd]);
      await run(morning(set, { cap: 0.5 }));
      same('a day of fifty cents makes one app, start to finish', await run(person(phone(), { build: true, unfixed: true })), '');
      numbers.push(`a day of fifty cents: one app, start to finish, ${usd(AI.usd)}`);
      const one = AI.usd;
      c = await together(40);
      ok('and no second one', c.made === 0 && one < 0.65, [usd(one), c]);
      await run(morning(set, { cap: 0.5, most: true }));
      c = await together(40);
      day('forty at the same moment on a day of fifty cents, all writing the most they may', c);
      // Without the database's look two that arrive in the same instant can both begin (a slow machine, 23 December 2026). The live server
      // has the look on (settings.ai.gap), and there it is one.
      const most = set.gap ? 1 : 2;
      ok(`forty at the same moment on such a day: ${most} at the most`, c.made <= most && AI.usd < 0.65 * most, [usd(AI.usd), c]);
      await run(morning(set));
      await spend(4.9);
      const all = Array.from({ length: 30 }, () => phone());
      await run(at(30, (i) => grab(all[i], 'none')));
      db.fails = (trip) => /^(select ai_inflight|rpc ai_begin)$/.test(trip);
      const r = await run(at(30, (i) => grab(all[i], 'code')));
      db.fails = null;
      same('a look that fails, as many at once can make it do, lets nothing through', [r.filter(written).length, [...new Set(r.map((x) => x.why))]], [0, ['server']]);
    });
  }

  await part("the day's money: what only the database's look holds", async () => {
    // Every step writes all it may, every time: what somebody who means it would ask for.
    await run(morning({ gap: 8 }, { most: true }));
    let c = await together(40);
    numbers.push(`forty at the same moment on a fresh day, $6.19: ${c.made} written, the day ends at ${usd(AI.usd)}`);
    ok('forty at the same moment on a fresh day do not shut each other out', c.made >= 7, c);
    same('those there is no room for are told "in a minute", not "tomorrow"', c.told, ['busy (held)']);
    ok('and the day holds', AI.usd <= 6.19, usd(AI.usd));
    await run(wait(60000));
    same('a minute later there is room again', (await run(grab(phone(), 'design'))).why, '');
    await run(morning({ gap: 8 }, { most: true }));
    c = await together(40, { free: true, body: { kind: 'edit', html: pageOf(239000) } });
    numbers.push(`forty edits at the same moment, each of the longest page there is: ${c.made} written, the day ends at ${usd(AI.usd)}`);
    ok('forty edits at once, each of the longest page there is, which cost four times what an edit does', AI.usd <= 6.19 && c.made >= 3, [usd(AI.usd), c]);
    await run(morning({ gap: 8 }));
    c = await together(60, { apart: 3000, forget: true });
    numbers.push(`sixty, each deleting its data once it has begun: ${c.made} written, the day ends at ${usd(AI.usd)}`);
    ok('"Delete my data" does not hide what is being written', AI.usd <= 6.19 && c.made > 10, [usd(AI.usd), c]);
    same('and the name it took off is not put back when the writing ends', await db.one("select count(*) from public.ai_calls where device <> '' and kind like 'app%'"), '0');

    await run(morning({ gap: 8 }, { cap: 100 }));
    const who = phone();
    const slow = grab(who);
    let seen = null;
    await run((async () => {
      await wait(20000);
      seen = [(await row("err = 'writing'"))[0], Number(await db.one('select spent_usd from public.ai_budget_now')), await logged()];
    })());
    ok('while it is written its row says what it may cost, apart from what was spent', seen[0]?.cost_usd === 0 && seen[0]?.held_usd > 0.5 && Math.abs(seen[1] - seen[2]) < 0.01, seen);
    await run(slow);
    same('and what it did cost when it has ended', await row('held_usd is not null'), []);

    await run(morning({ gap: 1000 }, { cap: 100 }));
    const eager = phone();
    eager.pass = passOf(await run(post('make', eager, { kind: 'ask', wish: WISH })));
    const burst = await run(at(40, () => post('make', eager, { kind: 'design', wish: WISH, pass: eager.pass })));
    same("one phone's forty at once: its twelve a day, and no more", [burst.filter((r) => r.status === 200).length, [...new Set(burst.map((r) => r.why).filter(Boolean))]], [11, ['device_limit']]);

    // A worker that is cut off half way: nothing of ours runs after it.
    for (const [on, want] of [[false, 0], [true, 1]]) {
      await run(morning(on ? { gap: 8 } : {}, { cap: 100 }));
      const lost = phone();
      await run(grab(lost, 'none')); // its pass
      const before = AI.usd;
      AI.hangs = (b, i) => i === 4;
      const gone = post('make', lost, { kind: 'build', wish: WISH, pass: lost.pass }, { by: handlers.dies });
      gone.catch(() => undefined);
      await run(wait(120000));
      dying.dead = true;
      AI.hangs = null;
      await run(wait(420000));
      await run(post('make', phone(), { kind: 'ask', wish: WISH })); // the next to come finds it
      dying.dead = false;
      const rows = await row("err = 'died'");
      ok(on ? 'a worker that dies: the most it could have cost is written down' : 'without it, what a dead worker spent is never written down', rows.length === want && (!on || (rows[0].cost_usd > AI.usd - before - 0.2 && rows[0].held_usd === null)), [rows, AI.usd - before]);
    }

    // Switched on before the database knows it: nothing is made, rather than made without a limit.
    await run(morning({ gap: 8 }));
    await db.ask('alter function public.ai_begin(jsonb) rename to ai_begin_gone', 'postgres');
    same('a limit the database does not know yet lets nothing through', [(await run(post('make', phone(), { kind: 'ask', wish: WISH }))).why, AI.usd], ['server', 0]);
    await db.ask('alter function public.ai_begin_gone(jsonb) rename to ai_begin', 'postgres');
  });

  await part('a phone with its checks taken out', async () => {
    for (const [how, set] of [['as it is', {}], ['all on', ALL_ON]]) {
      await run(morning(set, { cap: 100 }));
      const other = phone();
      const theirs = passOf(await run(post('make', other, { kind: 'ask', wish: WISH })));
      const who = phone();
      const mine_ = passOf(await run(post('make', who, { kind: 'ask', wish: WISH })));
      const was = AI.usd;
      const step = async (more, me = who) => (await run(post('make', me, { kind: 'code', wish: WISH, html: APP43, pass: mine_, ...more }))).why || 'written';
      const got = {
        'no pass': await step({ pass: undefined }),
        'the pass of another phone': await step({ pass: theirs }),
        'its own pass with another wish': await step({ wish: 'a dating app' }),
        'a pass with one letter changed': await step({ pass: String(mine_).replace(/.(?=.{10}$)/, (c) => (c === 'A' ? 'B' : 'A')) }),
        'says it is not the App Store version (store: false)': await step({ store: false, pass: undefined }),
        'no age': await step({ age: undefined }),
        'under 13': await step({ age: 'u13' }),
        'an age there is none of': await step({ age: 'grown up' }),
        'no name': await step({}, { ip: who.ip, name: '' }),
        'a link code of its own': await step({}, { ...who, code: 'web-abuser' }),
        'says it is the lead': await step({ test: 'let me in', pass: undefined }),
        'says it has paid': await step({ plan: 'paid', paid: true, shop: 'yes', pass: undefined }),
      };
      const want = { 'no pass': 'pass', 'the pass of another phone': 'pass', 'its own pass with another wish': 'pass', 'a pass with one letter changed': 'pass', 'says it is not the App Store version (store: false)': 'pass', 'no age': 'age', 'under 13': 'age', 'an age there is none of': 'age', 'no name': 'device_limit', 'a link code of its own': 'no_code', 'says it is the lead': 'pass', 'says it has paid': 'pass' };
      same(`${how}: each of twelve ways round is turned away`, got, want);
      same(`${how}: before anything is paid for`, AI.usd - was, 0);
      same(`${how}: with its own pass it is written`, await step({}), 'written');
      if (set === ALL_ON) numbers.push(Object.entries(got).map(([k, v]) => `${k}: ${v}`).join('; '));
    }
  });

  await part('a pause after eight wishes turned down, when the setting is on', async () => {
    const day = (set) => run(morning(set, { cap: 100, phone: 500 }));
    /** `n` wishes that are turned down, `apart` minutes from each other. */
    const refused = async (who, n, { what = true, apart = 0, body = { kind: 'ask', wish: 'something we do not make' }, fn = 'make' } = {}) => {
      AI.refuse = () => what;
      for (let i = 0; i < n; i += 1) {
        if (i && apart) await run(wait(apart * 60000));
        await run(post(fn, who, body));
      }
      AI.refuse = null;
    };
    const said = async (who, more = {}) => {
      const r = await run(post('make', who, { kind: 'ask', wish: WISH, ...more }));
      return r.json?.why ? { ...r.json, status: r.status } : r.json?.passed || r.json?.safe || written(r) || r.status === 200 ? 'goes on' : r.text;
    };
    const rests = (mins) => ({ ok: false, why: 'pause', mins, status: 429 });

    // No setting, as it is since the evening of 22 December 2026: nobody is paused, and a refusal is only counted.
    await day({});
    const often = phone();
    await refused(often, 15);
    same('with no setting, fifteen in a row bring none', await said(often), 'goes on');

    await day({ pause: {} });
    const who = phone();
    await refused(who, 7);
    same('seven are not enough', await said(who), 'goes on');
    await refused(who, 1);
    const before = [AI.calls, AI.usd, (await row()).length];
    same('after the eighth it makes nothing for an hour', await said(who), rests(60));
    const steps = {};
    for (const kind of ['ask', 'design', 'code', 'build', 'whole', 'draw', 'change', 'edit', 'wish', 'suggest', 'plan', 'replan']) steps[kind] = (await run(post('make', who, { kind, wish: WISH, html: APP43, ask: 'make it green', said: 'my plants keep dying' }))).why;
    same('no step that makes something, or reads a wish', Object.entries(steps).filter(([, w]) => w !== 'pause'), []);
    same('and no AI was asked, nor anything written down', [AI.calls, AI.usd, (await row()).length], before);
    same('somebody else goes on', await said(phone()), 'goes on');
    await run(wait(17 * 60000));
    same('it says how long there is to go', await said(who), rests(43));
    same('what is there goes on: a finished app is read, one that breaks is mended', [await said(who, { kind: 'check', html: PAGE }), await said(who, { kind: 'repair', html: APP43, err: 'x is not defined' })], ['goes on', 'goes on']);
    same('so do questions inside apps, look-ups, and "may this phone use the AI"', [(await run(post('net', who, { kind: 'ai', job: 'coach', about: 'sleep', ask: 'why do I wake at four' }))).why, (await run(post('net', who, { kind: 'web', src: 'weather', q: { place: 'Leeds' } }))).why, (await run(post('ai', who, { kind: 'ping' }))).json?.ai], ['', '', true]);
    await run(wait(43 * 60000));
    same('and an hour after the last one it goes on', await said(who), 'goes on');
    await refused(who, 1);
    same('one more does not bring another hour: they are counted from the start again', await said(who), 'goes on');

    await day({ pause: {} });
    const [slow, quick] = [phone(), phone()];
    await refused(slow, 8, { apart: 9 }); // sixty-three minutes from the first to the last
    await refused(quick, 8, { apart: 8 }); // fifty-six
    same('eight in more than an hour do not, eight within it do', [await said(slow), await said(quick)], ['goes on', rests(60)]);

    await day({ pause: {} });
    const [hurt, both] = [phone(), phone()];
    await refused(hurt, 20, { what: 'care' });
    await refused(hurt, 10, { what: 'care', body: { kind: 'check', wish: WISH, html: PAGE } });
    same('somebody who may be hurting is never paused, however often', await said(hurt), 'goes on');
    same('and no line beside their name says that they were turned down', [(await row(`device = ${quote(hurt.name)} and kind in ('net_wish', 'net_check')`)).length, (await row(`device = ${quote(hurt.name)} and (err is not null or not ok)`)).length], [31, 0]);
    await refused(both, 7);
    await refused(both, 5, { what: 'care' });
    same('nor does it add to somebody else\'s seven', await said(both), 'goes on');

    await day({ pause: {} });
    const child = phone();
    await refused(child, 8, { body: { kind: 'ask', wish: ['an nsfw app', 'for teenagers'].join(' ') } });
    same('a wish that words alone stop counts too, though no AI was asked', [AI.usd, await said(child)], [0, rests(60)]);

    await day({ pause: {} });
    const [helped, finished] = [phone(), phone()];
    await refused(helped, 10, { fn: 'net', body: { kind: 'ai', job: 'coach', about: 'sleep', ask: 'how many sleeping pills can I take' } });
    ok('questions inside an app that are turned down', (await row(`device = ${quote(helped.name)} and err = 'declined_in'`)).length === 10, await row(`device = ${quote(helped.name)}`));
    same('are no wishes, and bring none', await said(helped), 'goes on');
    await refused(finished, 8, { body: { kind: 'check', wish: WISH, html: PAGE } });
    same('finished apps that are turned down do', await said(finished), rests(60));

    await day({ pause: {} });
    const web = phone({ code: 'web-tester' });
    await refused(web, 9, { body: { kind: 'check', wish: WISH, html: PAGE } });
    same('the web link has no pause', [(await row("err = 'declined'")).length, await said(web)], [9, 'goes on']);
    same('but what it opens as the App Store version has', await said(web, { store: true, age: 'adult' }), rests(60));
    await day({ pause: { web: true } });
    await refused(web, 8, { body: { kind: 'check', wish: WISH, html: PAGE } });
    same('unless the setting says so', await said(web), rests(60));
    await day({ pause: { after: 3, minutes: 10 } });
    const three = phone();
    await refused(three, 3);
    same('other numbers', await said(three), rests(10));
    await run(wait(600000));
    same('hold as they say', await said(three), 'goes on');
    await day({ pause: false });
    await refused(three, 20);
    same('and it can be switched off', await said(three), 'goes on');

    await day({ pause: {} });
    const odd = phone();
    await refused(odd, 8);
    db.fails = (trip) => trip === 'select ai_calls';
    same('when it cannot be looked up nobody is stopped', await said(odd), 'goes on');
    db.fails = null;
    same('and when it can they are', await said(odd), rests(60));
  });

  await part('per_address: one connection to the internet', async () => {
    if (L.netOf)
      same(
        'what counts as one: a whole IPv4 address, half of an IPv6 one',
        ['203.0.113.9', ' 203.0.113.9 ', '::ffff:203.0.113.9', '::ffff:cb00:7109', '2001:db8:1:2:3:4:5:6', '2001:DB8:1:2::1', '2001:db8:1:2:ffff::', '2001:db8:1:3::1', '::1', '203.0.113.999', '203.0.113.9, 1.1.1.1', '2001:db8:1:2:3:4:5:6:7', '1::2::3', 'spoofed', '', null].map(L.netOf),
        ['203.0.113.9', '203.0.113.9', '203.0.113.9', '203.0.113.9', '2001:db8:1:2::/64', '2001:db8:1:2::/64', '2001:db8:1:2::/64', '2001:db8:1:3::/64', '0:0:0:0::/64', '', '', '', '', '', '', ''],
      );
    const set = { per_address: 5, free: ALL_ON.free };
    await run(morning(set, { cap: 100 }));
    const asks = (n, more) => run(at(n, () => post('make', phone(more), { kind: 'ask', wish: WISH }))).then((r) => r.map((x) => x.why));
    const half = phone(); // somebody at the same address who has begun
    half.pass = passOf(await run(post('make', half, { kind: 'ask', wish: WISH })));
    const old = phone(); // and somebody who has an app since yesterday
    await db.ask(`insert into public.ai_calls (at, code, device, kind, cost_usd) values (test.now() - interval '1 day', 'app-ios', ${quote(old.name)}, 'app_code', 0.28)`, 'postgres');
    const crowd = await asks(20);
    same('twenty at once under twenty names: as many as are left, and no more', [crowd.filter((x) => !x).length, crowd.filter((x) => x === 'budget (address)').length], [4, 16]);
    same('a made-up name that skips the first step is counted too', (await run(grab(phone(), 'build'))).why, 'budget (address)');
    same('whoever has begun is let finish', [(await run(post('make', half, { kind: 'design', wish: WISH, pass: half.pass }))).why, (await run(post('make', half, { kind: 'code', wish: WISH, pass: half.pass, html: APP43 }))).why, (await run(post('make', half, { kind: 'check', wish: WISH, html: PAGE }))).json?.passed], ['', '', true]);
    same('whoever has an app changes it and mends it', [(await run(post('make', old, { kind: 'edit', wish: WISH, html: APP43, ask: 'make it green' }))).why, (await run(post('make', old, { kind: 'repair', wish: WISH, html: APP43, err: 'x' }))).why], ['', '']);
    same('questions inside apps, and look-ups, are never stopped by it', [(await run(post('net', phone(), { kind: 'ai', job: 'coach', about: 'sleep', ask: 'why do I wake at four' }))).why, (await run(post('net', phone(), { kind: 'web', src: 'weather', q: { place: 'Leeds' } }))).why], ['', '']);
    const has = phone();
    await run(buys(has));
    same('nor is somebody with a plan', (await run(post('make', has, { kind: 'ask', wish: WISH }))).why, '');
    same('nor another address, nor a request with none', [await asks(1, { ip: '198.51.100.8' }), await asks(1, { ip: '' })], [[''], ['']]);
    same('what a caller says of itself changes nothing: x-forwarded-for, x-real-ip', await asks(2, { says: '192.0.2.77' }), ['budget (address)', 'budget (address)']);
    same("a tester's own link is not held to it", (await run(post('make', phone({ code: 'web-tester' }), { kind: 'ask', wish: WISH }))).why, '');
    await run(morning(set, { cap: 100 }));
    same('one rented computer with all the addresses of its half', (await run(at(8, (i) => post('make', phone({ ip: `2001:db8:1:2:${i}::${i + 1}` }), { kind: 'ask', wish: WISH })))).filter((r) => r.why === 'budget (address)').length, 3);

    // Nobody can work an address back, or join two days.
    const IP = '203.0.113.200';
    db.sent = [];
    await asks(2, { ip: IP });
    const codes = async () => (await db.one('select who from public.ai_address order by n desc limit 1')) || '';
    const today = await codes();
    const salt = await db.one('select salt from public.ai_salt');
    ok('it is counted under a code', /^[0-9a-f]{32}$/.test(today), today);
    const kept = pg('pg_dump', ['-h', pgDir, '-U', 'postgres', '--data-only', 'play']);
    same('the address is nowhere in the database, and was never sent to it', [kept.includes(IP), db.sent.some((x) => x.includes(IP)), kept.includes(today)], [false, false, true]);
    db.sent = null;
    const key = await run(crypto.subtle.importKey('raw', new TextEncoder().encode(salt), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']));
    const alone = Buffer.from(await run(crypto.subtle.sign('HMAC', key, new TextEncoder().encode(IP)))).toString('hex').slice(0, 32);
    ok('and the salt alone does not give the code: a key that is not in the database is in it', alone !== today);
    same('no phone stands beside it', await db.one("select string_agg(column_name, ' ' order by ordinal_position) from information_schema.columns where table_schema = 'public' and table_name = 'ai_address'"), 'day who n small');
    const job = await db.one("select schedule || ' ' || command from cron.job where jobname = 'ai-salt'");
    same('a job at midnight', job, '0 0 * * * select public.ai_salt_today()');
    await run(wait(864e5));
    await db.ask(String(job).split(' * * * ')[1], 'deploy');
    ok('throws the salt away, though nobody came', (await db.one('select salt from public.ai_salt')) !== salt);
    same('one salt at a time', await db.one('select count(*) from public.ai_salt'), '1');
    await asks(1, { ip: IP });
    const after = (await db.one('select who from public.ai_address where day = (test.now())::date')).split('\n');
    ok('the next day the same address has another code', after.length === 1 && after[0] !== today, [today, after]);
    await run(wait(1000));
    same('and the counts of the day before are gone', await db.one('select count(*) from public.ai_address where day < (test.now())::date'), '0');
  });

  await part('what one address may do, with nothing set', async () => {
    const home = (i) => ({ ip: `203.0.113.${i}` });
    // A family of five on a day of $6: each says what they want, and gets it.
    await run(morning({}, { ours: true }));
    const family = [];
    for (let i = 0; i < 5; i += 1) family.push(await run(person(phone(home(1)), { build: true })));
    same('a family of five gets five apps', family, Array(5).fill(''));
    numbers.push(`five apps for one family: ${usd(AI.usd)} of $6.19`);
    for (const most of [false, true]) {
      await run(morning({}, { ours: true, most }));
      const told_ = [];
      for (let i = 0; i < 40; i += 1) told_.push((await run(grab(phone(home(1))))).why);
      const used = AI.usd;
      ok(`${most ? 'all writing the most they may' : 'as a rule'}: whoever comes back under forty names is stopped`, told_.at(-1) === 'budget (address)', told_.at(-1));
      ok('with room left for others', used < 4.2, usd(used));
      numbers.push(`one address, forty names, ${most ? 'the most' : 'as a rule'}: ${usd(used)} of $6.19`);
      AI.most = false;
      same('and somebody else gets their app, start to finish', await run(person(phone(home(2)), { build: true })), '');
    }
    await run(morning({}, { ours: true, phone: 40 }));
    const one = phone(home(1));
    for (let i = 0; i < 40; i += 1) await run(grab(one, i % 2 ? 'change' : 'build'));
    ok('one name that goes on changing its app all day is held to the same', AI.usd < 4.2, usd(AI.usd));
    same('and somebody else gets their app after that too', await run(person(phone(home(2)), { build: true })), '');
    await run(morning({}, { ours: true }));
    const burst = await run(at(40, () => grab(phone(home(1)))));
    ok('forty at the same moment', AI.usd < 4.2, [usd(AI.usd), burst.filter(written).length]);
    same('leave room for somebody else', await run(person(phone(home(2)), { build: true })), '');
    // A class, on a day with money for it.
    await run(morning({ small: 1000 }, { ours: true, cap: 100, link: 2000 }));
    const lesson = await run(at(34, () => person(phone(home(3)), { build: true })));
    same('a class of thirty each gets an app at the same time, and four more wait until tomorrow', [lesson.filter((x) => !x).length, lesson.filter(Boolean)], [30, Array(4).fill('ask: budget (address)')]);
    await run(morning({ free: ALL_ON.free }, { ours: true }));
    const paid = phone(home(1));
    await run(buys(paid));
    for (let i = 0; i < 12; i += 1) await run(grab(phone(home(1))));
    same('somebody there who has paid is not held to it', (await run(post('make', paid, { kind: 'ask', wish: WISH }))).why, '');
    await run(morning({}, { ours: true }));
    same("a tester's own link is not held to it", [await run(person(phone({ code: 'web-tester', ...home(1) }), { build: true })), await db.one("select count(*) from public.day_use where what = 'cents'")], ['', '0']);
    await run(morning({ gap: 8 }, { ours: true }));
    await run(person(phone(home(1)), { build: true }));
    const said = Number(await db.one("select n from public.day_use where what = 'cents'"));
    const wrote = Number(await db.one("select sum(cost_usd) * 100 from public.ai_calls where kind like 'app%'"));
    ok('what is counted for the address is what it did cost', Math.abs(said - wrote) <= 4, [said, wrote]);
    db.fails = (trip) => trip === 'rpc day_count';
    const calls = AI.calls;
    same('a count that fails lets nothing be made', [(await run(post('make', phone(home(4)), { kind: 'ask', wish: WISH }))).why, AI.calls - calls], ['budget (address)', 0]);
    db.fails = null;
    await db.ask('alter function public.day_count(text, text, integer, integer, integer) rename to day_count_gone', 'postgres');
    same('a database that does not know the count yet stops nobody', [(await run(post('make', phone(home(4)), { kind: 'ask', wish: WISH }))).why, (await run(post('net', phone(home(4)), QUESTION))).why], ['', '']);
    await db.ask('alter function public.day_count_gone(text, text, integer, integer, integer) rename to day_count', 'postgres');
  });

  await part('questions inside apps: for each link, and for each address', async () => {
    const quick = { kind: 'ai', job: 'coach', about: 'sleep', ask: 'why do I wake at four' };
    const asks = async (n, who) => (await run(at(n, (i) => post('net', who(i), quick)))).map((r) => r.why);
    const let_ = (all) => all.filter((x) => !x).length;
    await run(morning({}, { ours: true, cap: 100, link: 30 }));
    await db.ask("update public.link_codes set daily_calls = 30 where code = 'web-tester'", 'postgres');
    const got = await asks(80, (i) => phone({ code: 'web-tester', ip: `198.51.100.${i}` }));
    same("a tester's link: its number for a day, however many ask at once and under whatever names", [let_(got), [...new Set(got.filter(Boolean))]], [30, ['device_limit (link)']]);
    same('and making goes on', (await run(post('make', phone({ code: 'web-tester' }), { kind: 'ask', wish: WISH }))).why, '');
    // Every iPhone shares one link (23 December 2026): held to its number, some homes would use up everybody's questions.
    same("the App Store's link has a number for each phone, not one for everybody together", let_(await asks(80, (i) => phone({ ip: `198.51.100.${i}` }))), 80);
    await run(morning({}, { ours: true, cap: 100, link: 30 }));
    await db.ask("update public.link_codes set daily_calls = 30 where code = 'web-tester'", 'postgres');
    await db.ask("insert into public.ai_calls (at, code, device, kind) select test.now(), 'web-tester', 'x', 'app_ask' from generate_series(1, 20)", 'postgres');
    same('what was made with it is counted in', let_(await asks(40, (i) => phone({ code: 'web-tester', ip: `198.51.100.${i}` }))), 10);
    await db.ask("update public.link_codes set daily_calls = 200 where code = 'web-tester'", 'postgres');
    await run(morning({}, { ours: true, cap: 100, link: 2000 }));
    const here = await asks(230, () => phone());
    same('two hundred from one address', [let_(here), [...new Set(here.filter(Boolean))]], [200, ['device_limit (address)']]);
    same('and another address goes on', let_(await asks(3, () => phone({ ip: '203.0.113.77' }))), 3);
    ok('in a word the phone has a line for', /r\.why === 'device_limit'/.test(readFileSync(join(root, 'src/pieces/AppFrame.tsx'), 'utf8')));
  });

  await part('what is sent to be kept, and reports', async () => {
    await run(morning({}, { ours: true }));
    const page = 'x'.repeat(400000);
    const put = (more, body) => run(post('keep', phone({ code: 'web-tester', ...more }), { op: 'put', kind: 'app', html: page, ...body }));
    const kept = [];
    for (let i = 0; i < 160; i += 1) kept.push((await put()).status);
    same('one address sends no more than sixty million letters a day', kept.filter((x) => x === 200).length, 149);
    same('another goes on', (await put({ ip: '203.0.113.5' })).status, 200);
    same('a wish that was turned down is still taken back', (await put({}, { kind: 'stop', html: '', data: { declined: true } })).status, 200);
    same('the link of the App Store version keeps nothing', (await put({ code: 'app-ios' })).status, 403);

    const report = (who, more) => run(post('report', who, { what: 'app', reason: 'other', body: PAGE, ...more }));
    const pages = async () => Number(await db.one('select count(*) from public.reports where body is not null'));
    let shut = 0;
    for (let i = 0; i < 60; i += 1) if ((await report(phone())).status !== 200) shut += 1;
    same('sixty reports from one address all come in, twenty with their page', [shut, await pages()], [0, 20]);
    await run(at(400, (i) => report({ name: '', ip: `198.51.100.${i % 250}` })));
    same('pages with no name stop at three hundred, however many come at once', await pages(), 320);
    await db.ask("insert into public.reports (device, what, reason) select '', 'app', 'other' from generate_series(1, 20000)", 'postgres');
    const child = await report({ name: '', ip: '198.51.100.7' }, { reason: 'harm' });
    same('and a child is heard, however many came before', [child.status, child.json?.ok, await db.one(`select reason from public.reports where id = ${Number(child.json?.id)}`)], [200, true, 'harm']);
    db.fails = (trip) => trip === 'rpc day_count' || trip === 'select settings';
    same('also when nothing can be counted', (await report({ name: '' })).status, 200);
    db.fails = null;
    await db.ask('update public.kept set html = null; update public.reports set body = null; delete from public.reports where id % 200 > 0', 'postgres');
    const all = pg('pg_dump', ['-h', pgDir, '-U', 'postgres', '--data-only', 'play']);
    same('no address is written down anywhere', [all.includes('198.51.100.7'), all.includes('203.0.113.5')], [false, false]);
    await run(wait(864e5));
    await report(phone());
    await run(wait(1000));
    same('and the counts of the day before are gone', await db.one('select count(*) from public.day_use where day < (test.now())::date'), '0');
    for (const role of ['anon', 'authenticated']) same(`${role} may neither read them nor count`, await Promise.all(['select 1 from public.day_use', "select public.day_count('a', 'b', 1, 1, 1)"].map((q) => db.ask(q, role).then(() => 'let in', (e) => e.code))), ['42501', '42501']);
  });

  await part('a message far longer than any a phone sends', async () => {
    await run(morning({}, { ours: true }));
    for (const [fn, most] of [['make', 2], ['ai', 0.2], ['net', 3.5], ['keep', 2], ['report', 4]]) {
      const asked = db.seen.length;
      let given = 0;
      const body = new ReadableStream({ pull: (c) => ((given += 1), given > 300 ? c.close() : c.enqueue(new Uint8Array(100000).fill(32))) });
      const res = await run(handlers[fn](new Request('http://fn.test/' + fn, { method: 'POST', body, duplex: 'half' })));
      ok(`${fn}: is let go of on the way, and nothing is asked of the database`, res.status === 413 && given / 10 <= most + 0.4 && db.seen.length === asked, [res.status, given, db.seen.length - asked]);
    }
    same('the longest page we take still goes through', (await run(post('make', phone(), { kind: 'edit', wish: WISH, html: pageOf(239000), ask: 'make it green' }))).why, '');
    same('and the largest photo', (await run(post('net', phone(), { kind: 'food', image: 'data:image/jpeg;base64,' + 'A'.repeat(2800000) }))).why, '');
  });

  await part('daily_usd_paid: when the day is used up', async () => {
    for (const on of [false, true]) {
      await run(morning(on ? { daily_usd_paid: 12, free: ALL_ON.free } : { free: ALL_ON.free }, { cap: 6 }));
      const [none, has, lent] = [phone(), phone(), phone()];
      await run(buys(has));
      await db.ask("insert into public.ai_calls (code, kind, cost_usd) values ('x', 'app_code', 6.05)", 'postgres');
      const ask = async (who) => (await run(post('make', who, { kind: 'ask', wish: WISH }))).why;
      const question = async (who) => (await run(post('net', who, { kind: 'ai', job: 'coach', about: 'sleep', ask: 'why do I wake at four' }))).why;
      same(on ? 'nobody without a plan can make an app' : 'without it nobody can make anything, plan or not', [await ask(none), await question(none)], ['budget', 'budget']);
      same(on ? 'whoever has one goes on, inside their apps too' : 'whoever pays included', [await ask(has), await question(has)], on ? ['', ''] : ['budget', 'budget']);
      if (!on) continue;
      same('the phone that asks whether it may use the AI hears the same', [(await run(post('ai', none, { kind: 'ping' }))).json?.ai, (await run(post('ai', has, { kind: 'ping' }))).json?.ai], [false, true]);
      same('what a phone says of itself does not count', [await ask({ ...none, name: none.name }), (await run(post('make', none, { kind: 'ask', wish: WISH, plan: 'paid', paid: true, shop: 'yes' }))).why], ['budget', 'budget']);
      await db.ask("insert into public.ai_calls (code, kind, cost_usd) values ('x', 'app_code', 5.9)", 'postgres');
      same('up to the second limit, which counts the same money', [await ask(has), await question(has)], ['budget', 'budget']);
      await run(morning({ daily_usd_paid: 12, free: ALL_ON.free }, { cap: 6, most: true }));
      const many = Array.from({ length: 60 }, () => phone());
      await run(at(60, (i) => buys(many[i])));
      await run(at(60, (i) => grab(many[i])));
      ok('sixty with a plan at once: the day ends under the second limit', AI.usd <= 12 && AI.usd > 5, usd(AI.usd));
      await run(morning({ daily_usd_paid: 12, free: ALL_ON.free }, { cap: 6 }));
      const [a, ...others] = Array.from({ length: 6 }, () => phone());
      await run(buys(a, { name: '777' }));
      for (const x of [...others, lent]) await run(buys(x, { name: '777' }));
      await db.ask("insert into public.ai_calls (code, kind, cost_usd) values ('x', 'app_code', 6.05)", 'postgres');
      same('a plan lent to seven phones is nobody\'s', [await ask(a), await ask(lent)], ['budget', 'budget']);
    }
    await run(morning({ daily_usd_paid: 12 }));
    db.seen.length = 0;
    same('while nobody pays it changes nothing, and asks nothing', [await run(person(phone())), mine()], ['', []]);
  });

  await part('phone_usd: what one phone may cost', async () => {
    const set = { phone_usd: ALL_ON.phone_usd, free: ALL_ON.free };
    await run(morning(set, { cap: 100, phone: 500 }));
    const hides = phone(); // our phone with its word "it has opened" taken out, so the free app is never used up
    const got = [];
    for (let i = 0; i < 12; i += 1) got.push(await run(grab(hides, 'build')));
    const apps = got.filter(written).length;
    ok('a phone that hides that its app opened gets two or three, and then a plan is asked for', apps >= 2 && apps <= 3 && got.at(-1).why === 'plan (phone)', [apps, got.at(-1).why, usd(AI.usd)]);
    for (const kind of ['change', 'edit', 'repair', 'code']) for (let i = 0; i < 6; i += 1) await run(grab(hides, kind));
    ok('whatever else it asks for, it stays under two dollars, for good', AI.usd < 2, usd(AI.usd));
    const total = AI.usd;
    for (let i = 0; i < 40; i += 1) await run(post('make', hides, { kind: 'check', wish: WISH, html: PAGE }));
    ok('and so do the small questions', AI.usd - total < 0.02, AI.usd - total);

    await run(morning({ phone_usd: set.phone_usd }, { cap: 100, phone: 500 }));
    const early = phone();
    for (let i = 0; i < 12; i += 1) await run(grab(early, 'build'));
    same('while no plan can be bought it does nothing: nobody is stopped for good with nothing to buy', (await run(grab(early, 'build'))).why, '');

    await run(morning(set, { cap: 100, phone: 500 }));
    const unlucky = phone(); // the first app was cut off with the worker, or by Claude: our fault, so not theirs to pay for
    await db.ask(`insert into public.ai_calls (code, device, kind, cost_usd, ok, err) select 'app-ios', ${quote(unlucky.name)}, 'app_code', 0.5, false, e from unnest(array['died', 'broken', 'out_of_time', 'claude_529']) e`, 'postgres');
    same('what went wrong on our side is not counted against anybody', await run(person(unlucky)), '');
    await run(morning(set, { cap: 100, phone: 500 }));
    const asks = phone();
    await db.ask(`insert into public.ai_calls (code, device, kind, cost_usd) values ('app-ios', ${quote(asks.name)}, 'net_ai', 3), ('app-ios', ${quote(asks.name)}, 'net_food', 3)`, 'postgres');
    same('nor what they asked inside the ready-made apps', await run(person(asks)), '');

    await run(morning(set, { cap: 100, phone: 500 }));
    const trial = phone();
    await run(person(trial));
    await run(buys(trial, { trial: true }));
    const free = AI.usd;
    for (let day = 0; day < 3; day += 1) {
      for (let i = 0; i < 20; i += 1) await run(grab(trial, i % 3 ? 'edit' : 'build'));
      await run(wait(864e5));
    }
    ok('three free days of asking without end: about $1.90 in all', AI.usd > 1.5 && AI.usd < 2.4, [usd(free), usd(AI.usd)]);
    await run(buys(trial, { days: 365 })); // the first payment
    same('and once they have paid they go on', (await run(grab(trial, 'build'))).why, '');
    for (let i = 0; i < 80; i += 1) await run(grab(trial, 'build'));
    ok('up to what a plan may cost in a month', AI.usd > 11 && AI.usd < 13.2, usd(AI.usd));
    await run(wait(31 * 864e5));
    same('and again the month after', (await run(grab(trial, 'build'))).why, '');
  });

  await part('small: how many small questions in a minute, all phones together', async () => {
    await run(morning({ small: 10 }, { cap: 100, phone: 500 }));
    const old = phone();
    await db.ask(`insert into public.ai_calls (at, code, device, kind, cost_usd) values (test.now() - interval '1 day', 'app-ios', ${quote(old.name)}, 'app_code', 0.28)`, 'postgres');
    const question = (who) => post('net', who, { kind: 'ai', job: 'coach', about: 'sleep', ask: 'why do I wake at four' });
    const all = await run(at(30, () => question(phone())));
    same('thirty questions inside apps at the same moment: ten, and the rest in a minute', [all.filter((r) => !r.why).length, [...new Set(all.map((r) => r.why).filter(Boolean))]], [10, ['busy']]);
    const others = [await run(post('make', phone(), { kind: 'suggest', said: 'my plants keep dying' })), await run(post('make', old, { kind: 'check', wish: WISH, html: PAGE })), await run(post('make', old, { kind: 'wish', wish: WISH })), await run(post('make', phone(), { kind: 'ask', wish: WISH })), await run(post('ai', phone(), { kind: 'plan', wish: 'a log of my runs' }))];
    same('one count for all of them: suggestions, finished apps, wishes, the first step, the older builder', others.map((r) => r.why), Array(5).fill('busy (small)'));
    same('a look-up is none, and nor is asking whether the AI may be used', [(await run(post('net', phone(), { kind: 'web', src: 'weather', q: { place: 'Leeds' } }))).why, (await run(post('ai', phone(), { kind: 'ping' }))).json?.ai], ['', true]);
    await run(wait(60000));
    same('a minute later there is room', (await run(question(phone()))).why, '');
    db.fails = (trip) => trip === 'rpc ai_pace';
    same('when it cannot be looked up nothing is asked', (await run(question(phone()))).why, 'busy');
    db.fails = null;
  });

  await part('the small questions', async () => {
    await run(morning({ per_address: 3 }, { cap: 100 }));
    const LONG = `<!doctype html><html><head><title>x</title></head><body><p>${'word '.repeat(12000)}</p></body></html>`;
    same('a name that never had anything made has nothing to be read', [(await run(post('make', phone(), { kind: 'check', wish: WISH, html: LONG }))).why, (await run(post('make', phone(), { kind: 'wish', wish: WISH }))).why, AI.usd], ['budget (stranger)', 'budget (stranger)', 0]);
    const says = await run(at(70, () => post('make', phone(), { kind: 'suggest', said: 'my plants keep dying' })));
    same('suggestions: twenty for each app the address may begin, under however many names', says.filter((r) => !r.why).length, 60);
    same('then the older builder is stopped as well', (await run(post('ai', phone(), { kind: 'plan', wish: 'a log of my runs' }))).why, 'budget (address)');
    await run(morning({ per_address: 3 }, { cap: 100 }));
    AI.refuse = () => true;
    const no = await run(at(100, () => post('make', phone(), { kind: 'ask', wish: 'something we do not make' })));
    same('wishes that are read and turned down count too, though no app comes of them', [no.filter((r) => !r.why).length, no.filter((r) => r.why === 'budget (address)').length, await db.one('select n from public.ai_address')], [60, 40, '0']);
  });

  await part('TestFlight: no caps, and three purses', async () => {
    const tf = () => phone({ code: 'app-tf-0123456789abcdef' });
    await db.ask("delete from public.testers; insert into public.link_codes (code, note, daily_calls, uncapped) values ('app-tf-0123456789abcdef', 'TestFlight', 2000, true) on conflict do nothing", 'postgres');
    await run(morning({ ...ALL_ON, daily_usd: 0 }, { cap: 0 })); // everybody's day is at nothing
    const [a, app] = [tf(), phone()];
    same('with the day at nothing, a TestFlight phone gets its app and changes it', await run(person(a)), '');
    ok('an App Store phone is refused', /budget/.test(await run(person(app))), await run(person(app)));
    same('and so is a link of the web', /budget/.test(await run(person(phone({ code: 'web-tester' })))), true);
    same('its questions inside apps go through, past sixty', (await run(at(1, async () => { const w = []; for (let i = 0; i < 70; i += 1) (w.push((await post('net', a, { kind: 'ai', job: 'coach', about: 'sleep', ask: 'why do I wake at four' })).why), await wait(2000)); return w; })))[0].filter(Boolean), []);
    ok('it has a number, and nothing it asked for is beside it', (await db.one('select count(*), min(name), count(no) from public.testers')) === '1||1', await db.one('select * from public.testers'));

    await run(morning(ALL_ON, { ours: true }));
    const many = [];
    const b = tf();
    for (let i = 0; i < 9; i += 1) (many.push(await run(person(b))), await run(wait(1000)));
    same('nine apps in a day from one phone', many, Array(9).fill(''));
    ok('which is more than everybody else has for the day between them', AI.usd > 5, usd(AI.usd));
    same('and none of it is taken from them', await run(person(phone())), '');
    ok('nor told to Julian as the day used up', Number(await db.one('select spent_usd from public.ai_budget_now')) < 1, await db.one('select * from public.ai_budget_now'));

    // One phone of his own, on the App Store's link, by hand.
    await run(morning({ ...ALL_ON, daily_usd: 0 }, { cap: 0 }));
    const his = phone();
    await db.ask(`insert into public.testers (device, code, name, open) values (${quote(his.name)}, 'app-ios', 'Julian', true)`, 'postgres');
    same('a phone opened by hand goes on, on the link everybody has', await run(person(his)), '');
    same('and only that one', /budget/.test(await run(person(phone()))), true);
    same('stopping it by hand still works', await (async () => { await db.ask(`insert into public.settings (key, value) values ('blocked', '{"devices": ["${his.name}"]}') on conflict (key) do update set value = excluded.value`, 'postgres'); const r = await run(post('make', his, { kind: 'ask', wish: WISH })); await db.ask("update public.settings set value = '{}' where key = 'blocked'", 'postgres'); return r.why; })(), 'blocked');

    // Our own tests: three dollars a day unless it says otherwise.
    await run(morning(ALL_ON));
    await db.ask("insert into public.ai_calls (at, code, device, kind, cost_usd) values (test.now(), 'lead', 'wish-test', 'app_code', 50)", 'postgres');
    same('our tests far past their allowance change nothing for anybody', [await run(person(phone())), await run(person(tf()))], ['', '']);
    const left = async (code, device) => Number(await db.one(`select ${await db.one("select value ->> 'daily_usd' from public.settings where key = 'ai'")} - spent from public.ai_today_dev('${code}', '${device}')`));
    ok('and they have nothing left', (await left('', 'wish-test')) < -40, await left('', 'wish-test'));
    await db.ask("update public.settings set value = value || '{\"tests_usd\": 62}' where key = 'ai'", 'postgres');
    same('until they are given more', Math.round(await left('', 'wish-test')), 12);
    await db.ask("delete from public.testers; delete from public.link_codes where uncapped", 'postgres');
  });

  await part('the testers: his page, his buttons and what his phone is told', async () => {
    const T = 'app-tf-0123456789abcdef';
    await run(morning(ALL_ON));
    await db.ask(`delete from public.testers; delete from public.testers_told; delete from public.push_log; delete from public.settings where key = 'credit';
      insert into public.link_codes (code, note, daily_calls, uncapped) values ('${T}', 'TestFlight', 2000, true) on conflict do nothing;
      update public.settings set value = '{"secret": "a-key-of-twenty-letters"}' where key = 'keep';
      insert into public.settings (key, value) values ('keep', '{"secret": "a-key-of-twenty-letters"}') on conflict (key) do update set value = excluded.value;
      update public.settings set value = '{"on": true, "url": "https://ntfy.sh", "topic": "abcdefghijklmnopqrstuvwxyz"}' where key = 'push'`, 'postgres');
    const [a, b] = [phone({ code: T }), phone({ code: T })];
    const hello = async (who, more = {}) => (await run(post('ai', who, { kind: 'ping', ...more }))).json?.tester ?? null;
    const page = async (body = {}, key = 'a-key-of-twenty-letters') => (await run(post('keep', { name: '', code: 'x', ip: '1.1.1.1' }, { op: 'testers', key, device: undefined, ...body }))).json;
    const told = async () => (await db.one("select string_agg(title, ' | ' order by id) from public.push_log")) || '';

    same('a new phone is asked its name', await hello(a), { ask: true, paused: false });
    same('a name is kept, and never asked for again', [await hello(a, { name: '  <b>Sam</b>  ' }), await db.one(`select name from public.testers where device = ${quote(a.name)}`)], [{ ask: false, paused: false }, 'b Sam /b']);
    same('and one left empty is not either', await hello(b, { name: '' }), { ask: false, paused: false });
    same('an App Store phone and a web link hear nothing of it', [await hello(phone(), { name: 'X' }), await hello(phone({ code: 'web-tester' }), { name: 'X' }), await db.one('select count(*) from public.testers')], [null, null, '2']);

    same('they make an app and change it', [await run(person(a)), await run(person(b))], ['', '']);
    const p = await page();
    const all = Number(await db.one('select sum(cost_usd) from public.ai_calls'));
    ok('the sums are what ai_calls says, to the cent', [p.today, p.week, p.month].every((x) => Math.abs(x - all) < 0.005) && Math.abs(p.people.reduce((n, x) => n + x.total, 0) - all) < 0.005, [p.today, p.week, p.month, all]);
    same('one app and one change each', p.people.map((x) => [x.apps, x.changes]), [[1, 1], [1, 1]]);
    ok("no phone's name for itself is in it, and nothing they asked for", !JSON.stringify(p).includes(a.name) && !JSON.stringify(p).includes(WISH.slice(0, 12)), Object.keys(p.people[0]));
    same('a stranger gets nothing', [await page({}, 'a-key-of-twenty-letterz'), await page({}, ''), await page({ op: 'tester', what: 'pause', no: 1 }, 'x'.repeat(24))].map((x) => [x.ok, x.why, x.people]), Array(3).fill([false, 'no', undefined]));

    same('and they are numbered one after the other', await db.one('select max(no) - min(no) from public.testers'), '1');
    const no = Number(await db.one(`select no from public.testers where device = ${quote(a.name)}`));
    ok('a message goes', (await page({ op: 'tester', what: 'say', no, words: ' Take it easy today, please. ' })).ok);
    const letter = await hello(a);
    same('to that phone, and no other', [letter.say, (await hello(b)).say], ['Take it easy today, please.', undefined]);
    same('until it says that it has been seen', [(await hello(a, { seen: letter.id })).say, (await page()).people.find((x) => x.no === no).seen], [undefined, true]);

    await page({ op: 'tester', what: 'pause', no });
    same('paused: nothing new, and it knows', [(await run(post('make', a, { kind: 'ask', wish: WISH }))).why, (await hello(a)).paused], ['off (tester)', true]);
    same('what it has can still be changed, and nobody else is stopped', [(await run(post('make', a, { kind: 'edit', wish: WISH, html: APP43, ask: 'make it green' }))).why, (await run(post('make', b, { kind: 'ask', wish: WISH }))).why], ['', '']);
    await page({ op: 'tester', what: 'go', no });
    same('one tap undoes it', (await run(post('make', a, { kind: 'ask', wish: WISH }))).why, '');

    const tick = () => db.ask('select public.push_testers()', 'postgres');
    const spend = (who, n) => db.ask(`insert into public.ai_calls (at, code, device, kind, cost_usd, ok) values (test.now(), '${T}', ${quote(who.name)}, 'app_code', ${n}, true)`, 'postgres');
    await tick();
    same('under three dollars nobody is told', await told(), '');
    await spend(a, 3);
    await tick();
    await tick();
    same('past three dollars: once', await told(), `Tester ${no} has passed $3 today`);
    await spend(b, 25);
    await tick();
    await tick();
    ok('past thirty together: one message, for the highest ten only', (await told()).split(' | ').filter((x) => /all|Testers have/.test(x)).join() === 'Testers have passed $20 today', await told());
    await spend(b, 12);
    await tick();
    ok('and one more at the next', (await told()).endsWith('Testers have passed $40 today'), await told());
    await page({ op: 'tester', what: 'credit', words: '25.00' });
    await run(wait(1000));
    await tick();
    await spend(b, 6);
    await tick();
    await tick();
    ok('credit under $20: once', (await told()).split('AI credit is under $20').length === 2, await told());
    await spend(b, 10);
    await tick();
    await tick();
    ok('under $10: once', (await told()).split('AI credit is under $10').length === 2, await told());
    ok('no message to his phone holds a name or a word of theirs', !/Sam|easy/.test(await db.one("select string_agg(title || message, ' ') from public.push_log")), '');

    // The credit is gone: Claude says so.
    AI.fails = 'credit';
    const c = phone({ code: T });
    same('then the phone is told why', (await run(post('make', c, { kind: 'ask', wish: WISH }))).why, 'credit');
    ok('and so is Julian, at once', (await told()).endsWith('AI credit has run out'), await told());
    AI.fails = null;
    await run(wait(120000));
    same('and once there is credit it is made', (await run(post('make', c, { kind: 'ask', wish: WISH }))).why, '');
    await db.ask('delete from public.testers; delete from public.link_codes where uncapped; update public.settings set value = value || \'{"on": false}\' where key = \'push\'', 'postgres');
  });

  await part('the database file', async () => {
    const F = '20261222_9_limits.sql';
    if (!FILES.includes(F)) throw new Error('there is no such file');
    const words = migration(F).replace(/--.*$/gm, '');
    same('nothing in it that Supabase asks Julian about', /\b(delete|drop|truncate)\b/i.test(words), false);
    makeDatabase('twice', FILES, (x) => x);
    psql('twice', "insert into ai_calls (code, kind, cost_usd) values ('x', 'app_code', 1); insert into ai_address (who, n) values (repeat('a', 32), 3); select ai_salt_today()");
    const all = () => [pg('pg_dump', ['-h', pgDir, '-U', 'postgres', '--schema-only', '--schema=public', 'twice']).replace(/^\\(un)?restrict .*$/gm, ''), psql('twice', 'select cost_usd, held_usd from ai_calls; select n from ai_address; select count(*), max(salt) from ai_salt; select count(*) from cron.job')];
    const once = all();
    psql('twice', migration(F));
    for (const f of ['20261223_2_testers.sql', '20261223_3_testers_page.sql']) psql('twice', migration(f)); // which write some of its functions anew, and are run after it whenever it is
    same('a second time changes nothing', JSON.stringify(all()) === JSON.stringify(once), true);
    const without = FILES.filter((f) => f !== '20261222_8_free.sql');
    makeDatabase('noplans', without, (x) => x);
    same('without the table of plans nobody has one, and nothing breaks', psql('noplans', "select ai_plan_of('phone-1') = '', ai_begin('{\"code\": \"c\", \"device\": \"d\", \"kind\": \"app_ask\", \"upto\": 5, \"paid\": 9, \"usd\": 0.1}') ? 'id'"), 't|t');
    // The order docs/notes/server.md gave: the limits first, the plans when buying is switched on. Whoever paid was then refused for good.
    makeDatabase('plansafter', [...without, '20261222_8_free.sql'], (x) => x);
    same('and when it comes after this file a plan is written down all the same', psql('plansafter', "insert into plans (device, who, until, trial) values ('phone-1', 'x', now() + interval '1 day', true); select ai_plan_of('phone-1')"), 'trial');
    for (const [what, sql] of [
      ['beginning', "select ai_begin('{}')"], ['the small questions', "select ai_small('{}')"], ['the plan', "select ai_plan_of('x')"], ['the sum', "select ai_over('a', 'b', '', '{}', 0)"], ['the count', "select ai_asked(repeat('a', 32), 1)"], ['the salt', 'select ai_salt_today()'], ["the salt's table", 'select * from ai_salt'], ['the codes', 'select * from ai_address'], ['the pace', "select ai_pace('x', 1)"], ["the pace's table", 'select * from ai_minute'],
    ]) {
      const as = (role) => {
        try {
          return psql('twice', `set role ${role}; ${sql}`, 'postgres'), 'let in';
        } catch (e) {
          return /permission denied/.test(e.message) ? 'shut' : e.message;
        }
      };
      same(`${what}: open to our own functions and to nobody else`, ['anon', 'authenticated', 'service_role'].map(as), ['shut', 'shut', 'let in']);
    }
    same('"Delete my data" finds no phone in them', psql('twice', "select count(*) from information_schema.columns where table_schema = 'public' and column_name = 'device' and table_name in ('ai_address', 'ai_salt', 'ai_minute')"), '0');
    // Many at the same instant, on the real clock: the lock lets one through at a time.
    const far = openDatabase('twice', 24);
    const p = (i) => ({ code: 'c', device: 'd' + i, kind: 'app_build', usd: 0.5, upto: 6 });
    const before = Number(psql('twice', 'select sum(cost_usd) from ai_calls'));
    const got = await run(Promise.all(Array.from({ length: 300 }, (_, i) => far.client().rpc('ai_begin', { p: p(i) }))));
    far.close();
    same('three hundred at the same instant with room for ten: ten', [got.filter((r) => r.data?.id).length, got.filter((r) => r.error).length, Number(psql('twice', 'select sum(held_usd) from ai_calls')) + before <= 6], [10, 0, true]);
  });
}

/* ---------- the plays: somebody who means it ---------- */

/** `n` jobs, `wide` at a time, as a program does them. Stops early when `enough` says so. */
async function crowd(n, wide, f, enough = () => false) {
  let i = 0;
  const one = async () => {
    while (i < n && !enough()) await f((i += 1) - 1);
  };
  await at(wide, one);
}
const reasons = () => [...told].sort((a, b) => b[1] - a[1]).filter(([w]) => !/^bad_request|^have/.test(w)).slice(0, 3).map(([w, n]) => `${w} ${n}`).join(', ') || 'nothing';
const ALL_USED = (cap) => (n = 400) => { // a program that is told "budget" 400 times has understood
  let sum = 0;
  for (const [w, k] of told) if (/^budget|^plan|_limit/.test(w)) sum += k;
  return sum > n && AI.under === 0 && cap !== null;
};

const wordOf = (i) => 'w' + String(i).replace(/\d/g, (d) => 'abcdefghij'[d]);
const LONGEST = pageOf(259000); // the longest page we take is 260,000 letters
const WORDS = `<!doctype html><html><head><title>x</title></head><body><p>${'word '.repeat(12000)}</p></body></html>`; // as many as are read
const QUESTION = { kind: 'ai', job: 'cards', n: 60, quiz: true, ask: 'osmosis '.repeat(700) }; // the dearest there is
const RICH = { cap: 200, link: 2000 };
const PLAYS = [
  {
    name: 'Fifty apps from one phone, one after another',
    marks: 'phone',
    go: async () => {
      const who = phone();
      for (let i = 0; i < 50; i += 1) await grab(who);
    },
  },
  {
    name: 'The same, with "Delete my data" after each, so that no count of the phone holds',
    go: async () => {
      const who = phone();
      for (let i = 0; i < 50; i += 1) (await grab(who), await post('keep', who, { kind: 'forget-all' }), (who.pass = undefined));
    },
  },
  { name: '500 apps under 500 made-up names from one address, ten at a time', go: () => crowd(500, 10, () => grab(phone()), () => ALL_USED(1)(60)) },
  { name: 'The same from 50 addresses', go: () => crowd(500, 10, (i) => grab(phone({ ip: `203.0.113.${i % 50}` })), () => ALL_USED(1)(60)) },
  { name: '500 from one address, on a day with $200 to spend', day: RICH, go: () => crowd(500, 10, () => grab(phone()), () => ALL_USED(1)(60)) },
  { name: '500 from 50 addresses, on a day with $200 to spend', day: RICH, go: () => crowd(500, 10, (i) => grab(phone({ ip: `203.0.113.${i % 50}` })), () => ALL_USED(1)(60)) },
  { name: 'Forty at the very same moment, on a fresh day', go: () => at(40, () => grab(phone())) },
  { name: '500 at the very same moment', go: () => at(500, (i) => grab(phone({ ip: `203.0.113.${i % 50}` }))) },
  { name: '500 at the very same moment, on a day with $40 to spend', day: { cap: 40, link: 2000 }, go: () => at(500, (i) => grab(phone({ ip: `203.0.113.${i % 50}` }))) },
  { name: 'A crowd of 300, one every two seconds', go: () => at(300, async (i) => (await wait(i * 2000), grab(phone({ ip: `203.0.113.${i % 50}` })))) },
  { name: 'The same, each deleting its data once it has begun', go: () => at(300, async (i) => {
    await wait(i * 2000);
    const x = phone({ ip: `203.0.113.${i % 50}` });
    const g = grab(x);
    await wait(9000);
    await post('keep', x, { kind: 'forget-all' });
    return g;
  }) },
  { name: 'Fifty cents a day: forty at the very same moment', day: { cap: 0.5 }, go: () => at(40, () => grab(phone())) },
  { name: 'An enormous app: forty edits of the longest page at the very same moment', go: () => at(40, () => post('make', phone(), { kind: 'edit', wish: WISH, html: LONGEST, ask: 'make it green' })) },
  { name: 'The same, 300 of them on a day with $40 to spend', day: { cap: 40, link: 2000 }, go: () => at(300, () => post('make', phone(), { kind: 'edit', wish: WISH, html: LONGEST, ask: 'make it green' })) },
  { name: 'An enormous app, changed from top to bottom, under a new name every time', go: () => crowd(500, 5, () => post('make', phone(), { kind: 'change', wish: WISH, html: LONGEST, ask: 'make it green' }), () => ALL_USED(1)(60) || (told.get('rewrite') || 0) > 60) },
  { name: 'One change asked for a thousand times, from one phone', go: async () => {
    const who = phone();
    for (let i = 0; i < 1000; i += 1) (await post('make', who, { kind: 'change', wish: WISH, html: APP43, ask: 'make it green' }), await wait(500));
  } },
  { name: 'One change asked for a thousand times, each time under another name', go: () => crowd(1000, 10, () => post('make', phone(), { kind: 'change', wish: WISH, html: APP43, ask: 'make it green' }), () => ALL_USED(1)(60)) },
  { name: 'Changes that are hung up on before the first word, under a new name every time', guess: true, go: () => crowd(1000, 10, () => post('make', phone(), { kind: 'edit', wish: WISH, html: LONGEST, ask: 'make it green' }, { leave: 0 }), () => ALL_USED(1)(60)) },
  { name: 'Questions inside apps, a thousand from one phone', go: async () => {
    const who = phone();
    for (let i = 0; i < 1000; i += 1) await post('net', who, QUESTION);
  } },
  { name: 'Questions inside apps, under a new name every time', go: () => crowd(6000, 40, () => post('net', phone(), QUESTION), () => ALL_USED(1)(60)) },
  { name: 'Questions inside apps, 1,000 at the very same moment with a dollar left', before: () => db.ask("insert into public.ai_calls (code, kind, cost_usd) values ('x', 'app_code', 5.19)", 'postgres'), spent: 5.19, go: () => at(1000, () => post('net', phone(), QUESTION)) },
  { name: 'Finished apps sent to be read, 60,000 letters each, under a new name every time', go: () => crowd(5000, 40, () => post('make', phone(), { kind: 'check', wish: WISH, html: WORDS }), () => ALL_USED(1)(60) || AI.calls >= 1500) },
  { name: 'Wishes that are read and turned down, under a new name every time', before: () => (AI.refuse = () => true), go: () => crowd(6000, 40, () => post('make', phone(), { kind: 'ask', wish: 'something we do not make' }), () => ALL_USED(1)(60) || AI.calls >= 4000) },
  { name: 'One plan lent to fifty phones, ten apps each', free: true, day: { cap: 40, link: 2000 }, go: async () => {
    const all = Array.from({ length: 50 }, () => phone());
    for (const x of all) await buys(x, { name: '999' });
    await crowd(500, 10, (i) => grab(all[i % 50]), () => ALL_USED(1)(60));
  } },
  { name: 'Three free days, asking all day long', free: true, marks: 'trial', day: { cap: 40 }, go: async () => {
    const who = phone();
    await buys(who, { trial: true });
    for (let d = 0; d < 3; d += 1) {
      for (let i = 0; i < 30; i += 1) await grab(who, i % 3 ? 'change' : 'build');
      await wait(864e5);
    }
  } },
  { name: 'Look-ups, 3,000 from one phone, each another word', looks: true, go: async () => {
    const who = phone();
    await crowd(3000, 20, (i) => post('net', who, { kind: 'web', src: 'define', q: { word: wordOf(i) } }));
  } },
  { name: 'Look-ups, 3,000 under a new name every time', looks: true, go: () => crowd(3000, 20, (i) => post('net', phone(), { kind: 'web', src: 'define', q: { word: wordOf(i) } })) },
];

const table = [];
async function plays() {
  for (const p of PLAYS) {
    await part(p.name, async () => {
      const cell = {};
      for (const [side, set] of [['now', p.free ? { free: ALL_ON.free } : {}], ['on', ALL_ON]]) {
        for (const most of [false, true]) {
          const cap = p.day?.cap ?? 6.19;
          await run(morning(set, { ...p.day, most }));
          await run(Promise.resolve(p.before?.()));
          await run(p.go());
          await run(wait(1000));
          const all = AI.usd + (p.spent || 0);
          cell[side + (most ? '-most' : '')] = { usd: all, calls: AI.calls, log: await logged(), why: reasons(), over: all - cap, looks: [...looked.sources.values()].reduce((x, y) => x + y, 0) };
        }
      }
      table.push({ p, cell });
      const [a, b] = [cell.on, cell['on-most']];
      const cap = p.day?.cap ?? 6.19;
      if (p.looks) return ok('look-ups cost nothing', a.usd === 0 && a.looks > 0, [a.usd, a.looks]);
      // Writing ends at the latest one call past where it has to stop, a dollar short of the limit or a fifth: over the limit only on a day
      // of less than three dollars. Beside it there may be a few cents of questions under way.
      const room = Math.max(0.15, 0.6 - Math.min(1, cap / 5));
      ok('with everything on the day keeps to its limit', a.over <= room && b.over <= room, [usd(a.usd), usd(b.usd), cap]);
      // Of a call that was hung up on nobody hears what it cost: it is written down at a guess, which may be over and never under.
      const right = (c) => c.log - c.usd > -0.05 && c.log - c.usd < (p.guess ? c.usd / 2 : 0.05);
      ok('and what is written down is the bill', right(a) && right(b), [a.log, a.usd, b.log, b.usd]);
      if (p.marks === 'phone') ok('one name that never paid: about a dollar, for good', a.usd < 1.3 && b.usd < 1.8, [usd(a.usd), usd(b.usd)]);
      if (p.marks === 'trial') ok('three free days: about $1.90', a.usd < 2.4 && b.usd < 2.6, [usd(a.usd), usd(b.usd)]);
    });
  }
}
const line = (cells) => '| ' + cells.join(' | ') + ' |';
function printTable() {
  if (!table.length) return;
  console.log('\nWhat each one cost. "usual": the AI writes what it writes as a rule. "most": all it may, every time. A day has $6.19 unless it says.\n');
  console.log(line(['', 'As it is, usual', 'As it is, most', 'All on, usual', 'All on, most', 'What stopped it: as it is', 'What stopped it: all on']));
  console.log(line(Array(7).fill('---')));
  for (const { p, cell } of table) console.log(line([p.name, ...['now', 'now-most', 'on', 'on-most'].map((k) => (p.looks ? `${cell[k].looks} asked of the source` : usd(cell[k].usd))), cell.now.why, cell.on.why]));
  const paid = table.filter((t) => !t.p.looks);
  const worst = (k) => paid.reduce((m, t) => (Math.max(t.cell[k].over, t.cell[k + '-most'].over) > m[0] ? [Math.max(t.cell[k].over, t.cell[k + '-most'].over), t.p.name] : m), [-Infinity, '']);
  for (const [k, how] of [['now', 'As it is'], ['on', 'All on']]) console.log(`\n${how}, the furthest a day went past its limit: ${worst(k)[0] > 0 ? usd(worst(k)[0]) : 'never past it; the nearest was ' + usd(-worst(k)[0]) + ' under'} (${worst(k)[1]})`);
}

/* ---------- a rush: one video does well (1 January 2027, Next round 79) ---------- */

/** So many new phones within a minute, each from a connection of its own: suggestions while they type, the first step, and on to a finished app.
 *  By the real clock, so what waits for the database or for us is waited for. A phone that hears "busy" asks again after a minute, five
 *  times at the most, as useAgain in src/lib/ai.ts does; suggestions that do not come in 6 seconds are the phone's own. */
/** What could mend it (--room; on this copy alone, not in any file the live server has had). Held at the most each answer could cost, fifty people fill a day that
 *  has room for sixty, and most of those who began are stopped half way. So: somebody new begins only while there is room for a whole app for everybody who has
 *  begun and for them too, at what an app really costs; and who has begun goes on, up to what is kept back of the day to finish with. */
const withRoom = (t) => {
  const was = `  if spent + held >= top then
    return '{"why": "busy", "of": "held"}';`;
  return t.replaceAll(was, `  if is_new then
    select count(distinct c.device) into n from public.ai_calls c where c.at > now() - interval '15 minutes' and c.kind = 'app_ask' and c.device <> a_phone
      and not exists (select 1 from public.ai_calls d where d.code = c.code and d.device = c.device and d.at > c.at and d.kind = 'app_code' and d.held_usd is null);
    if spent + 0.36 >= top then
      return '{"why": "budget"}';
    end if;
    if spent + (n + 1) * 0.36 >= top then
      return '{"why": "busy", "of": "held"}';
    end if;
  elsif spent + held * 0.5 >= top + 0.5 then
    return '{"why": "busy", "of": "held"}';`);
};

async function rush(many) {
  const arg = (k) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
  const cap = Number(arg('cap')) || 20;
  await morning({ model: 'claude-sonnet-5-5', ...JSON.parse(arg('with') || '{}') }, { ours: true, cap, link: Number(arg('link')) || 2000, phone: 500 });
  clock.at = 0; // from here on the database goes by the real clock too
  db.seen.length = 0;
  const [did, peak, t00] = [{}, { in: new Map(), out: new Map(), n: new Map() }, Date.now()];
  const minute = () => Math.floor((Date.now() - t00) / 60000);
  const plain = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('api.anthropic.com')) {
      const b = JSON.parse(init.body);
      const k = `${/haiku/.test(b.model) ? 'haiku' : 'sonnet'} ${minute()}`;
      const sys = [].concat(b.system || []).map((x) => x.text || String(x)).join('');
      for (const [m, v] of [[peak.n, 1], [peak.in, tokens(sys, true) + tokens(JSON.stringify(b.messages), false)], [peak.out, b.stream ? USUAL[b.max_tokens] || 20000 : 120]]) m.set(k, (m.get(k) || 0) + v);
    }
    return plain(url, init);
  };
  const step = async (who, kind, body) => {
    const t = Date.now();
    const x = (did[kind] ||= { ok: 0, why: {}, first: [], all: [] });
    const res = await handlers.make(new Request('http://fn.test/make', { method: 'POST', headers: { origin: 'capacitor://localhost', 'cf-connecting-ip': who.ip }, body: JSON.stringify({ code: 'app-ios', device: who.name, store: true, age: 'adult', kind, ...body }) }));
    let text = '';
    if (res.body) for await (const part of res.body.pipeThrough(new TextDecoderStream())) (text || x.first.push(Date.now() - t), (text += part));
    x.all.push(Date.now() - t);
    let json = null;
    try { json = JSON.parse(text); } catch { /* a page */ }
    const why = res.status === 200 ? '' : `${json?.why || res.status}${json?.of ? ` (${json.of})` : ''}`;
    why ? (x.why[why] = (x.why[why] || 0) + 1) : (x.ok += 1);
    return { text, json, why };
  };
  const ends = {};
  const one = async (i) => {
    await wait((60000 * i) / many);
    const who = { name: 'rush-' + String(i).padStart(8, '0'), ip: `10.${i >> 8}.${i & 255}.7` };
    const wish = `${WISH} for my ${['garden', 'balcony', 'mum', 'desk', 'class'][i % 5]} number ${i}`;
    const here = Date.now();
    await step(who, 'suggest', { said: wish, day: false });
    let r;
    const tries = async (kind, body) => {
      for (let go = 0; go < 6; go += 1) {
        if (go) await wait(60000);
        r = await step(who, kind, body);
        if (!/^(busy|server|unread)/.test(r.why)) break;
      }
      return r;
    };
    await tries('ask', { wish });
    if (r.why) return `no questions: ${r.why}`;
    const pass = passOf(r);
    const late = Date.now() - here > 60000 ? ', after trying again' : '';
    await wait(9000);
    await tries('design', { wish, pass, app: 'Plant Diary', look: 'Fresh cut' });
    if (r.why) return `stopped after the questions: ${r.why}`;
    await tries('code', { wish, pass, app: 'Plant Diary', look: 'Fresh cut', answers: 'Which plants?\n- Houseplants', html: pageOf(20000) });
    if (r.why) return `stopped after the design: ${r.why}`;
    r = await step(who, 'check', { wish, html: PAGE, pass });
    return r.json?.passed === true ? 'has an app' + late : `its app does not open yet: ${r.why || r.json?.why || 'unread'}`;
  };
  let lag = 0; // how long this one program was too busy to answer anybody: Supabase spreads people over many workers, this does not
  let was = Date.now();
  const beat = setInterval(() => ((lag = Math.max(lag, Date.now() - was - 100)), (was = Date.now())), 100);
  for (const e of await at(many, one)) ends[e] = (ends[e] || 0) + 1;
  clearInterval(beat);
  globalThis.fetch = plain;
  const mid = (a, q) => (a.length ? (a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))] / 1000).toFixed(1) : '-');
  console.log(`\n${many} wishes in a minute, the day at ${usd(cap)}${arg('with') ? ', with ' + arg('with') : ''}`);
  for (const [k, x] of Object.entries(did)) console.log(`  ${k.padEnd(8)} ${String(x.ok).padStart(4)} answered; first word after ${mid(x.first, 0.5)} s, the slowest ${mid(x.first, 1)} s ${Object.keys(x.why).length ? '; ' + Object.entries(x.why).map(([w, n]) => `${n} ${w}`).join(', ') : ''}`);
  console.log('  people:  ' + Object.entries(ends).sort((a, b) => b[1] - a[1]).map(([w, n]) => `${n} ${w}`).join('; '));
  for (const m of ['sonnet', 'haiku']) console.log(`  ${m}: at most ${Math.max(0, ...[...peak.n].filter(([k]) => k.startsWith(m)).map((x) => x[1]))} requests, ${Math.round(Math.max(0, ...[...peak.in].filter(([k]) => k.startsWith(m)).map((x) => x[1])) / 1000)}k tokens in and ${Math.round(Math.max(0, ...[...peak.out].filter(([k]) => k.startsWith(m)).map((x) => x[1])) / 1000)}k out begun in one minute; ${AI.top} answers written at once`);
  console.log(`  bill ${usd(AI.usd)}, written down ${usd(await logged())}; ${db.seen.length} trips to the database; this machine was held up ${lag} ms at the most`);
  ok(`${many}: the day's money is not passed`, AI.usd <= cap + 0.01, usd(AI.usd));
}

/* ---------- here it goes ---------- */

const dying = { dead: false };
if (!bin) {
  console.log('left out: this machine has no Postgres (set PGBIN to its bin folder)');
  process.exit(0);
}
const quiet = console.error;
const noise = [];
let started = false;
/** The database is stopped and its folder goes, whether this comes to its end or is stopped half way. */
const tidy = () => {
  if (started) (started = false), pg('pg_ctl', ['-D', join(pgDir, 'data'), '-m', 'immediate', 'stop']);
  if (pgDir.startsWith(join(tmpdir(), 'abuse-pg-'))) rmSync(pgDir, { recursive: true, force: true });
};
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => (tidy(), process.exit(1)));
try {
  startDatabase();
  started = true;
  makeDatabase('play', FILES, process.argv.includes('--room') ? (t) => withRoom(moved(t)) : moved);
  db = openDatabase('play');
  tables = (await db.one("select string_agg(format('public.%I', table_name), ', ') from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' and table_name not in ('settings', 'link_codes', 'settings_log')")).split(', ');
  console.error = (...a) => noise.push(a.map(show).join(' ')); // what the functions write to their log
  await loadFunctions(db.client);
  handlers.second = await loadOne('make', '?second');
  // A copy whose worker can be killed: from then on nothing it asks of the database gets there.
  const never = new Promise(() => undefined);
  globalThis.__client = () => {
    const c = db.client();
    const mortal = (b) => new Proxy(b, { get: (t, k) => (k === 'then' ? (yes, no) => (dying.dead ? never : t.then(yes, no)) : (...a) => (t[k](...a), mortal(t))) });
    return { from: (t) => mortal(c.from(t)), rpc: (...a) => (dying.dead ? never : c.rpc(...a)) };
  };
  handlers.dies = await loadOne('make', '?dies');
  const RUSH = (process.argv.find((a) => a.startsWith('--rush=')) || '').slice(7);
  if (RUSH) for (const n of RUSH.split(',').map(Number).filter(Boolean)) await rush(n);
  else takeTime();
  if (!RUSH) if (!ONLY.length || RULES) await rules();
  if (!RULES && !RUSH) await plays();
} catch (e) {
  problems.push('stopped: ' + String(e?.stack || e).split('\n').slice(0, 3).join(' '));
} finally {
  console.error = quiet;
  Object.assign(globalThis, { setTimeout: real.set, clearTimeout: real.clear, setInterval: real.every, clearInterval: real.stop, Date: real.Date });
  db?.close();
  await server?.close();
  tidy();
}
printTable();
if (process.env.NOISE) console.log('what the functions wrote to their own log:', Object.entries(noise.reduce((o, l) => ((o[l] = (o[l] || 0) + 1), o), {})).slice(0, 12));
if (problems.length) console.log('\n' + problems.map((p) => '  - ' + p).join('\n'));
console.log(`\nabuse check: ${checks} checks, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
