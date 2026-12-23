// The pass mark for making apps from descriptions (22 December 2026, row 7.5 of tests/launch.md; design b, VITE_DESIGN=plan). Two marks:
//   - of the test wishes that no ready-made app of ours answers, 95 in 100 give a usable tool
//   - three wishes, 20 times each, give one every time: two that the lead names, and "a weekly plan that moves things when I miss a day"
// USABLE is all of these: the phone's own check opens it, as the App Store version reads it (planApp in src/lib/planapp.ts); there is at least
// one way to save something in it; and nothing they asked for was dropped without saying so.
//
//   WISHES=/that/folder WISH1="..." WISH2="..." node scripts/plan-mark.mjs            what will be sent, and what it costs. Free, sends nothing
//   WISHES=/that/folder WISH1="..." WISH2="..." node scripts/plan-mark.mjs run        the SQL that sends them. The lead runs it, piece by piece
//   WISHES=... WISH1=... WISH2=... node scripts/plan-mark.mjs score FILE              what became of the answers saved from it, the SQL that sends back
//                                                                                     what was refused (once, as the phone does), and the marks
//   node scripts/plan-mark.mjs self                                                   the scoring tried on answers whose marks are known. Free
//
// The wishes are kept out of this repository, which is public (scripts/wish-check.mjs says where). Never commit what "run" prints.
//
// The last of the three things cannot be settled by a machine alone. What can be, is: a part the phone had to leave out, and what one of the
// three has to have (NEED1 and NEED2: words or parts with a comma between, all of them needed). Beside that every word of the wish is looked
// for in the app. One with a word that is nowhere in it is printed with its words under TO READ, and counts as NOT usable until somebody has
// looked and named it: OK="w-17,a-03" node scripts/plan-mark.mjs score FILE. Say in the report which were named, and why.
// Set the marks before the run and never change a wish after one.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const at = (p) => join(root, p);
const mode = process.argv[2] || '';
const MARK = 95; // in 100
const TIMES = 20;
const THIRD = 'a weekly plan that moves things when I miss a day';

globalThis.location ||= { origin: 'http://127.0.0.1', pathname: '/', hash: '', search: '' };
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { planApp } = await server.ssrLoadModule('/src/lib/planapp.ts');
const { match } = await server.ssrLoadModule('/src/lib/match.ts');
const { PLAN_AI, PLAN_CUT, planAsk, planStep } = await server.ssrLoadModule('/supabase/functions/make/plan.ts');
const { WISH_SYS } = await server.ssrLoadModule('/supabase/functions/make/wish.ts');
const done = async (code) => { await server.close(); process.exit(code); };

/* ---------- the wishes ---------- */

const dir = process.env.WISHES && resolve(process.env.WISHES);
const file = (f) => (dir && existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8').trim().split('\n').map((l) => l.split('|')) : []);
const every = [...file('wishes-200.txt'), ...file('wishes-more.txt')].map(([n, typed, , want]) => ({ n, typed, want })).filter((w) => w.want === 'BUILD' && !/^\[/.test(w.typed)); // a change to an app is another step
const readyFor = (typed) => { const m = match(typed); return m.sure && m.ids.length ? m.ids[0] : ''; };
const words = (v) => String(v || '').split(',').map((x) => x.trim()).filter(Boolean);
const THREE = [
  { id: 'a', typed: process.env.WISH1 || '', need: words(process.env.NEED1) },
  { id: 'b', typed: process.env.WISH2 || '', need: words(process.env.NEED2) },
  { id: 'c', typed: THIRD, need: ['part:plan', 'moves'] },
];
const two = (n) => String(n).padStart(2, '0');
const ours = every.filter((w) => !readyFor(w.typed)).map((w) => ({ key: `w-${w.n}`, typed: w.typed, need: [] }));
const named = THREE.filter((t) => t.typed).flatMap((t) => Array.from({ length: TIMES }, (_, i) => ({ key: `${t.id}-${two(i + 1)}`, typed: t.typed, need: t.need })));
const ALL = [...ours, ...named];

/* ---------- the money, before anything is sent ---------- */

// Letters over 3.6, and a third more for JSON, as kit/plan/prompt.mjs counts. The part that is the same for everybody is paid for in full once
// in five minutes and then kept by the API; the two examples are the same for wishes of one kind.
const body = (typed) => ({ wish: typed, answers: '', must: '', look: { name: '' }, row: '', last: [], country: 'GB' });
const TOK = (t) => (t.length / 3.6) * (4 / 3);
const OUT = 2900;
function costOf(list) {
  const seen = new Set();
  let usd = 0;
  for (const { typed } of list) {
    const b = body(typed);
    const { system, user } = planStep('plan', planAsk('plan', { ...b, today: '2026-12-22' }, true, true), { ...b, ask: '', app: '', look: '', imp: '', brief: '' }, true);
    const [same, examples] = system.split(PLAN_CUT);
    for (const part of [same, examples]) { usd += TOK(part) * PLAN_AI.in * (seen.has(part) ? 0.05 : 1.25); seen.add(part); }
    usd += TOK(user) * PLAN_AI.in + OUT * PLAN_AI.out + (TOK(WISH_SYS) + 400) * (0.1 / 1e6) + 180 * (0.5 / 1e6);
  }
  return usd;
}
const usd = (x) => `$${x.toFixed(2)}`;

/* ---------- the scoring ---------- */

const STOP = new Set('a an the my our your their his her its me i we us you they it this that these those of for to in on at by from between with without and or but so if when what which who how why is are was were be been am do does did done can could will would should have has had having make makes made making give gives get gets keep keeps keeping want wants need needs like app apps tool thing things stuff something some any all every each one ones please new just only also more most than then there here into out up down over about simple easy good best nice big small little own really very too not no dont don t s m re ve ll track tracker tracking log logs logging list lists plan plans planner diary journal help helps helping show shows me see'.split(' '));
const stem = (w) => w.toLowerCase().replace(/['\u2019]s?$/, '').replace(/(?:ies)$/, 'y').replace(/(?:ing|ed|es|s|e|y)$/, '');
const SAME = { week: ['week', 'day', 'mon'], weekly: ['week'], daily: ['day', 'today'], miss: ['miss', 'move'], move: ['move'], money: ['money', '\u00a3', 'price', 'cost', 'paid', 'pay'], buy: ['buy', 'bought', 'price', 'shop'], count: ['count', 'many', 'number', 'total'] };
/** What an app says and does, as words: its own, the names of what it keeps, and what each part does by itself. */
function saysOf(plan) {
  const out = [];
  const walk = (v, k) => { if (typeof v === 'string') out.push(/^(?:id|k|kind|t|c|as|font|frame|nav|d|if|f)$/.test(k) ? '' : v.replace(/([a-z])([A-Z])/g, '$1 $2')); else if (v && typeof v === 'object') for (const q of Object.keys(v)) { if (q === 'colors' || q === 'art' || q === 'setMap' || q === 'look') continue; if (!Array.isArray(v)) out.push(q); walk(v[q], q); } };
  walk(plan, '');
  const kinds = new Set();
  JSON.stringify(plan, (k, v) => (k === 'kind' && typeof v === 'string' ? (kinds.add(v), v) : v));
  if (JSON.stringify(plan).includes('"kind":"plan"')) out.push('week weekly missed miss move moves moved day');
  if (kinds.has('clock') || Object.values(plan.keep).some((K) => K.fields.some((f) => f.k === 'start'))) out.push('timer time start stop');
  return { text: out.join(' ').toLowerCase(), kinds };
}
/** At least one way to put something in: a button, a tap, a tick, a + or a table to fill. A list alone has its own + unless that is taken off. */
function saves(plan) {
  let yes = false;
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (['log', 'add', 'start', 'import'].some((k) => typeof v[k] === 'string' && Object.prototype.hasOwnProperty.call(plan.keep, v[k]))) yes = true;
    if (['taps', 'days', 'plan', 'table', 'photos'].includes(v.kind) || (v.kind === 'picks' && v.log) || (v.kind === 'session' && v.log)) yes = true;
    if (v.kind === 'list' && !v.quiet && v.add !== false && Object.keys(plan.keep).some((c) => new RegExp(`^(?:mine\\()?${c}\\b`).test(v.list))) yes = true;
    if (v.kind === 'list' && v.tick) yes = true;
    Object.values(v).forEach(walk);
  };
  plan.screens.forEach(walk);
  return yes;
}
/** One answer, scored. `left` is what our server or the phone says was left out, in words the person sees. */
export function markOf(answer, { typed, need }) {
  const say = /^\s*<!--say (\{[^\n]*\})-->/.exec(answer);
  let left = '';
  try { left = say ? String(JSON.parse(say[1]).left || '') : ''; } catch { left = ''; }
  const text = answer.replace(/^\s*<!--say [^\n]*-->\s*/, '');
  if (/^\s*<!--\s*declined/i.test(text)) return { ok: false, why: `the AI would not make it: ${text.slice(0, 60)}` };
  const r = planApp(text, { strict: true });
  if (!r.ok) return { ok: false, refused: true, why: r.why };
  if (!saves(r.plan)) return { ok: false, why: 'there is no way to save anything in it' };
  const lost = r.notes; // each is something the AI wrote that is not in the app, and none of them is ever shown to anybody
  if (lost.length) return { ok: false, back: r.notes.join('; '), why: `a part was dropped and nobody is told: ${lost.slice(0, 3).join(' | ')}` };
  const { text: said, kinds } = saysOf(r.plan);
  const told = `${said} ${left.toLowerCase()} ${String(r.plan.foot || '').toLowerCase()}`;
  const has = (w) => { const all = SAME[w] || SAME[stem(w)] || [stem(w)]; return all.some((x) => told.includes(x)); };
  for (const n of need) {
    if (n.startsWith('part:')) { if (!kinds.has(n.slice(5))) return { ok: false, why: `it has no "${n.slice(5)}" part, which this wish needs` }; } else if (n === 'moves') { if (!/"missed":"(?:next|today)"/.test(JSON.stringify(r.plan))) return { ok: false, why: 'what is missed stays where it was' }; } else if (!has(n)) return { ok: false, why: `"${n}" is nowhere in it` };
  }
  const not = [...new Set(typed.toLowerCase().split(/[^\p{L}\p{N}\u00a3']+/u).filter((w) => w.length > 2 && !STOP.has(w)))].filter((w) => !has(w));
  return { ok: !not.length, read: not.length ? not : undefined, why: not.length ? `not seen in it: ${not.join(', ')}` : '', name: r.plan.name, left };
}

/* ---------- the SQL ---------- */

const quoted = (t) => `$q$${t}$q$`;
const FN = `${/https:\/\/[a-z0-9]+\.supabase\.co/.exec(readFileSync(at('src/config.ts'), 'utf8'))?.[0]}/functions/v1/make-t1`;
const fire = (step, more, ms, where) => `update public.test_marks t set req = t.req || jsonb_build_object('${step}', net.http_post(
  url := '${FN}',
  headers := '{"Content-Type": "application/json"}'::jsonb,
  timeout_milliseconds := ${ms},
  body := ${more} || jsonb_build_object('kind', '${step === 'back' ? 'plan' : step}', 'store', true, 'age', 'adult', 'device', 'mark-' || t.key, 'pass', (t.got ->> 'wish')::jsonb ->> 'pass', 'test', (select value ->> 'code' from public.settings where key = 'test'))))
${where}`;
const batches = Math.ceil(ALL.length / 12);

function sql() {
  return `-- THE PASS MARK: ${ours.length} test wishes that none of our own apps answers, once each, and ${named.length / TIMES} named wishes ${TIMES} times, each as a description (b).
-- BEFORE YOU SEND: about ${usd(costOf(ALL))} in all, and 4 to 5 cents more for each one sent back once (at most ${usd(ALL.length * 0.05)}). It counts towards the day's
-- money that real people share: see what is left with  select * from ai_budget_now  and spread the batches over two days when it is close.
-- PRIVATE: these are the wishes. Do not commit this output, and do not paste it anywhere public. make-t1 must run this code.
-- Each numbered piece is one call of its own: a message goes out only when the call that made it has ended.

-- 0. Your word for this week, made by the database: no need to see it, and it stops working by itself.
insert into public.settings (key, value)
values ('test', jsonb_build_object('code', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'until', to_char(now() + interval '7 days', 'YYYY-MM-DD')))
on conflict (key) do update set value = excluded.value, updated_at = now();

-- 1. The wishes, in a table that is closed to the key in the app. Run once; run again, it starts afresh.
create table if not exists public.test_marks (key text primary key, batch int not null, said jsonb not null, req jsonb not null, got jsonb not null);
alter table public.test_marks enable row level security;
revoke all on public.test_marks from anon, authenticated;
insert into public.test_marks (key, batch, said, req, got) values
${ALL.map((w, i) => `('${w.key}', ${Math.floor(i / 12) + 1}, ${quoted(JSON.stringify(body(w.typed)))}, '{}', '{}')`).join(',\n')}
on conflict (key) do update set batch = excluded.batch, said = excluded.said, req = '{}', got = '{}';

-- 2. The read of each wish, which gives the pass. Batches 1 to ${batches}: change the number, with 15 seconds between.
${fire('wish', `(t.said - 'answers' - 'must')`, 60000, `where t.batch = 1;`)}

-- 3. KEEP. Run this after every piece that sends: it keeps what has come back (the database throws answers away after a few hours) and says
--    what has not. After 2 wait ten seconds, after 4 and a sending back a minute.
update public.test_marks t set got = t.got || n.new
from (select p.key, jsonb_object_agg(e.key, r.content) as new
  from public.test_marks p cross join lateral jsonb_each_text(p.req) e join net._http_response r on r.id = e.value::bigint
  where r.status_code = 200 and not p.got ? e.key group by p.key) n
where n.key = t.key;
select e.key as step, count(*) as sent, count(*) filter (where t.got ? e.key) as came,
  string_agg(case when not t.got ? e.key then t.key || ': ' || coalesce(r.status_code::text || ' ' || left(r.content, 90), r.error_msg, 'still writing') end, '; ' order by t.key) as rest
from public.test_marks t cross join lateral jsonb_each_text(t.req) e left join net._http_response r on r.id = e.value::bigint group by e.key order by e.key;

-- 4. The descriptions. Batches 1 to ${batches}, one at a time, each inside five minutes of the last, so that they read what the first one put in the API's cache.
${fire('plan', 't.said', 180000, `where t.batch = 1 and t.got ? 'wish' and not t.req ? 'plan';`)}

-- 5. Save what this gives to a file, and run  node scripts/plan-mark.mjs score THE-FILE  (with the same WISHES, WISH1 and WISH2). It gives the SQL
--    that sends back, once, what was refused. After that: 3, this again, and the score is the mark.
select string_agg(t.key || ' ' || e.key || ' ' || translate(encode(convert_to(e.value, 'UTF8'), 'base64'), E'\\n', ''), ' ' order by t.key, e.key)
from public.test_marks t cross join lateral jsonb_each_text(t.got) e where e.key in ('plan', 'back');

-- 6. What it cost, for the report.
select count(*) as calls, count(*) filter (where not c.ok) as failed, round(avg(c.ms) / 1000.0, 1) as secs, round(max(c.ms) / 1000.0, 1) as slowest, round(sum(c.cost_usd)::numeric, 2) as usd
from public.ai_calls c where c.device like 'mark-%' and c.at > now() - interval '3 days';

-- 7. When the marks are written down: the wishes go. A drop waits for Julian's yes, so empty it instead.
delete from public.test_marks where key <> '';`;
}

function score(text) {
  const OK = new Set(words(process.env.OK));
  const by = new Map(ALL.map((w) => [w.key, w]));
  const got = new Map();
  for (const [, key, step, coded] of text.matchAll(/\b([a-z]-\d+) (plan|back) ([A-Za-z0-9+/]{16,}=*)/g)) got.set(key, { ...got.get(key), [step]: Buffer.from(coded, 'base64').toString('utf8') });
  const again = [];
  const res = new Map();
  for (const w of ALL) {
    const g = got.get(w.key);
    if (!g?.plan) { res.set(w.key, { ok: false, why: 'NO ANSWER' }); continue; }
    const first = markOf(g.plan, w);
    let best = first;
    if (g.back) { const second = markOf(g.back, w); if (second.ok || first.refused) best = { ...second, second: true }; }
    else if (first.refused || first.back) again.push([w.key, String(first.back || first.why).slice(0, 1200)]);
    if (best.read && OK.has(w.key)) best = { ...best, ok: true, named: true };
    res.set(w.key, best);
  }
  for (const key of got.keys()) if (!by.has(key)) console.log(`  ? ${key} is not one of these wishes: are WISHES, WISH1 and WISH2 the ones it was run with?`);
  for (const [key, m] of res) if (!m.ok && !m.read) console.log(`  not usable  ${key}  ${m.why.slice(0, 220)}`);
  const read = [...res].filter(([, m]) => m.read && !m.named);
  if (read.length) console.log(`\nTO READ (${read.length}): a word of the wish is nowhere in the app. Look, and name the ones where nothing is missing in OK.`);
  for (const [key, m] of read) console.log(`  ${key}  "${by.get(key).typed.slice(0, 70)}": ${m.why}${m.left ? ` (it says it left out: ${m.left})` : ''}`);
  if (again.length) console.log(`\n-- Refused, or with a part left out: sent back once with the reason, as the phone does. About ${usd(again.length * 0.05)}. Then pieces 3 and 5 again.\n${fire('back', `t.said || jsonb_build_object('back', jsonb_build_object('text', t.got ->> 'plan', 'why', w.why))`, 180000, `from (values ${again.map(([key, why]) => `('${key}', ${quoted(why)})`).join(', ')}) as w (key, why)\nwhere w.key = t.key and not t.req ? 'back';`)}`);
  let good = true;
  const line = (ok, t) => ((good &&= ok), console.log(`${ok ? 'pass' : 'FAIL'}  ${t}`));
  console.log('');
  const n = ours.filter((w) => res.get(w.key).ok).length;
  line(ours.length > 0 && n * 100 >= MARK * ours.length, `test wishes with no ready-made app: ${n} of ${ours.length} usable, ${Math.ceil((MARK * ours.length) / 100)} needed`);
  for (const t of THREE) {
    const mine = named.filter((w) => w.key.startsWith(t.id + '-'));
    const k = mine.filter((w) => res.get(w.key).ok).length;
    line(mine.length === TIMES && k === TIMES, t.typed ? `"${t.typed}": ${k} of ${TIMES}, ${TIMES} needed` : `the wish ${t.id === 'a' ? 'WISH1' : 'WISH2'} was not given`);
  }
  const named1 = [...res].filter(([, m]) => m.named).map(([key]) => key);
  if (named1.length) console.log(`      (read by somebody and let through: ${named1.join(', ')})`);
  console.log(good ? '\nEvery mark is met.' : again.length ? '\nNot yet: send back what was refused first.' : '\nNot every mark is met.');
  return good;
}

/* ---------- */

if (mode === 'run' || mode === 'score') {
  const without = [!ours.length && 'WISHES (the folder of the test wishes)', !process.env.WISH1 && 'WISH1', !process.env.WISH2 && 'WISH2'].filter(Boolean);
  if (without.length) { console.log(`Give it ${without.join(', ')} first: the top of this file says how.`); await done(1); }
}
if (mode === 'run') console.log(sql());
else if (mode === 'score') {
  if (!process.argv[3] || !existsSync(process.argv[3])) { console.log('Which file? node scripts/plan-mark.mjs score FILE'); await done(1); }
  await done(score(readFileSync(process.argv[3], 'utf8')) ? 0 : 1);
} else if (mode === 'self') {
  const one = (f) => readFileSync(at(`kit/plan/closed/${f}.json`), 'utf8');
  const change = (f, fn) => { const o = JSON.parse(one(f)); fn(o); return JSON.stringify(o); };
  const week = { typed: THIRD, need: ['part:plan', 'moves'] };
  const wish = (typed, ...need) => ({ typed, need });
  const cases = [
    ['a week that moves what was missed', one('week'), week, true], ['the same, where it stays', change('week', (o) => (o.screens[0].blocks[0].missed = 'stay')), week, false], ['a week with no such part', one('meals'), week, false],
    ['save for christmas presents for three children', one('christmas'), wish('save for christmas and share it between the children', 'children'), true], ['a formula in it', change('christmas', (o) => (o.nums.x1 = 'sum(payins, amount)')), wish('christmas savings'), false], ['cut off half way', one('sleep').slice(0, 2000), wish('sleep'), false], ['the AI said no', '<!--declined:not yet-->', wish('chess'), false],
    ['nothing can be saved in it', change('birds', (o) => { o.screens = [{ id: 'one', title: 'x', lead: [{ big: '{life}' }], blocks: [{ list: 'sightings', add: false }] }]; delete o.lists.birds.page; }), wish('birds'), false],
    ['a part was dropped and nothing says so', change('sleep', (o) => o.screens[0].blocks.push({ chart: 'nothere' })), wish('sleep'), false], ['a setting that means nothing was dropped', change('sleep', (o) => (o.screens[0].blocks[0].sparkle = true)), wish('sleep'), false],
    ['asked for a barcode, and it is nowhere', one('meals'), wish('dinners with a barcode scanner'), false], ['asked for one, and it says so', '<!--say {"left":"We left out the barcode scanner."}-->\n' + one('meals'), wish('dinners with a barcode scanner'), true], ['a word the lead needs is not there', one('meals'), wish('dinners', 'allergies'), false],
  ];
  let bad = 0;
  for (const [what, answer, w, want] of cases) { const m = markOf(answer, w); if (m.ok !== want) { bad += 1; console.log(`  - ${what}: ${m.ok ? 'usable' : `not usable (${m.why})`}, and it should be the other way`); } }
  for (const f of readdirSync(at('kit/plan/closed'))) { const m = markOf(one(f.slice(0, -5)), wish('')); if (!m.ok) { bad += 1; console.log(`  - ${f}: ${m.why}`); } }
  console.log(`plan mark, the scoring itself: ${cases.length + readdirSync(at('kit/plan/closed')).length} answers, ${bad} marked wrongly`);
  await done(bad ? 1 : 0);
} else {
  console.log(`${every.length} test wishes are ordinary ones to build. Our own apps answer ${every.length - ours.length} of them; the other ${ours.length} are for this mark.`);
  if (!every.length) console.log('(Set WISHES to their folder: they are kept out of this repository, which is public.)');
  if (process.env.SHOW) for (const w of ours) console.log(`  ${w.key}  ${w.typed}`);
  for (const t of THREE) console.log(`  ${TIMES} times: ${t.typed ? `"${t.typed}"${t.need.length ? `, which needs ${t.need.join(', ')}` : ''}` : `(give it ${t.id === 'a' ? 'WISH1' : 'WISH2'})`}`);
  console.log(`Cost: about ${usd(costOf(ALL))} for ${ALL.length} descriptions, and at most ${usd(ALL.length * 0.05)} more if every one had to go back once. Nothing has been sent.`);
}
await done(0);
