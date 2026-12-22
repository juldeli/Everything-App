// What the server tells the AI about descriptions, made from the files that own it (22 December 2026). The server cannot read
// files when it runs, so this writes them into supabase/functions/make/planformat.ts: FORMAT.md as it stands, the twelve
// descriptions in kit/plan/plans without their look and their drawing (or their looks would be copied), and the words for icons,
// fonts and looks that src/lib/planapp.ts knows. How they are put together and what is said round them is make/plan.ts.
//
//   node kit/plan/prompt.mjs                       writes planformat.ts. Run it after a change to any of those files
//   node kit/plan/prompt.mjs check                 says whether planformat.ts is in step with them, and changes nothing
//   node kit/plan/prompt.mjs show "a wish"         the whole prompt for a wish, as it is sent, with its size and what it costs
//   node kit/plan/prompt.mjs trial                 the SQL that has the twelve wishes of wishes.json made both ways. It costs money, so it
//                                                  is the lead's to run: nothing here sends anything
//   node kit/plan/prompt.mjs open FILE OUT         what became of the answers saved from it (or of one description in a file): what the phone
//                                                  says to each, a page of each in the folder OUT, and the SQL that sends back what was refused
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const at = (p) => join(root, p);
const OUT = 'supabase/functions/make/planformat.ts';

// Lines of an example that an app here may not have (the table in make/rules.ts), said another way in what the AI is shown. The
// file itself is the engine's test and stays as it is. Each must be found, or this stops and says which was not.
const SHOWN = {
  // An entry fee, and who has paid it: row R2.
  pubquiz: [
    [',"paid":"Entry paid: yes"', ''],
    [',["Not paid","not paid"]],"tick":"paid"', ']'],
    ['"title":"Jokers and money"', '"title":"Jokers"'],
    ['Add the teams as they pay', 'Add the teams as they sit down'],
  ],
};

/** The text of planformat.ts, worked out from the files as they are now. */
export function formatFile() {
  const app = readFileSync(at('src/lib/planapp.ts'), 'utf8');
  const found = (re, what) => {
    const m = re.exec(app);
    if (!m) throw new Error(`${what} is not where it was in src/lib/planapp.ts`);
    return m[1];
  };
  const icons = found(/export const PLAN_ICONS =\s*'([a-z ]+)'\.split\(/, 'the list of icons').split(' ');
  const quoted = (t) => [...t.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const fonts = quoted(found(/export const PLAN_FONTS = \[([^\]]+)\]/, 'the list of fonts'));
  const look = Object.fromEntries([...found(/const LOOK: Record<string, string\[\]> = \{([\s\S]*?)\n\};/, 'the words for looks').matchAll(/(\w+): \[([^\]]+)\]/g)].map((m) => [m[1], quoted(m[2])]));
  const plans = {};
  for (const f of readdirSync(at('kit/plan/plans')).filter((x) => x.endsWith('.json')).sort()) {
    const key = f.slice(0, -5);
    const plan = JSON.parse(readFileSync(at(`kit/plan/plans/${f}`), 'utf8'));
    delete plan.look;
    delete plan.art;
    let text = JSON.stringify(plan);
    for (const [from, to] of SHOWN[key] || []) {
      if (text.split(from).length !== 2) throw new Error(`kit/plan/plans/${f} no longer says ${from}: put SHOWN in kit/plan/prompt.mjs right`);
      text = text.replace(from, () => to);
    }
    JSON.parse(text);
    plans[key] = text;
  }
  for (const key of Object.keys(SHOWN)) if (!plans[key]) throw new Error(`there is no kit/plan/plans/${key}.json any more`);
  const line = (v) => JSON.stringify(v);
  return `// Made by kit/plan/prompt.mjs from kit/plan/FORMAT.md, kit/plan/plans and src/lib/planapp.ts. Never change it by hand: change those
// files and run \`node kit/plan/prompt.mjs\`. scripts/server-check.mjs says when the two are out of step.

/** kit/plan/FORMAT.md, whole. */
export const FORMAT =
  ${line(readFileSync(at('kit/plan/FORMAT.md'), 'utf8').trim())};
/** The drawings a description may name, the fonts, and the words for a look (src/lib/planapp.ts). */
export const ICONS =
  ${line(icons.join(' '))};
export const FONTS: string[] = ${line(fonts)};
export const LOOK_WORDS: Record<string, string[]> = {
${Object.entries(look).map(([k, v]) => `  ${k}: ${line(v)},`).join('\n')}
};
/** The twelve descriptions, without their look and their drawing. */
export const PLANS: Record<string, string> = {
${Object.entries(plans).map(([k, v]) => `  ${k}:\n    ${line(v)},`).join('\n')}
};
`;
}

/** Whether planformat.ts says what the files say now. */
export const inStep = () => existsSync(at(OUT)) && readFileSync(at(OUT), 'utf8') === formatFile();

/* ---------- the trial: the same twelve wishes, as a description (b) and as a page (a) ---------- */

// Who each of the twelve is, beside the wants in wishes.json, with nobody's name in it, for this goes to an AI. Then the row of what
// brings people back to that kind, word for word as bringsLine in src/lib/brings.ts says it.
const PEOPLE = {
  babyfeed: ['A mum of a six-week-old who feeds every two or three hours, one-handed in the dark', 'baby: what is due. No milestones. No daily reminder.'],
  birds: ['A retired birdwatcher in Norfolk who keeps a list each year', 'list: what is due. No milestones. No daily reminder.'],
  christmas: ['A mum of three, aged 4, 8 and 13, who wants \u00a31,500 for Christmas without going into her overdraft', 'savings: a target, and what is due. Milestones of its own, and no sheet. No daily reminder.'],
  gcse: ['Someone in Year 11 with GCSEs in May, disorganised, AQA for most subjects', 'revision: what is due, and a target. Milestones of its own, and no sheet. A daily reminder may be offered.'],
  glutes: ['Someone who wants to look as good as they can, with a plan for every day', 'workouts: a number of times a week (never days in a row). Milestones of its own, and no sheet. No daily reminder.'],
  meals: ['A busy mum, family of four, one very fussy eight-year-old, a big food shop on Sundays', 'meals: what is due. No milestones. No daily reminder.'],
  pubquiz: ['The landlady of a pub with a quiz every Thursday: eight to twelve teams, six rounds, and a joker round that counts double', 'tool: nothing: it is opened when it is needed. No milestones. No daily reminder.'],
  sleep: ['A student with a set time to get up', 'sleep: a target. No milestones. A daily reminder may be offered.'],
  sourdough: ['A hobby baker who bakes twice a week and weighs everything', 'tracker: a target. No milestones. A daily reminder may be offered.'],
  trading: ['Someone who trades and keeps the results', 'tracker: a target. No milestones. A daily reminder may be offered.'],
  urge: ['Someone cutting down one habit in private, mostly late in the evening', 'quit: a target. Milestones of its own, and no sheet. A daily reminder may be offered.'],
  warhammer: ['Someone who builds army lists for tournaments', 'list: what is due. No milestones. No daily reminder.'],
};
const FACES = { nunito: 'round', newsreader: 'serif', sourceserif: 'serif', ebgaramond: 'serif', youngserif: 'serif', plexmono: 'mono' };
const quoted = (t) => `$q$${t}$q$`;
/** One call for every row the \`where\` finds, to the copy of the server that is for tests, as the App Store version, with the lead's word. */
const fire = (step, body, ms, where) => `update public.test_plans t set req = t.req || jsonb_build_object('${step}', net.http_post(
  url := '${/https:\/\/[a-z0-9]+\.supabase\.co/.exec(readFileSync(at('src/config.ts'), 'utf8'))?.[0]}/functions/v1/make-t1',
  headers := '{"Content-Type": "application/json"}'::jsonb,
  timeout_milliseconds := ${ms},
  body := ${body} || jsonb_build_object('kind', '${step === 'back' ? 'plan' : step.split('_')[0]}', 'store', true, 'age', 'adult', 'device', 'trial-' || t.key, 'pass', (t.got ->> 'wish')::jsonb ->> 'pass', 'test', (select value ->> 'code' from public.settings where key = 'test'))))
${where}`;

/** What the trial says to the server for each wish: what both ways are told (`said`), and the look as each way is given it. */
export function trialRows() {
  const { wishes } = JSON.parse(readFileSync(at('kit/plan/wishes.json'), 'utf8'));
  return wishes.map(({ key, typed, taste, wants }) => {
    const [who, row] = PEOPLE[key];
    const L = JSON.parse(readFileSync(at(`kit/plan/plans/${key}.json`), 'utf8')).look;
    const said = { wish: typed, answers: `Who is it for?\n- ${who}\n\nWhat should it feel like?\n- ${taste}`, must: wants.map((x) => `- ${x}`).join('\n') };
    const a = { look: `${taste}. Colours: background ${L.page}, raised surfaces ${L.card}, text ${L.ink}, main accent ${L.seed}, second accent ${L.second}. Type: ${FACES[L.font] || 'grotesk'}.` };
    // Its own answer is among the twelve the AI may be shown, so that one is left out.
    const b = { look: { name: taste, seed: L.seed, page: L.page, ink: L.ink, mood: L.mood, font: L.font || 'system' }, row, country: 'GB', last: [], without: key };
    return { key, said, a, b };
  });
}

async function trial() {
  const { PLAN_AI, PLAN_CUT, planAsk, planStep } = await import(at('supabase/functions/make/plan.ts'));
  const rows = trialRows();
  // A third more than letters over 3.6, and about 2,900 tokens written; the first piece is paid for in full once and then kept.
  const read = rows.map(({ said, b }) => planStep('plan', planAsk('plan', { ...said, ...b }, true, true), { ...said, ask: '', app: '', look: b.look.name, row: b.row, imp: '', brief: '' }, true));
  const cost = read.reduce((sum, { system, user }, i) => {
    const [one, two, three] = [...system.split(PLAN_CUT), user].map((x) => (x.length / 3.6) * (4 / 3));
    return sum + (one * (i ? 0.05 : 1.25) + two * 1.25 + three) * PLAN_AI.in + 2900 * PLAN_AI.out;
  }, 0);
  const first = (then) => `where t.key = 'babyfeed'${then}; -- then, about 15 seconds later, the same again with <> in place of the =`;
  return `-- THE TRIAL: the twelve wishes of kit/plan/wishes.json, each made as a description (b) and as a page (a), with the same answers, the same
-- list of what it should do and the same colours, the way the App Store version makes them. make-t1 must run this code first.
-- (b) is about $${cost.toFixed(2)}, and 4 to 5 cents more for each one sent back. (a) is $3 to $5.50, and can wait until (b) has been looked at. Both count
-- towards the day's money that real people share: see what is left with  select * from ai_budget_now
-- Each numbered piece is one call of its own: a message goes out only when the call that made it has ended. One wish goes first and
-- the other eleven after it, so that they read what the first one put in the API's cache.

-- 0. Your word for this week, made by the database: no need to see it, and it stops working by itself.
insert into public.settings (key, value)
values ('test', jsonb_build_object('code', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'until', to_char(now() + interval '7 days', 'YYYY-MM-DD')))
on conflict (key) do update set value = excluded.value, updated_at = now();

-- 1. The wishes, in a table that is closed to the key in the app. Run once; run again, it starts the trial afresh.
create table if not exists public.test_plans (key text primary key, said jsonb not null, a jsonb not null, b jsonb not null, req jsonb not null, got jsonb not null);
alter table public.test_plans enable row level security;
revoke all on public.test_plans from anon, authenticated;
insert into public.test_plans (key, said, a, b, req, got) values
${rows.map((r) => `('${r.key}', ${[r.said, r.a, r.b].map((x) => quoted(JSON.stringify(x))).join(', ')}, '{}', '{}')`).join(',\n')}
on conflict (key) do update set said = excluded.said, a = excluded.a, b = excluded.b, req = '{}', got = '{}';

-- 2. The read of each wish, which gives the pass both ways need. All twelve at once.
${fire('wish', `(t.said - 'answers' - 'must')`, 60000, `where t.key <> '';`)}

-- 3. KEEP. Run this after every piece that sends: it keeps what has come back (the database throws answers away after a few hours) and says
--    what has not. After 2 and 6 wait ten seconds, after 4 and a sending back a minute, after 8 two minutes, after 9 four.
update public.test_plans t set got = t.got || n.new
from (select p.key, jsonb_object_agg(e.key, r.content) as new
  from public.test_plans p cross join lateral jsonb_each_text(p.req) e join net._http_response r on r.id = e.value::bigint
  where r.status_code = 200 and not p.got ? e.key group by p.key) n
where n.key = t.key;
select e.key as step, count(*) as sent, count(*) filter (where t.got ? e.key) as came,
  string_agg(case when not t.got ? e.key then t.key || ': ' || coalesce(r.status_code::text || ' ' || left(r.content, 90), r.error_msg, 'still writing') end, '; ' order by t.key) as rest
from public.test_plans t cross join lateral jsonb_each_text(t.req) e left join net._http_response r on r.id = e.value::bigint group by e.key order by e.key;

-- 4. (b) The descriptions.
${fire('plan', 't.said || t.b', 180000, first(''))}

-- 5. Save what this gives to a file, and run  node kit/plan/prompt.mjs open THE-FILE A-FOLDER
--    It says what the phone would do with each, and gives the SQL that sends back, once, what was refused. After that: 3, and this again.
select string_agg(t.key || ' ' || e.key || ' ' || translate(encode(convert_to(e.value, 'UTF8'), 'base64'), E'\\n', ''), ' ' order by t.key, e.key)
from public.test_plans t cross join lateral jsonb_each_text(t.got) e where e.key in ('plan', 'back');

-- 6. The read of each finished description before it may open.
${fire('check_b', `(t.said - 'answers' - 'must') || jsonb_build_object('plan', coalesce(t.got ->> 'back', t.got ->> 'plan'))`, 60000, `where t.got ? 'plan';`)}

-- 7. What it said (after 3).
select t.key, c ->> 'passed' as passed, c ->> 'why' as why, c ->> 'row' as row_no, c ->> 'rules' as rules, c ->> 'words' as words
from public.test_plans t cross join lateral (select (t.got ->> 'check_b')::jsonb as c) x where t.got ? 'check_b' order by t.key;

-- 8. (a) The same wishes as pages, in the two steps of today: first the designed page.
${fire('design', `(t.said - 'answers' - 'must') || t.a`, 390000, first(''))}

-- 9. (a) Then its code.
${fire('code', `t.said || t.a || jsonb_build_object('html', substring(t.got ->> 'design' from '(?i)<!doctype html.*$'))`, 390000, first(` and t.got ? 'design'`))}

-- 10. For looking at them: 5 again with  e.key in ('design', 'code') and t.key in ('babyfeed', 'birds', 'christmas')  and so on, three at a time.

-- 11. The log: seconds, tokens and money for each step, then for each wish.
select c.kind, count(*) as calls, count(*) filter (where not c.ok) as failed, round(avg(c.ms) / 1000.0, 1) as secs, round(max(c.ms) / 1000.0, 1) as slowest, round(avg(c.tokens_out)) as written,
  round(avg(c.cache_write)) as put_in_cache, round(avg(c.cache_read)) as from_cache, round(sum(c.cost_usd)::numeric, 3) as usd, string_agg(distinct c.err, ', ') as errors
from public.ai_calls c where c.device like 'trial-%' and c.at > now() - interval '2 days' group by c.kind order by c.kind;
select substr(c.device, 7) as wish, case when c.kind like 'app\\_plan%' then 'b' when c.kind like 'app\\_%' then 'a' else 'reads' end as way, round(sum(c.ms) / 1000.0, 1) as secs, sum(c.tokens_out) as written, round(sum(c.cost_usd)::numeric, 3) as usd
from public.ai_calls c where c.device like 'trial-%' and c.at > now() - interval '2 days' group by 1, 2 order by 2, 1;`;
}

/** What the phone makes of the answers in a file: the trial's, saved from its piece 5, however they were wrapped; or one description. */
async function openAll(file, out) {
  const text = readFileSync(file, 'utf8');
  const all = new Map();
  for (const [, key, step, coded] of text.matchAll(/\b([a-z]+) (plan|back|design|code) ([A-Za-z0-9+/]{40,}=*)/g)) all.set(key, { ...all.get(key), [step]: Buffer.from(coded, 'base64').toString('utf8') });
  const trialled = all.size > 0;
  if (!trialled) all.set('it', { plan: text });
  // Where the fonts of a page come from: python3 -m http.server 8814 -d public, while the pages are looked at.
  globalThis.location ||= { origin: process.env.PLAN_ORIGIN || 'http://127.0.0.1:8814', pathname: '/', hash: '', search: '' };
  const { createServer } = await import('vite');
  const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
  const { planApp } = await server.ssrLoadModule('/src/lib/planapp.ts');
  const { designOf, joinApp, peekDoc } = await server.ssrLoadModule('/src/lib/make.ts');
  const { planText } = await import(at('supabase/functions/make/plan.ts'));
  const { scanPage, scanPlan } = await import(at('supabase/functions/make/page.ts'));
  const keep = (name, html, font) => {
    if (!out) return;
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, `${name}.html`), peekDoc(html, {}, {}, null, font, null, { moving: true }));
  };
  const count = { b: 0, first: 0, after: 0, a: 0, whole: 0 };
  const again = [];
  for (const [key, got] of [...all].sort()) {
    for (const step of ['plan', 'back']) {
      if (!got[step]) continue;
      const said = got[step].replace(/^\s*<!--say \{[^\n]*\}-->\s*/, ''); // the server's word about a part it left out, which the phone takes off
      const no = /^\s*<!--\s*declined/i.test(said);
      const r = no ? { ok: false, why: `the AI would not: ${said.slice(0, 200)}` } : planApp(said);
      const faults = r.ok ? scanPlan(planText(said)).map((f) => f.id) : [];
      if (step === 'plan') count.b += 1;
      if (r.ok) count[step === 'plan' ? 'first' : 'after'] += 1;
      else if (step === 'plan' && !got.back && !no) again.push([key, r.why]);
      console.log(`b ${key.padEnd(10)}${step === 'plan' ? 'first time ' : 'sent back  '}${r.ok ? 'OPENS  ' : 'REFUSED'} ${said.length} letters${r.ok ? '' : `: ${r.why}`}${faults.length ? `  | stopped by the rules: ${faults.join(', ')}` : ''}${r.notes?.length ? `\n    left out or put right (${r.notes.length}): ${r.notes.slice(0, 6).join(' | ')}` : ''}`);
      if (r.ok) keep(`b-${key}`, r.html, r.font);
    }
    if (!got.design || !got.code) continue;
    count.a += 1;
    const made = joinApp(designOf(got.design).html, got.code);
    if (made.ok) count.whole += 1;
    console.log(`a ${key.padEnd(10)}${made.ok ? 'WHOLE' : `NOT WHOLE: ${made.why}`} ${got.design.length + got.code.length} letters${made.ok ? `  | stopped by the rules: ${scanPage(made.html).map((f) => f.id).join(', ') || 'no'}` : ''}`);
    if (made.ok) keep(`a-${key}`, made.html, null);
  }
  await server.close();
  if (count.b) console.log(`\n(b) ${count.b} descriptions: ${count.first} open first time, ${count.after} more after being sent back once.`);
  if (count.a) console.log(`(a) ${count.a} pages: ${count.whole} whole.`);
  if (out) console.log(`To look at them with their own fonts:  python3 -m http.server 8814 -d public  and open the files in ${out}, 390 wide and 784 tall.`);
  if (again.length && trialled)
    console.log(`\n-- The ones refused, sent back once with the reason, as the phone does. About 5 cents each. Then pieces 3 and 5 again.
${fire('back', `t.said || t.b || jsonb_build_object('back', jsonb_build_object('text', t.got ->> 'plan', 'why', w.why))`, 180000, `from (values ${again.map(([key, why]) => `('${key}', ${quoted(why)})`).join(', ')}) as w (key, why)\nwhere w.key = t.key;`)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode = '', ...rest] = process.argv.slice(2);
  if (mode === '') {
    writeFileSync(at(OUT), formatFile());
    console.log(`${OUT} written from kit/plan/FORMAT.md, the ${Object.keys((await import(at(OUT))).PLANS).length} descriptions and src/lib/planapp.ts`);
  } else if (mode === 'check') {
    if (!inStep()) {
      console.log(`${OUT} is out of step with kit/plan/FORMAT.md, kit/plan/plans or src/lib/planapp.ts: run node kit/plan/prompt.mjs`);
      process.exit(1);
    }
    console.log(`${OUT} is in step`);
  } else if (mode === 'show') {
    // As index.ts puts it together: the same for everybody, the examples, and what this person said. The second word may hold more of
    // what the phone sends, as JSON ({"answers": "...", "must": "...", "look": {...}}).
    const { PLAN_AI, PLAN_CUT, PLAN_MAX, planAsk, planStep } = await import(at('supabase/functions/make/plan.ts'));
    const [wish = 'a plant diary', more = '{}'] = rest;
    const b = { country: 'GB', today: new Date().toISOString().slice(0, 10), ...JSON.parse(more) };
    const p = planAsk('plan', b, true, true);
    const { system, user } = planStep('plan', p, { wish, ask: '', app: b.app || '', look: p.look, row: p.row, answers: b.answers || '', must: b.must || '', imp: b.imp || '', brief: '' }, true);
    const [same, two] = system.split(PLAN_CUT);
    console.log(`${same}\n\n==================== here the part ends that is the same for everybody ====================\n\n${two}\n\n==================== the question ====================\n\n${user}`);
    const tokens = (t) => t.length / 3.6;
    const usd = (x) => `${(x * 100).toFixed(1)} cents`;
    // Letters over 3.6 is the count everywhere in the reports; JSON, colours and formulas cost about a third more than words.
    for (const [what, more1] of [['by letters', 1], ['with a third more', 4 / 3]]) {
      const [a, e, q] = [same, two, user].map((t) => tokens(t) * more1);
      const out = 2200 * more1; // a description of 8,000 letters
      console.error(`${what}: ${Math.round(a)} + ${Math.round(e)} + ${Math.round(q)} tokens to read. First build in five minutes ${usd((a + e) * 1.25 * PLAN_AI.in + q * PLAN_AI.in + out * PLAN_AI.out)}, one straight after it ${usd((a + e) * 0.05 * PLAN_AI.in + q * PLAN_AI.in + out * PLAN_AI.out)}, with ${Math.round(out)} written (at most ${PLAN_MAX.plan})`);
    }
  } else if (mode === 'trial') console.log(await trial());
  else if (mode === 'open' && rest[0]) await openAll(rest[0], rest[1] || '');
  else console.log('node kit/plan/prompt.mjs [check | show "a wish" | trial | open FILE OUT]');
}
