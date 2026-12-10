// The real-AI check this branch needs before it ships (see "Not built yet" in CLAUDE.md).
// The walk tests these features against a stand-in server. This is the other half: what the real
// Haiku does with them. About six calls.
//
//   node scripts/next-check.mjs bodies            prints the requests to send, as JSON (add "code" in SQL)
//   node scripts/next-check.mjs read replies.json reads [{ "name": ..., "plan": ... }] and says what passed
//
// Sending: this machine cannot reach Supabase, so post each body from SQL with net.http_post to the
// function under test, and collect net._http_response in a later call.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
let failed = 0;
try {
  const { defById, lookSteps, makeTool, resolve } = await server.ssrLoadModule('/src/recipe/catalog.ts');
  const { carry, cleanPlan, rawOfCfg } = await server.ssrLoadModule('/src/recipe/plan.ts');

  // A sleep log as a person would make it: the first answer to every question, the first two where several can be picked.
  const def = defById('sleep');
  const c = { a: {}, o: {} };
  for (const st of [...def.steps, ...lookSteps(def)]) {
    if (st.when && !st.when(c)) continue;
    const opts = resolve(st.opts, c);
    if (!opts.length) continue;
    c.a[st.id] = st.type === 'many' ? opts.slice(0, 2).map((o) => o.id) : opts[0].id;
  }
  const made = makeTool(def, c);
  if (!made.ok) throw new Error('the sleep log did not build: ' + made.why);
  const had = rawOfCfg(made.tool.cfg, made.tool.name);

  const asks = [
    { name: 'fix-sleep', body: { kind: 'fix', wish: made.tool.name, change: 'also note if i had caffeine', plan: had.raw } },
    { name: 'sent', body: { kind: 'plan', wish: 'habit tracker for reading' } },
    { name: 'not', body: { kind: 'plan', wish: 'habit tracker for reading', not: 'habits' } },
    { name: 'last', body: { kind: 'plan', wish: 'last weight on each lift' } },
    { name: 'weekday', body: { kind: 'plan', wish: 'which days of the week i train' } },
    { name: 'dates', body: { kind: 'plan', wish: 'my exam dates' } },
    { name: 'deadlines', body: { kind: 'plan', wish: 'coursework deadlines' } },
    { name: 'fix-hours', body: { kind: 'fix', wish: 'Hours worked', change: 'show which day of the week i work most', plan: rawOfCfg(makeToolOf('hours').cfg, 'Hours worked').raw } },
  ];
  function makeToolOf(id) {
    const d = defById(id);
    const cc = { a: {}, o: {} };
    for (const st of [...d.steps, ...lookSteps(d)]) {
      if (st.when && !st.when(cc)) continue;
      const opts = resolve(st.opts, cc);
      if (opts.length) cc.a[st.id] = st.type === 'many' ? opts.slice(0, 2).map((o) => o.id) : opts[0].id;
    }
    const m = makeTool(d, cc);
    if (!m.ok) throw new Error(`the ${id} log did not build: ${m.why}`);
    return m.tool;
  }

  if (process.argv[2] === 'bodies') console.log(JSON.stringify(asks.map((a) => ({ name: a.name, body: { ...a.body, device: 'next-check' } }))));
  else if (process.argv[2] === 'read') {
    const got = new Map(JSON.parse(readFileSync(process.argv[3], 'utf8')).map((r) => [r.name, r.plan]));
    const say = (name, ok, text) => {
      if (!ok) failed += 1;
      console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: ${text}`);
    };
    const views = (plan) => plan.views.map((v) => v.view || v);
    {
      const raw = got.get('fix-sleep');
      const plan = raw && raw.kind === 'log' ? cleanPlan(carry(had, raw), made.tool.name, true) : null;
      const kept = plan ? had.fields.filter((f) => plan.fields.some((g) => g.id === f.id && g.t === f.t)).length : 0;
      const added = plan ? plan.fields.filter((f) => !had.fields.some((g) => g.id === f.id)) : [];
      say('a built-in sleep log, asked to also note caffeine', !!plan && kept === had.fields.length && added.some((f) => /caffeine|coffee/i.test(f.label)), plan ? `kept ${kept} of ${had.fields.length} questions, added ${added.map((f) => `"${f.label}"`).join(', ') || 'nothing'}, ${plan.questions.length} questions of its own, says "${raw.say || ''}"` : `came back as ${raw?.kind || 'nothing'} and did not survive`);
    }
    {
      const raw = got.get('sent');
      console.log(`note  "habit tracker for reading" on its own came back as: ${raw?.kind}${raw?.kind === 'known' ? ' ' + raw.def : ''}`);
      const again = got.get('not');
      const plan = again && again.kind === 'log' ? cleanPlan(again, 'habit tracker for reading') : null;
      say('the same wish after "Build mine" (not: habits)', !!plan, plan ? `a log with ${plan.fields.length} questions and ${plan.views.length} blocks, says "${again.say || ''}"` : `came back as ${again?.kind || 'nothing'}${again?.kind === 'known' ? ' ' + again.def : ''}`);
    }
    {
      const raw = got.get('last');
      const plan = raw && raw.kind === 'log' ? cleanPlan(raw, 'last weight on each lift') : null;
      const hit = plan ? views(plan).find((v) => v.v === 'top' && v.fn === 'last') : null;
      say('"last weight on each lift"', !!hit, plan ? (hit ? `a table "${hit.label}" of the latest number for each answer` : `no table of latest numbers: ${views(plan).map((v) => `${v.v}${v.fn ? ':' + v.fn : v.calc?.fn ? ':' + v.calc.fn : ''}`).join(', ')}`) : `came back as ${raw?.kind || 'nothing'}`);
    }
    {
      const raw = got.get('weekday');
      const plan = raw && raw.kind === 'log' ? cleanPlan(raw, 'which days of the week i train') : null;
      const hit = plan ? views(plan).find((v) => v.v === 'trend' && v.by === 'weekday') : null;
      say('"which days of the week i train"', !!hit, plan ? (hit ? `a chart "${hit.label}" by day of the week` : `no chart by day of the week: ${views(plan).map((v) => `${v.v}${v.by ? ':' + v.by : ''}`).join(', ')}`) : `came back as ${raw?.kind || 'nothing'}`);
    }
    for (const [key, wish] of [['dates', 'my exam dates'], ['deadlines', 'coursework deadlines']]) {
      // Only on a branch whose server knows about dates of their own (dates-in-logs).
      if (!got.has(key)) continue;
      const raw = got.get(key);
      const plan = raw && raw.kind === 'log' ? cleanPlan(raw, wish) : null;
      const day = plan?.fields.find((f) => f.t === 'date');
      const until = plan ? views(plan).find((v) => v.calc?.fn === 'until') : null;
      const ordered = plan ? views(plan).find((v) => v.v === 'list' && v.by === day?.id) : null;
      say(`"${wish}"`, !!day && !!until && !!ordered, plan ? `${day ? `asks "${day.label}"` : 'no date question'}, ${until ? `counts down ("${until.label}")` : 'no countdown'}, ${ordered ? `lists them in date order ("${ordered.label}")` : 'no list in date order'}` : `came back as ${raw?.kind || 'nothing'}${raw?.kind === 'known' ? ' ' + raw.def : ''}`);
    }
    {
      const raw = got.get('fix-hours');
      const hadHours = rawOfCfg(makeToolOf('hours').cfg, 'Hours worked');
      const plan = raw && raw.kind === 'log' ? cleanPlan(carry(hadHours, raw), 'Hours worked', true) : null;
      const kept = plan ? hadHours.fields.filter((f) => plan.fields.some((g) => g.id === f.id && g.t === f.t)).length : 0;
      const hit = plan ? views(plan).find((v) => v.v === 'trend' && v.by === 'weekday') : null;
      say('a built-in hours log, asked which day of the week they work most', !!plan && kept === hadHours.fields.length && !!hit, plan ? `kept ${kept} of ${hadHours.fields.length} questions, ${hit ? `added the chart "${hit.label}"` : 'no chart by day of the week'}` : `came back as ${raw?.kind || 'nothing'} and did not survive`);
    }
  } else console.log('say "bodies" or "read <file>"');
} finally {
  await server.close();
}
process.exit(failed ? 1 : 0);
