// Answers every question the builder can ask, thousands of ways, with no browser (a few seconds).
// It fails when:
//   - a question shows too many options. One answer: five at most, "something else" included.
//     Pick several: six at most, plus "something else". Colours and faces are pickers and do not count.
//   - any set of answers builds a tool that fails the recipe check (it would never reach the screen).
//   - a tool cannot be reached from the "Make me a…" opener, or the opener points at a tool that is gone.
//   - anything the AI builder could send (a plan, see src/recipe/plan.ts) gets through as a tool that
//     breaks one of the rules above. It is fed thousands of broken and half-broken plans to prove it,
//     plus the real ones saved in tests/plans/.
//   - a tool saved by any older version would be taken off the home screen by this one, or could no
//     longer be changed without losing what is logged in it (see scripts/old-tools.mjs).
//
//   KEEP=1     also saves a sample of the tools this version makes, for later versions to be held to.
//   RELEASE=1  also fails if that sample has not been saved yet (the deploy runs this).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { oldProblem, readSamples, srcHash, versionOf, writeSample } from './old-tools.mjs';

const WALKS = Number(process.env.WALKS || 400); // answer paths tried per built-in tool
const PLANS = Number(process.env.PLANS || 1500); // made-up AI plans tried, of each kind
const root = fileURLToPath(new URL('..', import.meta.url));
// Read as a British phone, in the words they are written in. What an American one shows is scripts/american-check.mjs.
Object.defineProperty(globalThis, 'navigator', { value: { language: 'en-GB', languages: ['en-GB'], onLine: true, userAgent: '' }, configurable: true });
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});

// The same "random" answers every run, so a failure can be found again.
let seed = 20261209;
const rnd = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const any = (list) => list[Math.floor(rnd() * list.length)];
const upTo = (n) => Math.floor(rnd() * (n + 1));
const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

const KEEP = process.env.KEEP === '1';
const kept = []; // every tool built on this run, when a sample is to be saved
let oldTools = 0;
let oldVersions = 0;
const problems = new Set();
const broken = new Map(); // tool and reason -> how many answer paths, and one of them
let paths = 0;
let questions = 0;
let plansTried = 0;
let plansKept = 0;

try {
  const { TOP, DEFS, defById, lookSteps, makeTool, resolve } = await server.ssrLoadModule('/src/recipe/catalog.ts');
  const { AI_DEF, carry, cleanPlan, planDef, rawOf } = await server.ssrLoadModule('/src/recipe/plan.ts');
  const { PlanZ, checkTool } = await server.ssrLoadModule('/src/recipe/types.ts');
  const planLib = await server.ssrLoadModule('/src/recipe/plan.ts');

  /* ---- the opener ---- */
  const reach = new Set();
  const screen = (where, n) => n > 4 && problems.add(`opener, ${where}: ${n} options plus "something else" (at most 4)`);
  screen('"Make me a…"', TOP.length);
  for (const top of TOP) {
    for (const leaf of top.kids || [top]) {
      const at = leaf === top ? top.label : `${top.label} > ${leaf.label}`;
      if (!leaf.defs?.length) problems.add(`opener, ${at}: no tools`);
      if ((leaf.defs?.length || 0) > 1) {
        screen(at, leaf.defs.length);
        if (!leaf.q) problems.add(`opener, ${at}: no question`);
      }
      for (const id of leaf.defs || []) {
        if (!defById(id)) problems.add(`opener, ${at}: no tool called "${id}"`);
        reach.add(id);
      }
    }
    if (top.kids) {
      screen(top.label, top.kids.length);
      if (!top.q) problems.add(`opener, ${top.label}: no question`);
    }
  }
  // "custom" and "mylog" are what a typed wish becomes: reached by typing, not by a button.
  for (const def of DEFS) if (!reach.has(def.id) && !['custom', 'mylog'].includes(def.id)) problems.add(`${def.id}: not offered anywhere in the opener`);

  /* ---- one random way through a tool's questions ---- */
  const typedFor = (other) => {
    if (other.kind === 'number') {
      const lo = other.min ?? 1;
      const hi = other.max ?? 9999;
      const dp = other.dp ?? 0;
      return String(any([lo, hi, Number(((lo + hi) / 2).toFixed(dp)), Number((lo + (hi - lo) * rnd()).toFixed(dp))]));
    }
    if (other.kind === 'date') {
      const d = new Date(Date.now() + (1 + Math.floor(rnd() * 400)) * 86400000);
      return d.toISOString().slice(0, 10);
    }
    const max = other.maxLength ?? 30;
    return any(['W'.repeat(max), 'Tom’s', 'café & bar', 'a']).slice(0, max);
  };

  /** Answers every question of `def` once, at random. `name` is what a problem is filed under. */
  function walk(def, name, eg) {
    const c = { a: {}, o: {} };
    for (const st of [...def.steps, ...lookSteps(def)]) {
      if (st.when && !st.when(c)) continue;
      const opts = resolve(st.opts, c);
      const q = resolve(st.q, c);
      questions += 1;
      const several = st.type === 'many';
      // "custom" is only met when editing a tool made before the blocks; its answers must stay valid, so its lists stay.
      if ((!st.ui || st.ui === 'list') && def.id !== 'custom') {
        const most = several ? 6 : st.other ? 4 : 5;
        if (opts.length > most) problems.add(`${name}, "${q}": ${opts.length} options${st.other ? ` plus "${st.other.label}"` : ''} (at most ${most})`);
      }
      if (new Set(opts.map((o) => o.id)).size !== opts.length) problems.add(`${name}, "${q}": two options share an id`);
      if (!opts.length && !st.other) {
        problems.add(`${name}, "${q}": nothing to pick`);
        continue;
      }
      const useOther = !!st.other && (!opts.length || rnd() < 0.3);
      if (several) {
        const most = Math.min(st.max ?? opts.length, opts.length);
        const least = Math.min(st.min ?? 1, most + (st.other ? 1 : 0));
        const pool = [...opts].sort(() => rnd() - 0.5);
        const n = Math.max(useOther ? least - 1 : least, Math.min(most, Math.floor(rnd() * (most + 1))));
        const picked = pool.slice(0, Math.max(0, n)).map((o) => o.id);
        if (useOther) {
          picked.push('other');
          c.o[st.id] = typedFor(st.other);
        }
        c.a[st.id] = picked;
      } else if (useOther) {
        c.a[st.id] = 'other';
        c.o[st.id] = typedFor(st.other);
      } else c.a[st.id] = any(opts).id;
    }
    paths += 1;
    let made;
    try {
      made = makeTool(def, c);
      // What is saved has to load again: the same check runs when the app starts.
      if (made.ok && !checkTool(JSON.parse(JSON.stringify(made.tool))).ok) made = { ok: false, why: 'it does not load again once saved' };
    } catch (e) {
      made = { ok: false, why: 'it threw: ' + (e?.message || e) };
    }
    if (made.ok && made.tool.cfg.kind === 'log') {
      // Any log can be sent to the AI to be changed. Written out the way the AI writes plans, it
      // must lose nothing it records or shows (it has no questions, so one is lent to it here).
      try {
        const cfg = made.tool.cfg;
        const had = planLib.rawOfCfg(cfg, made.tool.name);
        const lead = had.views[0].id;
        const raw = { ...had.raw, say: 'As it was.', questions: [{ q: 'What first?', line: 'Shows first', many: false, skip: false, opts: [{ label: 'One', eg: '', emoji: '', add: [lead] }, { label: 'Two', eg: '', emoji: '', add: [lead] }] }] };
        const plan = planLib.cleanPlan(planLib.carry(had, raw), made.tool.name);
        if (!plan) made = { ok: false, why: 'written out as a plan, it does not come back as one' };
        else if (plan.fields.length !== cfg.fields.length || plan.views.length !== cfg.views.length)
          made = { ok: false, why: `written out as a plan, it keeps ${plan.fields.length} of ${cfg.fields.length} questions and ${plan.views.length} of ${cfg.views.length} blocks` };
        else if (!plan.def && !made.tool.plan) {
          // And the way the real AI answers for a tool it did not make: with no questions at all. It
          // must come back whole, and build again from the answers the person already gave, with
          // every question that has entries still in it.
          const bare = planLib.cleanPlan(planLib.carry(had, { ...had.raw, say: 'As it was.' }), made.tool.name, true);
          const again = bare ? makeTool(planLib.planDef(bare), { a: made.tool.a, o: made.tool.o }, { id: made.tool.id, made: made.tool.made }) : null;
          if (!bare || bare.fields.length !== cfg.fields.length || bare.views.length !== cfg.views.length) made = { ok: false, why: 'sent to be changed and returned with no questions, it does not come back whole' };
          else if (!again?.ok) made = { ok: false, why: 'changed by asking, it does not build again: ' + (again?.why || '') };
          else if (again.tool.cfg.kind !== 'log' || cfg.fields.some((f) => !again.tool.cfg.fields.some((g) => g.id === f.id && g.t === f.t))) made = { ok: false, why: 'changed by asking, it loses a question that has entries' };
          else if (planLib.cleanPlan({ ...had.raw, say: 'x' }, made.tool.name) !== null) made = { ok: false, why: 'a plan with no questions must only be taken for a tool sent to be changed' };
          // A changed built-in log is a kind of saved tool too: some go into the sample later versions are held to.
          else if (KEEP && paths % 40 === 0) kept.push(again.tool);
        }
      } catch (e) {
        made = { ok: false, why: 'writing it out as a plan threw: ' + (e?.message || e) };
      }
    }
    if (!made.ok) {
      const key = `${name}: some answers do not build (${String(made.why).slice(0, 160)})`;
      const seen = broken.get(key) || { n: 0, eg: (eg || JSON.stringify(c.a)).slice(0, 400) };
      seen.n += 1;
      broken.set(key, seen);
    }
    if (made.ok && KEEP) kept.push(made.tool);
    return made.ok ? made.tool : null;
  }

  /* ---- every built-in tool ---- */
  for (const def of DEFS) for (let w = 0; w < WALKS; w += 1) walk(def, def.id);

  /* ---- anything the AI builder could send ---- */
  const IDS = ['who', 'kind', 'rate', 'amount', 'time', 'note', 'where', 'done', 'mood', 'pages', 'x1', 'best', 'week', 'top1', 'trend', 'dots', 'ring', 'since'];
  const junk = () =>
    any([null, undefined, 0, -1, 1e12, NaN, Infinity, true, false, '', ' ', 'x'.repeat(500), '<script>alert(1)</script>', '😀'.repeat(40), '\u202Eevil\u0000', [], {}, ['a', 'b'], { a: 1 }, 'Who was it?', 3.5, '👨‍👩‍👧‍👦', 'WHO', '9lives', 'a b c']);
  const idish = (wild) => (wild && rnd() < 0.3 ? junk() : any(IDS));
  const label = (wild) => (wild && rnd() < 0.25 ? junk() : any(['Who was it?', 'How bad was it?', 'How long did you play?', 'A label that is far too long to fit on one line of a phone', 'Pages', 'Where?', '😀 Mood', 'this week']));
  const fieldOf = (wild) => ({
    id: idish(wild),
    t: wild && rnd() < 0.2 ? junk() : any(['pick', 'num', 'mins', 'rate', 'yes', 'text', 'date']),
    label: label(wild),
    opts: wild && rnd() < 0.2 ? junk() : times(upTo(9), () => (wild && rnd() < 0.2 ? junk() : any(['Home', 'School', 'Online', 'A very long answer indeed, too long', 'Dan', 'Home']))),
    more: any([true, false, junk()]),
    unit: any(['', 'kg', '£', 'pages', 'a unit too long', junk()]),
    dp: any([0, 1, 2, 7, -1, junk()]),
    quick: wild && rnd() < 0.3 ? junk() : times(upTo(7), () => any([5, 15, 30, 0.5, -3, 1e9, junk()])),
    max: any([3, 5, 10, 7, junk()]),
    low: label(wild),
    high: label(wild),
    ph: label(wild),
    skip: any([true, false, junk()]),
    neg: any([true, false, false, junk()]),
    exact: any([true, false, false, junk()]),
  });
  const viewOf = (wild) => ({
    id: idish(wild),
    v: wild && rnd() < 0.2 ? junk() : any(['big', 'ring', 'tile', 'top', 'trend', 'dots', 'list']),
    label: label(wild),
    fn: wild && rnd() < 0.2 ? junk() : any(['count', 'days', 'since', 'streak', 'sum', 'avg', 'max', 'min', 'last', 'pct', 'run', 'gap', 'until', 'none']),
    f: any(['', idish(wild)]),
    by: any(['day', 'week', 'weekday', '', idish(wild)]),
    span: any(['day', 'week', 'month', 'year', 'all', junk()]),
    goal: any([0, 3, 150, -5, 1e15, junk()]),
    dir: any(['reach', 'under', junk()]),
    // Narrowing to one answer, and taking one total from another: half the time not asked for at all.
    where: any(['', '', idish(wild)]),
    is: any(['', '', 'Home', 'School', 'Yes', 'No', 'yes', true, 'Nowhere', junk()]),
    minus: any(['', '', '', idish(wild)]),
    per: any(['', '', '', idish(wild)]),
    of: any(['', '', '', idish(wild)]),
  });
  const planOf = (wild) => ({
    kind: 'log',
    say: label(wild),
    noun: label(wild),
    nouns: label(wild),
    add: label(wild),
    base: wild && rnd() < 0.2 ? junk() : times(upTo(6), () => idish(wild)),
    fields: wild && rnd() < 0.1 ? junk() : times(upTo(wild ? 12 : 7) + (wild ? 0 : 1), () => fieldOf(wild)),
    views: wild && rnd() < 0.1 ? junk() : times(upTo(15), () => viewOf(wild)),
    questions:
      wild && rnd() < 0.1
        ? junk()
        : times(upTo(wild ? 5 : 2) + (wild ? 0 : 1), () => ({
            q: label(wild),
            sub: label(wild),
            line: label(wild),
            many: any([true, false, junk()]),
            skip: any([true, false, junk()]),
            opts:
              wild && rnd() < 0.15
                ? junk()
                : times(upTo(wild ? 9 : 4) + (wild ? 0 : 2), (i) => ({ label: wild ? label(wild) : `Option ${i}`, eg: label(wild), emoji: any(['🔥', '😀', 'x', '', junk()]), add: wild && rnd() < 0.2 ? junk() : times(upTo(4), () => idish(wild)), goal: any([0, 60, 300, -4, 1e15, junk(), undefined]) })),
          })),
    keep: any([true, false, junk()]),
    names: wild && rnd() < 0.3 ? junk() : times(upTo(5), () => label(wild)),
    emojis: wild && rnd() < 0.3 ? junk() : times(upTo(14), () => any(['🔥', '😀', '🎸', 'x', '', '👨‍👩‍👧‍👦', junk()])),
  });

  const tryPlan = (raw, name, walks) => {
    plansTried += 1;
    let plan;
    try {
      plan = cleanPlan(raw, any(['Disrespect', 'guitar practice', '', 'x'.repeat(200), '<b>hi</b>']));
    } catch (e) {
      problems.add(`${name}: cleaning it threw (${String(e?.message || e).slice(0, 120)}): ${JSON.stringify(raw).slice(0, 300)}`);
      return null;
    }
    if (!plan) return null;
    plansKept += 1;
    if (!PlanZ.safeParse(plan).success) problems.add(`${name}: a cleaned plan fails its own check`);
    // There and back: a cleaned plan, written out the way the AI writes plans and cleaned again,
    // must be the same plan. That is what lets the AI be shown a tool and asked to change it.
    try {
      const back = cleanPlan(rawOf(plan), plan.wish);
      if (JSON.stringify(back) !== JSON.stringify(plan)) {
        const where = Object.keys(plan).find((k) => JSON.stringify(plan[k]) !== JSON.stringify(back?.[k]));
        problems.add(`${name}: a plan changed on the way out and back, at "${where}": ${JSON.stringify(plan[where]).slice(0, 200)} became ${JSON.stringify(back?.[where]).slice(0, 200)}`);
      }
      if (JSON.stringify(cleanPlan(carry(plan, rawOf(plan)), plan.wish)) !== JSON.stringify(plan)) problems.add(`${name}: carrying a plan over itself changed it`);
    } catch (e) {
      problems.add(`${name}: writing a plan back out threw (${String(e?.message || e).slice(0, 120)})`);
    }
    const def = planDef(plan);
    if (planDef(plan) !== def) problems.add(`${name}: the same plan gave two different entries`);
    for (let w = 0; w < walks; w += 1) {
      const tool = walk(def, name, JSON.stringify(raw));
      if (tool && !tool.plan) problems.add(`${name}: the plan was not saved with the tool`);
    }
    return plan;
  };
  for (let i = 0; i < PLANS; i += 1) tryPlan(planOf(false), 'a made-up AI plan', 10);
  for (let i = 0; i < PLANS; i += 1) tryPlan(planOf(true), 'a broken AI plan', 6);
  for (const raw of [null, 'hello', 42, [], {}, { fields: [{}], questions: [{}] }]) tryPlan(raw, 'a nonsense AI plan', 3);

  // Real plans must come through cleaning whole: the two examples Haiku is shown (if one of them
  // breaks the app's own rules, Haiku learns the wrong thing), and the ones it wrote for the
  // baseline wishes, saved in tests/plans/.
  const whole = (raw, name) => {
    const plan = tryPlan(raw, name, 60);
    if (!plan) return problems.add(`${name}: nothing usable was left after cleaning`);
    const lost = [];
    const count = (what, was, is) => was !== is && lost.push(`${was - is} ${what}`);
    count('field(s)', raw.fields.length, plan.fields.length);
    count('view(s)', raw.views.length, plan.views.length);
    count('question(s)', raw.questions.length, plan.questions.length);
    raw.questions.forEach((q, i) => {
      count(`option(s) of question ${i + 1}`, q.opts.length, plan.questions[i]?.opts.length || 0);
      q.opts.forEach((o, k) => count(`block(s) of "${o.label}"`, new Set(o.add).size, plan.questions[i]?.opts[k]?.add.length || 0));
    });
    count('always-on block(s)', new Set(raw.base).size, plan.base.length);
    for (const [key, max] of [['say', 120], ['noun', 20], ['nouns', 22], ['add', 22]]) if ((raw[key] || '').length > max) lost.push(`"${key}" is over ${max} letters`);
    const tooLong = (s, max, what) => typeof s === 'string' && s.length > max && lost.push(`${what} "${s}" is over ${max} letters`);
    raw.fields.forEach((f) => tooLong(f.label, 30, 'label'));
    raw.views.forEach((v) => tooLong(v.label, 30, 'label'));
    raw.questions.forEach((q) => (tooLong(q.q, 48, 'question'), tooLong(q.line, 20, 'summary'), q.opts.forEach((o) => (tooLong(o.label, 34, 'option'), tooLong(o.eg, 46, 'example')))));
    if (lost.length) problems.add(`${name}: cleaning changed it: ${lost.join('; ')}`);
  };
  const { EXAMPLES, SCHEMA } = await server.ssrLoadModule('/supabase/functions/ai/prompt.ts');
  for (const [wish, raw] of Object.entries(EXAMPLES)) whole(raw, `the example shown to Haiku for "${wish}"`);
  // The API makes Haiku write keys in the order the shape lists them, and Haiku copies the order it
  // sees in the examples. If an example puts a key earlier than the shape does, Haiku writes it
  // early too and can no longer write the keys it skipped (this is how every table lost its total).
  const inOrder = (thing, shape, where) => {
    if (Array.isArray(thing)) return thing.forEach((x, i) => inOrder(x, shape?.items, `${where}[${i}]`));
    if (!thing || typeof thing !== 'object' || !shape?.properties) return;
    const order = Object.keys(shape.properties);
    const keys = Object.keys(thing);
    const places = keys.map((k) => order.indexOf(k));
    if (places.includes(-1)) problems.add(`${where}: has a key the shape does not list (${keys[places.indexOf(-1)]})`);
    else if (places.some((n, i) => i > 0 && n < places[i - 1])) problems.add(`${where}: its keys (${keys.join(', ')}) are not in the order the shape lists them (${order.join(', ')})`);
    for (const k of keys) inOrder(thing[k], shape.properties[k], `${where}.${k}`);
  };
  for (const [wish, raw] of Object.entries(EXAMPLES)) inOrder(raw, SCHEMA, `the example for "${wish}"`);
  // Marking a typed answer on a flashcard, and reading a pasted list: cases worked out by hand.
  {
    const { mark } = await server.ssrLoadModule('/src/lib/answer.ts');
    const { parseList } = await server.ssrLoadModule('/src/pieces/Cards.tsx');
    const M = [
      ['Dog', 'dog', false, 'right'], [' to  be ', 'to be, to exist', false, 'right'], ['to exist', 'to be, to exist', false, 'right'], ['boy', 'boy (young)', false, 'right'],
      ['ecole', 'école', false, 'close'], ['ecole', 'école', true, 'wrong'], ['école', 'école', true, 'right'], ["l'ecole", "l’école", false, 'close'], ['cat', 'dog', false, 'wrong'],
      ['', 'dog', false, 'wrong'], ['red', 'red or crimson', false, 'right'], ['do', 'dog', false, 'wrong'], ['vert verte', 'vert - verte', false, 'right'], ['H2O', 'H2O', false, 'right'], ['3.5', '3.5', false, 'right'],
    ];
    for (const [typed, answer, strict, want] of M) {
      const got = mark(typed, answer, strict);
      if (got !== want) problems.add(`marking "${typed}" against "${answer}"${strict ? ' (strict)' : ''} gave ${got}, not ${want}`);
    }
    const P = [
      ['le chien, la chienne\tdog', ['le chien, la chienne', 'dog']], ['vert - verte\tgreen, like grass', ['vert - verte', 'green, like grass']], ['bonjour - hello', ['bonjour', 'hello']],
      ['merci, thank you', ['merci', 'thank you']], ['a = b', ['a', 'b']], ['term\t\tdefinition with\ta tab', ['term', 'definition with\ta tab']],
    ];
    for (const [line, want] of P) {
      const got = parseList(line)[0];
      if (!got || got[0] !== want[0] || got[1] !== want[1]) problems.add(`pasting ${JSON.stringify(line)} gave ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
    }
  }
  // The top ten are ten, each with its picture. Which cards stand under "Make another" is held by scripts/another-check.mjs since 23 December 2026.
  {
    const { TOP_TEN } = await server.ssrLoadModule('/src/lib/top-ten.ts');
    if (TOP_TEN.length !== 10 || new Set(TOP_TEN.map((e) => e.key)).size !== 10) problems.add('the top ten is not ten different apps');
    const fs = await import('node:fs');
    for (const e of TOP_TEN) if (!fs.existsSync(root + 'public/gallery/ex-' + e.key + '.webp')) problems.add(`the top ten's ${e.key} has no picture`);
    // a picture on the first screen is of the app as it is now (26 December 2026): scripts/example-all.py notes which page each was taken from
    const taken = JSON.parse(readFileSync(root + 'design/example-pictures.json', 'utf8'));
    for (const f of readdirSync(root + 'public/gallery').filter((x) => x.startsWith('ex-kit-'))) {
      const id = f.slice(7, -5);
      const now = createHash('sha256').update(readFileSync(`${root}kit/models/${id}.html`)).digest('hex').slice(0, 16);
      if (taken[id] !== now) problems.add(`the first screen's picture of ${id} is older than the app: python3 scripts/example-all.py ${id}`);
    }
  }
  // Reading a page the AI is writing: its opening note, whether there is a screen to show yet, and what the sealed
  // frame is handed. Cases worked out by hand.
  {
    const { conceptOf, hasScreen, frameDoc, nameOf, tidy, stageOf, inkOn, shortOf } = await server.ssrLoadModule('/src/lib/make.ts');
    const same = (what, got, want) => JSON.stringify(got) === JSON.stringify(want) || problems.add(`${what} gave ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
    const top = '<!doctype html>\n<!--\nNAME: Autobús\nIDEA: Night-bus revision, one stop at a time.\nPALETTE: #0B1020, #b6ff3c, #ff4d8d (wrong)\n-->\n<html><head><title>Autobús</title><style>body{margin:0}</style></head>';
    same('the note', conceptOf(top), { name: 'Autobús', idea: 'Night-bus revision, one stop at a time.', colours: ['#0b1020', '#b6ff3c', '#ff4d8d'] });
    same('a half-written note', conceptOf('<!doctype html>\n<!--\nNAME: Auto'), { name: 'Auto', idea: '', colours: [] });
    // The note's WORLD and DRAW lines (16 December): the people, places and objects the pictures come from, and how they are drawn.
    same('a note with WORLD and DRAW lines', conceptOf('<!doctype html>\n<!--\nNAME: Plant Care\nIDEA: Your plants, watered on time.\nSHORT: Water each plant on time\nPALETTE: #f4f7f2, #2f7d4f, #1d2a22, #e3ebe0, #c86b3c\nMODEL: Planta, Greg. Today first.\nSTYLE: nav none, action tap the hero\nWORLD: a renter at home on a Sunday morning; a windowsill, a watering can, a pot, a leaf\nDRAW: flat shapes, a 2px ink outline, two tones of each colour, light from the top left\n-->'), { name: 'Plant Care', idea: 'Your plants, watered on time.', colours: ['#f4f7f2', '#2f7d4f', '#1d2a22', '#e3ebe0', '#c86b3c'], short: 'Water each plant on time' });
    // The DEFAULT line (18 December): the first, average pick and what the app does instead. It must change nothing the phone reads.
    same('a note with a DEFAULT line', conceptOf('<!doctype html>\n<!--\nNAME: Plant Care\nIDEA: Your plants, watered on time.\nSHORT: Water each plant on time\nPALETTE: #f4f7f2, #2f7d4f, #1d2a22, #e3ebe0, #c86b3c\nMODEL: Planta, Greg. Today first.\nSTYLE: nav none, action tap the hero\nWORLD: a renter at home on a Sunday morning; a windowsill, a watering can, a pot, a leaf\nDRAW: flat shapes, a 2px ink outline, two tones of each colour, light from the top left\nDEFAULT: the default here is a monstera on a cream ground with a progress ring; this app uses her north-facing kitchen sill because she said her plants sit there\n-->'), { name: 'Plant Care', idea: 'Your plants, watered on time.', colours: ['#f4f7f2', '#2f7d4f', '#1d2a22', '#e3ebe0', '#c86b3c'], short: 'Water each plant on time' });
    same('a SHORT line is the library words', shortOf(conceptOf('<!doctype html>\n<!--\nNAME: X\nIDEA: A long idea, with more.\nSHORT: Plan the week\n-->')), 'Plan the week');
    same('an old ready-made idea gets its short line', shortOf(conceptOf('<!--\nNAME: Meal Plan\nIDEA: Your recipes, your week of meals and the shopping list, all in one place.\n-->')), 'Plan the week, shop the list');
    same('a long first clause shows nothing, never dots', shortOf(conceptOf('<!--\nNAME: X\nIDEA: A very long first clause that goes on far too long to fit\n-->')), '');
    same('the older note', conceptOf('<!doctype html>\n<!--\nAPP: Autobús — A-level Spanish\nPALETTE: navy #0b1020, lime #b6ff3c\nIDEA: Revising on the bus.\n-->').name, 'Autobús');
    same('no note', conceptOf('<!doctype html><html><head>'), { name: '', idea: '', colours: [] });
    same('a note that is not at the top', conceptOf('<!doctype html><html><head><style>' + 'a{}'.repeat(200) + '</style><!-- NAME: Late -->').name, '');
    same('the name from the title', nameOf(top), 'Autobús');
    same('ink on dark', inkOn('#0b1020'), '#ffffff');
    same('ink on light', inkOn('#b6ff3c'), '#111111');
    same('ink on short white', inkOn('#fff'), '#111111');
    same('no screen before the body', hasScreen(top), false);
    same('an empty body is no screen', hasScreen(top + '<body><div id="app"></div><script>let a=1'), false);
    same('drawn icons alone are no screen', hasScreen(top + '<body><svg><text>this is a long label inside a drawing that should not count</text></svg>'), false);
    same('a body with words is a screen', hasScreen(top + '<body><h1>Today\'s journey</h1><p>60 cards due on your routes this week</p>'), true);
    same('the stage', [stageOf(''), stageOf(top), stageOf(top + '<body>'), stageOf(top + '<body><script>')], [0, 1, 2, 3]);
    same('fences are stripped', tidy('```html\n<!doctype html><html></html>\n```'), '<!doctype html><html></html>');
    const whole = top + '<body><h1>Hi</h1><script>window.x=1</script></body></html>';
    const live = frameDoc(whole, true);
    const still = frameDoc(whole.slice(0, whole.length - 30), false);
    if (!live.includes('Content-Security-Policy') || !live.includes('window.host=') || live.indexOf('Content-Security-Policy') > live.indexOf('<title>')) problems.add('a live app must be handed its lock and its way to save, before anything of its own');
    if (!live.includes('window.x=1')) problems.add('a live app must keep its own script');
    if (still.includes('window.x') || still.includes('window.host=') || !still.includes('Content-Security-Policy') || !still.includes('<h1>Hi</h1>')) problems.add('a page still being written must be shown without any script, and locked');
    if (frameDoc(top + '<body><h1>Hi</h1><p cla', false).includes('<p cla')) problems.add('a tag cut off half-way must be left out of the picture');
    // It goes in a frame that may run nothing, so a script in it (ours too) only fills the browser's log (22 December 2026).
    if (/<script/i.test(still)) problems.add('a picture of a page must hold no script at all, the lock included');
    if (!/<script/i.test(live)) problems.add('an open app must carry the lock');
    // The journey: what the first step sends is read line by line and trusted for nothing.
    {
      const { readBrief, joinApp, setupValues, answersText, setupText, lookLine, designOf, applyEdits, saidOf, impText, scriptsParse, newDupIds } = await server.ssrLoadModule('/src/lib/make.ts');
      // A look that is the navy and gold of every generated app leads with its other colour, before anybody sees it (26 December 2026).
      const dye = readBrief(JSON.stringify({ t: 'look', id: 'l1', name: 'Indigo Dye Pot', line: 'x', bg: '#1e2b55', card: '#2a3969', ink: '#f3f5fc', acc: '#ffb43a', acc2: '#9db4ee', font: 'grotesk', corner: 'soft' }) + '\n', true).looks[0];
      same('a navy and gold look leads with its other colour', [dye.bg, dye.acc, dye.acc2], ['#1e2b55', '#9db4ee', '#ffb43a']);
      const leaf = readBrief(JSON.stringify({ t: 'look', id: 'l1', name: 'Leaf', line: 'x', bg: '#20382f', card: '#2c4a3f', ink: '#f5f6ee', acc: '#ffb43a', acc2: '#a9cdb4', font: 'grotesk', corner: 'soft' }) + '\n', true).looks[0];
      same('any other look keeps its own', leaf.acc, '#ffb43a');
      const lines = [
        '{"t":"app","name":"Tally","kind":"tap counter","like":""}',
        '{"t":"look","id":"x","name":"Deep purple","line":"Dark","bg":"#110033","card":"#221155","ink":"#FFFFFF","acc":"#ffcc00","acc2":"oops","font":"comic","corner":"pill"}',
        '{"t":"look","name":"","bg":"#000000"}',
        'not json at all',
        '{"t":"q","id":"q1","when":"design","ask":"What for?","pick":"one","opts":[{"i":"dumbbell","l":"Press-ups","eg":"Sets"},{"i":"rocket","e":"🏃","l":"Laps","eg":"Rounds"},{"l":""}]}',
        '{"t":"q","id":"q1","when":"design","ask":"Same id again?","pick":"one","opts":[{"l":"A"},{"l":"B"}]}',
        '{"t":"q","id":"q2","when":"design","ask":"Seven options?","pick":"many","opts":[{"l":"1"},{"l":"2"},{"l":"3"},{"l":"4"},{"l":"5"},{"l":"6"},{"l":"7"}]}',
        '{"t":"q","id":"q3","when":"design","ask":"One option only?","pick":"one","opts":[{"l":"Only"}]}',
        '{"t":"q","id":"s1","when":"build","ask":"Your name?","pick":"text","hint":"First name"}',
        '{"t":"q","id":"s2","when":"build","ask":"Which sets?","pick":"many","opts":[{"l":"Spanish"},{"l":"History"}]}',
        '{"t":"must","items":["A big button","",42,"A total"]}',
      ];
      const b = readBrief(lines.join('\n') + '\n{"t":"q","id":"half","ask":"Half wri', false);
      same('the brief: name', [b.name, b.kind], ['Tally', 'tap counter']);
      same('the brief: one look kept, cleaned', b.looks, [{ id: 'l1', name: 'Deep purple', line: 'Dark', bg: '#110033', card: '#221155', ink: '#ffffff', acc: '#ffcc00', acc2: '#ffcc00', font: 'round', corner: 'pill' }]);
      same('the brief: questions', b.qs.map((q) => [q.id, q.when, q.pick, q.opts.length]), [['q1', 'design', 'one', 2], ['q2', 'design', 'many', 4], ['q3', 'design', 'text', 0], ['s1', 'build', 'text', 0], ['s2', 'build', 'many', 2]]);
      same('the brief: checklist', b.must, ['A big button', 'A total']);
      same('option icons: a known one is kept, anything else dropped', b.qs[0].opts.map((o) => o.i), ['dumbbell', '']);
      // The AI is told the same icon names the app can draw.
      const { ICON_NAMES } = await server.ssrLoadModule('/src/ui/icons.tsx');
      const told = (readFileSync(root + 'supabase/functions/make/index.ts', 'utf8').match(/exactly one of: ([a-z ]+)\)/) || [])[1] || '';
      same('the icons the AI is told about', told.split(' ').sort(), [...ICON_NAMES].sort());
      const { joinSaid, lessWords, saidSince } = await server.ssrLoadModule('/src/lib/dictate.ts');
      same('words taken back', [lessWords('My nan takes four. ', 1), lessWords('One', 3), lessWords('我要一个', 1)], ['My nan takes', '', '我要一']);
      // The ear goes on with all it heard: a comma, a capital, or two words made into one meanwhile must not bring a word back, or lose one.
      same('said since then', [['', 'a b'], ['my nan takes', 'my nan takes four'], ['my nan takes', 'My nan takes, four now'], ['take twenty five now', 'Take 25 now and rest'], ['a b', 'a b']].map(([t, n]) => saidSince(t, n)), ['a b', 'four', 'four now', 'and rest', '']);
      same('dictation joins', [joinSaid('', 'a revision app'), joinSaid('Make me', '  a planner'), joinSaid('Make me ', 'a planner'), joinSaid('Kept', '')], ['A revision app', 'Make me a planner', 'Make me a planner', 'Kept']);
      const { nearestHue } = await server.ssrLoadModule('/src/lib/make.ts');
      same('home tile colours', [nearestHue(['#ff6b4a']), nearestHue(['#ffffff', '#ffd166']), nearestHue(['#2f7d4f']), nearestHue(['#111111']), nearestHue([])], ['tomato', 'sunflower', 'leaf', 'sky', 'sky']);
      {
        const b = readBrief('{"t":"q","id":"q1","when":"design","ask":"What are you studying?","pick":"one","opts":[{"i":"globe","l":"Languages","eg":"e","sub":["French","Spanish","","German","Italian","Mandarin","Latin","Greek"]},{"i":"book","l":"History","eg":"h"}]}\n{"t":"imp","what":"your Quizlet sets","from":"Export it","fields":[{"id":"term","label":"Term","type":"text","need":true,"hints":["term"]},{"id":"def","label":"Definition","type":"words","need":"yes"}]}\n', true);
        same('narrower choices are kept, blanks dropped, six at most', b.qs[0].opts[0].sub, ['French', 'Spanish', 'German', 'Italian', 'Mandarin', 'Latin']);
        same('an option without narrower choices has none', b.qs[0].opts[1].sub, []);
        same('what may be brought in is read, its fields cleaned', [b.imp && b.imp.what, b.imp && b.imp.fields.map((f) => f.id + ':' + f.type + ':' + f.need).join(',')], ['your Quizlet sets', 'term:text:true,def:text:false']);
        same('no import line, no import', readBrief('{"t":"app","name":"T","kind":"k"}\n', true).imp, null);
        // 16 December: the no-answer choice's words come from the AI; never "Skip" or "None", which fall back to "Not sure yet".
        const nq = (none) => readBrief('{"t":"q","id":"q1","when":"design","ask":"What gets in the way?","pick":"many","opts":[{"i":"clock","l":"No time","eg":"e"},{"i":"food","l":"Eating out","eg":"e"}]' + (none === undefined ? '' : ',"none":' + JSON.stringify(none)) + '}\n', true).qs[0].none;
        same('the no-answer words are read, Skip and None are not', [nq("I'm new to this"), nq('Skip'), nq('none'), nq(undefined)], ["I'm new to this", '', '', '']);
      }
      {
        // A kind made by hand already (14 December): the first step names it, anything else is ignored.
        const m = (line) => readBrief(line + '\n', true).model;
        same('a ready-made app is read from the app line', [m('{"t":"app","name":"F","kind":"k","model":"flashcards"}'), m('{"t":"app","name":"H","kind":"k","model":"habits"}'), m('{"t":"app","name":"X","kind":"k","model":"bowling"}'), m('{"t":"app","name":"Y","kind":"k"}')], ['flashcards', 'habits', '', '']);
        const { MODEL_IDS, MODEL_COPIES, copiesModel } = await server.ssrLoadModule('/src/lib/models.ts');
        const { featuresOf, offOf, forGrown, withOff, leaderNamed } = await server.ssrLoadModule('/src/lib/features.ts');
        // A named app (20 December: NeatEat was served the hand-made recipe book): the server's "named" line is read, and a
        // ready-made app is kept only when it copies the app they named; "Which one?" needs two names at least.
        {
          const nb = (lines) => readBrief(lines.join('\n') + '\n', true);
          const neat = nb(['{"t":"named","id":6745671234,"cc":"us","name":"NeatEat"}', '{"t":"app","name":"Meal Plan","kind":"meal planner","model":"meals"}']);
          same('a named app the ready-made one does not copy never gets it', [neat.model, neat.copy, neat.named && neat.named.id, neat.named && neat.named.cc], ['', 'NeatEat', 6745671234, 'us']);
          const quiz = nb(['{"t":"named","id":546473125,"cc":"gb","name":"Quizlet"}', '{"t":"app","name":"Flashcards","kind":"flashcards","copy":"Quizlet","model":"flashcards"}']);
          same('a named app the ready-made one copies keeps it', [quiz.model, quiz.copy], ['flashcards', 'Quizlet']);
          same('no named line, nothing named', nb(['{"t":"app","name":"T","kind":"k","model":"meals"}']).named, null);
          const wh = nb(['{"t":"which","q":"Which one?","opts":[{"id":1,"cc":"gb","name":"NeatEat","sub":"Meal Planner"},{"id":2,"cc":"it","name":"NeatEat","sub":"Food & Drink, by Neat Srl"},{"id":0,"name":"bad"}]}']);
          same('which one: names and taglines kept, a bad option dropped', wh.which && wh.which.opts.map((o) => o.name + '/' + o.sub + '/' + o.cc), ['NeatEat/Meal Planner/gb', 'NeatEat/Food & Drink, by Neat Srl/it']);
          same('which one needs two', nb(['{"t":"which","opts":[{"id":1,"name":"A"}]}']).which, null);
          same('copies by name, taglines aside', [copiesModel('calories', 'Cal AI - Calorie Tracker'), copiesModel('meals', 'NeatEat'), copiesModel('flashcards', 'Quizlet: AI-powered Flashcards')], [true, false, true]);
          // Each page's MODEL line is the list of apps that ready-made app copies (one list, in names.ts, for phone and server).
          for (const id of MODEL_IDS) {
            const page = readFileSync(root + `kit/models/${id}.html`, 'utf8');
            const line = ((page.match(/MODEL:\s*([^\n]*?)\s*(?:--|\n)/) || [])[1] || '').split(/,\s*/).map((x) => x.trim()).filter(Boolean);
            same(`the apps the ready-made ${id} app copies match its MODEL line`, [...MODEL_COPIES[id]], line);
          }
          // The server's plain parts of a named copy (supabase/functions/make/names.ts), on saved App Store answers.
          const N = await server.ssrLoadModule('/supabase/functions/make/names.ts');
          const { PLAIN } = await server.ssrLoadModule('/src/lib/features.ts');
          same('every plain word the phone knows is plain to the server', [...PLAIN].filter((w) => !N.PLAINWORDS.has(w)), []);
          same('names: the AI\'s names first and alone', [N.candidates('neateat app for recipes', ['neateat']), N.candidates('copy the typedraw notebook app', ['typedraw']), N.candidates('make me the fabulous app', ['the fabulous app'])], [['neateat'], ['typedraw'], ['fabulous']]);
          same('names: a plain kind of app is never a name (the review)', [N.candidates('make me a countdown app', []), N.candidates('a weather app', ['weather']), N.candidates('a pregnancy app', []), N.candidates('make me a habit tracker app', []), N.candidates('a recipe app', [])], [[], [], [], [], []]);
          same('names: with no names from the AI, only a short wish, never a part of a phrase', [N.candidates('make me retro bowl', []), N.candidates('make me a quizlet', []), N.candidates('make me a flappy bird game', []), N.candidates('neateat app for recipes', [])], [['retro bowl'], ['quizlet'], ['flappy bird'], []]);
          same('titles: the name before a tagline, or the first words that spell it', [N.nameIn('NeatEat Recipes & Meal Planner', 'neateat'), N.nameIn('Neat Eat: Planner', 'neateat'), N.nameIn('Me+ Lifestyle Routine', 'me+'), N.nameIn('Quizlet: AI-powered Flashcards', 'quizlet'), N.nameIn('Flappy Dunk', 'dunk shot'), N.nameIn('Bird - Ride Electric', 'flappy bird')], ['NeatEat', 'Neat Eat', 'Me+', 'Quizlet', '', '']);
          const app = (id, name, ratings, seller = 'S' + id, genre = 'Food & Drink', about = '') => ({ id, name, ratings, seller, genre, about });
          const fits = (list, typed) => list.map((a) => ({ app: a, cc: 'gb', name: N.nameIn(a.name, typed) })).filter((f) => f.name);
          // UK search for "neateat", 20 December: only one title is the name, though it has 43 ratings and ReciMe 21,957.
          const neatHits = fits([app(1, 'Too Good To Go: End Food Waste', 676225), app(2, 'ReciMe: Recipes & Meal Planner', 21957), app(3, 'Whipp: Meal Planner & Recipes', 731), app(4, 'NeatEat Recipes & Meal Planner', 43, 'Streamline Merch LLC', 'Food & Drink', 'plan a week of meals to a budget, recipes'), app(5, 'Scoffy - Meal Planner', 5)], 'neateat');
          same('NeatEat is found, the only title that is its name', N.pick(neatHits, ['neateat'], 'neateat app for recipes').named?.app.id, 4);
          // Two versions by one maker are one app (Retro Bowl and Retro Bowl College, both New Star Games).
          const rb = fits([app(10, 'Retro Bowl', 7089, 'New Star Games Ltd', 'Games'), app(11, "NFL Retro Bowl '27", 321, 'New Star Games Ltd', 'Games'), app(12, 'Retro Bowl College', 91, 'New Star Games Ltd', 'Games')], 'retro bowl');
          const rbp = N.pick(rb, ['retro bowl'], 'make me retro bowl');
          same('versions by one maker count as one, the most rated', [rbp.named?.app.id, !!rbp.which], [10, false]);
          // Two makers, close in ratings and both fitting the wish: asked which.
          const two = fits([app(20, 'Zova: Home Workouts', 900, 'Zova Ltd', 'Health & Fitness', 'workouts at home'), app(21, 'Zova - Workout Timer', 700, 'Other Ltd', 'Health & Fitness', 'a timer for workouts')], 'zova');
          same('two close apps by different makers: which one', N.pick(two, ['zova'], 'copy the zova app').which?.map((f) => f.app.id), [20, 21]);
          same('which one shows the tagline as text', N.subOf(app(30, 'NeatEat Recipes & Meal Planner', 43, 'Streamline Merch LLC'), 'NeatEat'), 'Recipes & Meal Planner');
          same('a ready-made app copies a version of its app, not another app', [N.copies('planner', 'Things 3'), N.copies('countdown', 'Countdown App'), N.copies('meals', 'NeatEat'), N.copies('flashcards', 'Quizlet'), N.anyCopies('Quizlet'), N.anyCopies('NeatEat')], [true, true, false, true, true, false]);
          // The ask step's lines: lines only the server writes are dropped if the AI writes them; the app line copies the named app.
          same('server-only lines from the AI are dropped', [N.fixAppLine('{"t":"named","id":1}', null), N.fixAppLine('{"t":"which","opts":[]}', null), N.fixAppLine('{"t":"look","name":"A"}', null)], [null, null, '{"t":"look","name":"A"}']);
          same('a named app line loses a ready-made app that does not copy it', JSON.parse(N.fixAppLine('{"t":"app","name":"Plan","model":"meals","copy":""}', { name: 'NeatEat' })), { t: 'app', name: 'Plan', copy: 'NeatEat' });
          same('and keeps one that does', JSON.parse(N.fixAppLine('{"t":"app","name":"Cards","model":"flashcards"}', { name: 'Quizlet' })).model, 'flashcards');
          same('a line still being written is passed on as it is', N.fixAppLine('{"t":"app","na', { name: 'X' }), '{"t":"app","na');
          // The brief goes after the opening note and can never be read as markup.
          same('the brief waits for the opening note to end', N.placeBrief('<!doctype html><!-- NAME: X', 'Core job: y'), null);
          const placed = N.placeBrief('<!doctype html>\n<!-- NAME: X -->\n<html><head>', 'Thinking first. Core job: plan meals -> a <header> and <body> -- done');
          same('the brief sits straight after the opening note, made safe', [placed.indexOf('<!--BRIEF') > placed.indexOf('NAME: X -->'), placed.indexOf('<!--BRIEF') < placed.indexOf('<html>'), /Thinking first/.test(placed), /<header>|<body>|<!--BRIEF[\s\S]*?--[^>][\s\S]*?-->/.test(placed.replace(/<html><head>$/, '')), placed.includes('→')], [true, true, false, false, true]);
        }
        for (const id of MODEL_IDS) {
          const page = readFileSync(root + `kit/models/${id}.html`, 'utf8');
          same(`the ready-made ${id} app runs on the kit and opens with its note`, [/^<!doctype html>\s*<!--/i.test(page), /<html[^>]*data-kit="1"/.test(page), page.includes('<!--KIT-->'), /NAME:/.test(page.slice(0, 400)), /PALETTE:/.test(page.slice(0, 600))], [true, true, true, true, true]);
          same(`the AI is told the ready-made ${id} app's name`, new RegExp(`"model":"${id}"`).test(readFileSync(root + 'supabase/functions/make/index.ts', 'utf8')), true);
          // Its parts (0.49): one to six, each with an icon the journey can draw, listed before the kit so the kit reads them.
          const parts = featuresOf(page);
          same(`the ready-made ${id} app lists one to six parts, each with an icon`, [parts.length >= 1 && parts.length <= 6, parts.every((f) => f.icon && f.label && f.say), page.indexOf('id="ui-features"') > 0 && page.indexOf('id="ui-features"') < page.indexOf('<!--KIT-->')], [true, true, true]);
        }
        same('a chore chart for a partner or a flatmate is in words for grown-ups, and one for a family is not', ['star chart for my boyfriend', 'chores for me and my flatmates', 'chore chart for the kids', 'chores for my husband and our daughter', 'a chore chart'].map((w) => offOf(forGrown('<html lang="en" data-off="photo"><head></head></html>', 'chores', w)).join(' ')), ['photo kids', 'photo kids', 'photo', 'photo', 'photo']);
        same('a page with its parts switched off says so, and back on', [offOf(withOff('<html lang="en" data-kit="1"><head></head></html>', ['learn', 'x y', 'test'])).join(' '), offOf(withOff('<html data-off="learn"><head></head></html>', [])).join(' '), /data-off/.test(withOff('<html data-off="learn"></html>', []))], ['learn test', '', false]);
        same('a wish that names the leader is a copy, a general one is not', [leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: Quizlet, Anki -->', 'make me a quizlet for french'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: Quizlet, Anki -->', 'a flashcards app for my french'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: Seconds Pro, Tabata Timer -->', 'a tabata timer'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: FeelinMySkin, Skincare Routine -->', 'a skincare routine'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: Money Goals, Savings Goals -->', 'savings goals for a holiday'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: I Am Sober, Days Since -->', 'days since i last vaped'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: Streaks, HabitKit -->', 'a habit tracker with streaks'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: Streaks, HabitKit -->', 'like habitkit'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: I Am Sober, QUITTR, Smoke Free, Sober Time, Nomo -->', 'help me be smoke free'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: I Am Sober, QUITTR, Smoke Free, Sober Time, Nomo -->', 'track my sober time'), leaderNamed('<!doctype html>\n<!-- NAME: F\nMODEL: I Am Sober, QUITTR, Smoke Free, Sober Time, Nomo -->', 'make me a quittr')], ['Quizlet', '', '', '', '', '', '', 'HabitKit', '', '', 'QUITTR']);
        // A dark look pins its colours where the kit reads them on a dark page (data-pin-dark), a light look on a light one.
        const { themeModel } = await server.ssrLoadModule('/src/lib/models.ts');
        const { kitAccent } = await server.ssrLoadModule('/src/lib/kit.ts');
        const base = '<!doctype html>\n<!-- NAME: X\nPALETTE: #ffffff, #1f7aec -->\n<html lang="en" data-seed="#1f7aec" data-mood="light" data-kit="1" data-pin="bg:#ffffff;accent:#1f7aec">\n<head></head></html>';
        const lk = (bg, acc) => ({ id: 'l', name: 'L', line: '', bg, card: bg, ink: bg === '#0d1022' ? '#eeeeee' : '#111111', acc, acc2: acc, font: 'grotesk', corner: 'soft' });
        const darkOut = themeModel(base, lk('#0d1022', '#f2a85b')), lightOut = themeModel(base, lk('#fdf6ec', '#c2410c'));
        same('a dark look pins its colours for a dark page', [/data-mood="dark"/.test(darkOut), /data-pin-dark="bg:#0d1022/.test(darkOut), /data-mood="light"/.test(lightOut), /data-pin="bg:#fdf6ec/.test(lightOut)], [true, true, true, true]);
        // A toast that has gone must not catch taps: lifted above a tab bar (0.29.0), a hidden one sat over the tabs and swallowed them (fixed 0.31.1).
        const kitCss = readFileSync(root + 'kit/v1/kit.css', 'utf8'), kitJs = readFileSync(root + 'kit/v1/kit.js', 'utf8');
        same('a hidden toast lets taps through, a shown one takes them', [/\.ui-toast \{[^}]*pointer-events: none/.test(kitCss), /\.ui-toast\.is-open \{[^}]*pointer-events: auto/.test(kitCss)], [true, true]);
        // Life in the drawing and calm words (16 December, from Julian's video of five "AI slop" skills): the fourteen apps
        // given a small living movement keep it, and no ready-made app's words end in an exclamation mark.
        // (Since the calm looks of 25 December 2026 there are few drawings: what moves is what somebody touched, or a number that changed.)
        for (const id of ['habits', 'focus', 'quit', 'sleep', 'running', 'baby', 'flashcards', 'golf', 'countdown', 'calories', 'budget', 'periods', 'pregnancy', 'chores'])
          same(`the ready-made ${id} app keeps something that moves`, /class="ui-(sway|wave|bob|twinkle|breathe|heave|blink|orbit)\b|animation: [a-z]+-[a-z]|transition: (--p|transform) var\(--m-/.test(readFileSync(root + `kit/models/${id}.html`, 'utf8')), true);
        same('the living movements are in the kit, and still under Reduce Motion and in tests', [/@media \(prefers-reduced-motion: no-preference\) \{\s*\.ui-sway/.test(kitCss), /html\.ui-still \.ui-sway/.test(kitCss)], [true, true]);
        for (const id of MODEL_IDS) {
          const page = readFileSync(root + `kit/models/${id}.html`, 'utf8');
          const shout = [...page.matchAll(/(['"`>])([^'"`<>\n{}]{0,60}[A-Za-z0-9)]!)(\s*['"`<])/g)].map((m) => m[2]).filter((h) => !/[=&|]\s*!|!\s*=|\(!|\w!\w/.test(h) && !/^\s*(!|if\b|return\b)/.test(h));
          same(`the ready-made ${id} app's words never end in an exclamation mark`, shout, []);
          // One id names one thing (18 December: the running app's shoe sheet had a Save button called sh-save, so its run
          // sheet, also sh-save, never opened, and a run could not be saved).
          const ids = [...page.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
          same(`the ready-made ${id} app gives each id to one thing`, [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))], []);
          // Christmas is a fir tree (19 December: the kit's round tree reads as a female sign at the size of an icon, and the
          // countdown app's quick start still used it after its holiday list had moved on).
          const xmas = [...page.matchAll(/\[[^\[\]]*\b(Christmas|Xmas)\b[^\[\]]*\]|\{[^{}]*\b(Christmas|Xmas)\b[^{}]*\}/g)].map((m) => m[0]).filter((t) => /['"]tree['"]/.test(t)).map((t) => t.slice(0, 60));
          same(`the ready-made ${id} app draws Christmas as a fir tree`, xmas, []);
        }
        // A class written again, even unchanged, wakes the kit's own watcher (19 December: every page with settings redrew
        // itself every 60 ms, for ever): the kit adds a class only when it is not there yet.
        same('the kit never writes a class it already has on every pass', [/s\.classList\.add\('ui-settings'\);/.test(kitJs.replace(/if \(!s\.classList\.contains\('ui-settings'\)\) s\.classList\.add\('ui-settings'\);/g, '')), /nav\.classList\.add\('show-title'\); nav\.setAttribute/.test(kitJs)], [false, false]);
        same('text boxes never take the page\'s pretty wrapping', /textarea, \[contenteditable\] \{ text-wrap: wrap; \}/.test(kitCss), true);
        same('a picked colour drops the pinned accent from both pins', kitAccent('<html data-seed="#111111" data-pin="bg:#fff;accent:#111111" data-pin-dark="bg:#000;accent:#222222">', '#3355ee').includes('accent:'), false);
      }
      {
        // What brings people back (22 December 2026; Julian for the third time: no feature goes into every app). One table,
        // src/lib/brings.ts, says which kind may count days in a row, slide up the small sheet at 3, 7, 30 and 100 days, or
        // offer a daily reminder. Read here beside every ready-made page; tests/streaks.py taps through the same in a browser.
        const { BRINGS, NOT_A_STREAK, bringsLine } = await server.ssrLoadModule('/src/lib/brings.ts');
        const { MODEL_IDS } = await server.ssrLoadModule('/src/lib/models.ts');
        const { SORTS } = await server.ssrLoadModule('/src/lib/kinds.ts');
        same('the table of what brings people back has a row for every ready-made app and every general sort, and no other', Object.keys(BRINGS).sort(), [...MODEL_IDS, ...SORTS].sort());
        for (const [id, r] of Object.entries(BRINGS)) {
          const b = r.brings, each = b.length > 0 && new Set(b).size === b.length && b.every((x) => ['streak', 'target', 'due', 'week', 'none'].includes(x));
          same(`the ${id} row says what brings people back, how often and why`, [each, ['yes', 'own', 'no'].includes(r.sheet), typeof r.remind, r.often.length > 5 && r.why.length > 20, bringsLine(id).startsWith(id + ': ')], [true, true, 'boolean', true, true]);
          // Days in a row only where it is done every day: never beside a number of times a week, never with nothing. The
          // sheet counts days in a row, so it needs them; a kind nothing brings back each day is never reminded each day.
          same(`the ${id} row makes sense`, [b.includes('streak') && b.includes('week'), b.includes('none') && b.length > 1, r.sheet === 'yes' && !b.includes('streak'), r.remind && (b.includes('none') || b[0] === 'week')], [false, false, false, false]);
          same(`the ${id} row's words are plain`, [r.often, r.why].filter((x) => /[!\u2014]/.test(x)), []);
        }
        for (const id of MODEL_IDS) {
          // the page without the notes we write to ourselves
          let page = readFileSync(root + `kit/models/${id}.html`, 'utf8').replace(/<!--[\s\S]*?-->/g, ' ').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[\s;{}(),])\/\/[^\n]*/g, '$1');
          const has = BRINGS[id].brings.includes('streak');
          for (const n of NOT_A_STREAK[id] || []) {
            same(`"${n.words}" is still in the ready-made ${id} app, with its reason in brings.ts`, [page.includes(n.words), n.why.length > 5, has], [true, true, false]);
            page = page.split(n.words).join(' ');
          }
          same(`the ready-made ${id} app has no days in a row, as its row in brings.ts says`, has ? [] : [...page.matchAll(/.{0,30}(?:streak|in a row|\bUI\.dots\().{0,30}/gi)].map((m) => m[0].trim()), []);
          same(`the ready-made ${id} app counts days in a row with the kit, or not at all`, /\bUI\.streak\(/.test(page), has);
          same(`the ready-made ${id} app has the small sheet only if its row allows it`, /\bUI\.milestone\(/.test(page), BRINGS[id].sheet === 'yes');
          // Opened new, nobody is greeted by a nought (pick A). A clock may stand at 0:00 before it is started, and the four
          // named here are counters filled in before they are seen. What a script writes is read in the browser (streaks.py).
          const still = page.slice(page.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, ' ');
          same(`the ready-made ${id} app's page never has a lone 0 or 0% written on it`, [...still.matchAll(/<(\w+)([^>]*)>\s*[£$€]?0\s*%?\s*<\/\1>/g)].map((m) => m[0]).filter((h) => !/\sid="(fl-learn|fl-know|q-days|l-v)"/.test(h)), []);
        }
        // The kit's sums, on days worked out by hand: one freeze a week, Monday to Sunday, covers one missed day.
        const kitJs = readFileSync(root + 'kit/v1/kit.js', 'utf8');
        const cut = (from, to) => kitJs.slice(kitJs.indexOf(from), kitJs.indexOf(to, kitJs.indexOf(from)));
        const sums = cut('  function ymd(d)', '  // o: {month: Date, mark(key)') + cut('  function dayNo(k)', '  // UI.dots(el, run, o) draws');
        const on = (day) => new Function('Date', 'var FIRST = 1;' + sums + '\nreturn streak;')(class extends Date {
          constructor(...a) { if (a.length) super(...a); else super(day + 'T12:40:00'); }
          static now() { return new Date(day + 'T12:40:00').getTime(); }
        });
        const dec = (...ds) => ds.map((d) => '2026-12-' + String(d).padStart(2, '0'));
        const told = (day, days, o, ask = []) => { const r = on(day)(days, o); return [r.n, r.best, r.total, r.spare, r.frozen, ...ask.map((k) => r.state('2026-12-' + String(k).padStart(2, '0')))]; };
        const week = dec(7, 8, 9, 10, 11); // Monday to Friday
        same('days in a row: five days, and today is not missed until it is over', [told('2026-12-11', week), told('2026-12-12', week, null, [12])], [[5, 5, 5, true, ''], [5, 5, 5, true, '', 'today']]);
        same('days in a row: one missed day is covered by the week\'s freeze', told('2026-12-13', [...week, ...dec(13)], null, [11, 12, 13, 14]), [6, 6, 6, false, '2026-12-12', 'done', 'freeze', 'done', 'next']);
        same('days in a row: a second one in the same week ends it, and the best is kept', [told('2026-12-17', [...week, ...dec(13, 14)], null, [15, 16, 17]), told('2026-12-17', [...week, ...dec(13, 14, 17)])], [[0, 7, 7, false, '', 'freeze', 'missed', 'today'], [1, 7, 8, false, '']]);
        same('days in a row: a new freeze each Monday', told('2026-12-15', [...week, ...dec(13, 15)], null, [12, 14]), [7, 7, 7, false, '2026-12-14', 'freeze', 'freeze']);
        same('days in a row: a day it is not meant for neither counts nor breaks', told('2026-12-14', [...week, ...dec(14)], { off: (k) => [0, 6].includes(new Date(k + 'T12:00').getDay()) }, [12, 13]), [6, 6, 6, true, '', 'off', 'off']);
        same('days in a row: any order, repeats and a day to come', told('2026-12-09', dec(9, 7, 8, 7, 20)), [3, 3, 3, true, '']);
        same('days in a row: the nights the clocks change', [on('2026-10-27')(['2026-10-24', '2026-10-25', '2026-10-26', '2026-10-27']).n, on('2026-03-30')(['2026-03-28', '2026-03-29', '2026-03-30']).n], [4, 3]);
        same('days in a row: nothing yet', [told('2026-12-11', []), on('2026-12-11')([]).note], [[0, 0, 0, true, ''], '']);
      }
      {
        // First-time tips (0.51): every ready-made app has a few, each pointing at something its page really has.
        const { MODEL_TOUR, modelIdOf, tourOf, tipsOfNote, unseenTips, TOUR_SCRIPT } = await server.ssrLoadModule('/src/lib/tour.ts');
        const { MODEL_IDS } = await server.ssrLoadModule('/src/lib/models.ts');
        const { frameDoc: fd, peekDoc, closeOf } = await server.ssrLoadModule('/src/lib/make.ts');
        for (const id of MODEL_IDS) {
          const page = readFileSync(root + `kit/models/${id}.html`, 'utf8');
          const plan = MODEL_TOUR[id];
          same(`the ready-made ${id} app is known by its page and has two to four tips`, [modelIdOf(page), !!plan && plan.tips.length >= 2 && plan.tips.length <= 4], [id, true]);
          for (const t of plan ? plan.tips.concat(plan.wait ? [{ sel: plan.wait, say: 'wait' }] : [], plan.tips.filter((x) => x.need).map((x) => ({ sel: x.need, say: 'wait' }))) : []) {
            const missing = (t.sel.match(/#[\w-]+|\.[\w-]+|\[[^\]]+\]/g) || []).filter((k) => {
              if (k[0] === '#') return !page.includes(`id="${k.slice(1)}"`);
              if (k[0] === '.') return !new RegExp(`["' ]${k.slice(1)}["' ]`).test(page);
              const [a, v] = k.slice(1, -1).split('=');
              return v ? !page.includes(`${a}="${v}"`) && !page.includes(`${a}=${v}`) : !page.includes(a);
            });
            same(`the ${id} tip "${t.say}" points at something the page has`, missing, []);
            same(`the ${id} tip "${t.say}" is one short sentence`, t.say === 'wait' || (t.say.length <= 75 && /[.?!]$/.test(t.say) && !/[—–]/.test(t.say)), true);
          }
        }
        const note = (x) => `<!doctype html><html><body><p>x</p><!--TOUR: ${x}--></body></html>`;
        same('an app the AI wrote gives its tips, three at most, each checked', [
          (tipsOfNote(note('[{"sel":"#add","say":"Tap + to add a plant."},{"sel":".row .tick","say":"Tick it off."}]')) || []).map((t) => t.sel).join(','),
          tipsOfNote(note('not json')),
          (tipsOfNote(note('[{"sel":"#a","say":"One."},{"sel":"<b>","say":"Bad."},{"sel":"#b","say":"x"},{"sel":"#c","say":"Three."},{"sel":"#d","say":"Four."},{"sel":"#e","say":"Five."}]')) || []).map((t) => t.sel).join(','),
          tipsOfNote('<!doctype html><html><body></body></html>'),
          (tipsOfNote(note('[{"sel":"#add","say":"Add one."},{"sel":"#set","say":"Turn things on or off."},{"sel":"[data-settings]","say":"Your settings."}]')) || []).map((t) => t.sel).join(','),
        ], ['#add,.row .tick', null, '#a,#c,#d', null, '#add']);
        same('tips already seen are left out, and none once turned off', [
          (unseenTips(note('[{"sel":"#a","say":"One."},{"sel":"#b","say":"Two."}]'), ['#a']) || { tips: [] }).tips.map((t) => t.sel).join(','),
          unseenTips(note('[{"sel":"#a","say":"One."}]'), 'off'),
          unseenTips(note('[{"sel":"#a","say":"One."}]'), ['#a']),
          tourOf('<html><body></body></html>'),
        ], ['#b', null, null, null]);
        same('a tips note written after the page ends is kept inside it', [/<!--TOUR: \[\]--><\/body><\/html>$/.test(closeOf('<!doctype html><html><body><p>x</p></body></html>\n<!--TOUR: []-->')), closeOf('<!doctype html><html><body><p>x</p></body></html><!--IDEAS: a | b | c--><!--TOUR: []-->').includes('<!--IDEAS: a | b | c--><!--TOUR: []--></body>')], [true, true]);
        const inner = TOUR_SCRIPT.slice('<script>'.length, -'</script>'.length);
        same('the tips script cannot end its own script element or open a comment', [TOUR_SCRIPT.startsWith('<script>') && TOUR_SCRIPT.endsWith('</script>'), /<\/script/i.test(inner), inner.includes('<!--')], [true, false, false]);
        const pg = '<!doctype html><html><head></head><body><p>x</p></body></html>';
        same('a live app gets the tips script once, a preview and a peek none', [fd(pg, true).split('if (window.__tips) return').length - 1, fd(pg, false).includes('window.__tips'), peekDoc(pg, {}).includes('window.__tips')], [1, false, false]);
      }
      {
        // Their first things, typed in while it is written (0.17.2): read with an example per field, four fields at most.
        const b = readBrief('{"t":"first","what":"your nan\'s tablets","fields":[{"id":"name","label":"Tablet","type":"text","need":true,"eg":"Amlodipine"},{"id":"dose","label":"Dose","type":"words","eg":"5mg"},{"id":"when","label":"Taken at","type":"date"},{"id":"a","label":"A"},{"id":"b","label":"B"}]}\n', true);
        same('first things are read, four fields at most, each with its example', [b.first && b.first.what, b.first && b.first.fields.map((f) => [f.id, f.type, f.need, f.eg].join(':')).join(',')], ["your nan's tablets", 'name:text:true:Amlodipine,dose:text:false:5mg,when:date:false:,a:text:false:']);
        same('the writing is told they are typed in, with the field ids', impText(b).startsWith("your nan's tablets, typed in by the person") && impText(b).includes('name (Tablet, text, always there)'), true);
        same('bringing things in wins over typing them in', readBrief('{"t":"first","what":"x","fields":[{"id":"n","label":"N"}]}\n{"t":"imp","what":"y","fields":[{"id":"t","label":"T"}]}\n', true).first, null);
        same('first things with no fields are dropped', readBrief('{"t":"first","what":"x","fields":[]}\n', true).first, null);
      }
      {
        // What every app already is is never an option (16 December: "Free to use" offered for a Cal AI copy).
        const opts = ['Free to use', 'No ads', 'Saved meals', 'Free, no ads and private', 'Copy yesterday', 'Works offline', 'Free meal ideas'].map((l) => ({ l, eg: 'x' }));
        const q = readBrief(`{"t":"q","id":"q1","when":"design","ask":"What would you love it did?","pick":"many","opts":${JSON.stringify(opts)}}\n`, true).qs[0];
        same('options that only say what every app already is are left out', q.opts.map((o) => o.l), ['Saved meals', 'Copy yesterday', 'Free meal ideas']);
      }
      {
        // A question whose words ask for several answers takes several, whatever it was marked (13 December).
        const q = (ask, pick) => readBrief(`{"t":"q","id":"q1","when":"design","ask":${JSON.stringify(ask)},"pick":"${pick}","opts":[{"l":"A","eg":"a"},{"l":"B","eg":"b"},{"l":"C","eg":"c"}]}\n`, true).qs[0].pick;
        same('several answers by its words', [
          q('Which indicators do you want to watch?', 'one'),
          q('What gets in the way? Pick all that apply', 'one'),
          q('Which kinds of plant do you keep?', 'one'),
          q('Which class are you in?', 'one'),
          q('Which bus do you take?', 'one'),
          q('How much do you know about macro?', 'one'),
          q('Which is your main goal?', 'one'),
          q('What do you wish it did?', 'many'),
        ], ['many', 'many', 'many', 'one', 'one', 'one', 'one', 'many']);
      }
      same('a half-written line waits', readBrief('{"t":"app","name":"Tal', false).name, '');
      same('the last line counts once the writing has ended', readBrief('{"t":"app","name":"Tally","kind":"k"}', true).name, 'Tally');
      same('a decline', [readBrief('{"t":"no","care":true}\n', true).no, readBrief('{"t":"no","care":false}\n', true).no], ['declined_care', 'declined']);
      // Other names to pick from (never the first name again, never twice), and what a named app already does.
      const named = readBrief('{"t":"app","name":"Deckhand","alt":["Recall","deckhand","Flipside","Recall","","Cram","Extra"],"kind":"k","like":"Quizlet"}\n{"t":"has","items":["Flashcards","","Learn","Test"]}\n', true);
      same('other names', named.alt, ['Recall', 'Flipside', 'Cram']);
      same('what the named app has', named.has, ['Flashcards', 'Learn', 'Test']);
      same('no other names, none', readBrief('{"t":"app","name":"T","kind":"k"}\n', true).alt, []);
      const { renameApp, frameDoc: frame } = await server.ssrLoadModule('/src/lib/make.ts');
      same(
        'a picked name replaces the AI\'s, in capitals too, but not inside words or code names',
        renameApp('<title>Deckhand</title><h1>DECKHAND</h1><p>Deckhand, your sets.</p><script>let deckhandSets=1;host.get("Deckhands")</script>', 'Deckhand', 'Flipside'),
        '<title>Flipside</title><h1>FLIPSIDE</h1><p>Flipside, your sets.</p><script>let deckhandSets=1;host.get("Deckhands")</script>',
      );
      same('a name with a dollar sign stays as typed', renameApp('<h1>Deckhand</h1>', 'Deckhand', 'Cash $1'), '<h1>Cash $1</h1>');
      // A quote in a name ended the words round it in the app's code, so nothing in the app ran, and it was sent for repair
      // again and again (22 December 2026, the review of 0.85.0). In code it is written the way code writes one.
      for (const name of ["Mum's list", 'My "best" list', 'Back`tick', 'Up \\ down', 'x</script>y', 'Cash ${1}']) {
        const page = "<title>Deckhand</title><h1>Deckhand</h1><script>var a='Welcome to Deckhand',b=\"Deckhand export\",c=`DECKHAND`;window.out=a+'|'+b+'|'+c</script>";
        const named = renameApp(page, 'Deckhand', name);
        const code = named.slice(named.indexOf('<script>') + 8, named.lastIndexOf('</script>'));
        const win = {};
        let said = '';
        try {
          new Function('window', code)(win);
          said = win.out;
        } catch (e) {
          said = 'broken: ' + e.message;
        }
        same(`an app renamed to ${name} still runs, with its name in it`, said, `Welcome to ${name}|${name} export|${name.toUpperCase()}`);
        same(`and ${name} comes out again as it went in`, renameApp(named, name, 'Deckhand'), page);
      }
      same('a picked colour is laid over the accent', [frame('<!doctype html><html><head></head><body></body></html>', false, undefined, null, null, '#16a34a').includes(':root{--accent:#16a34a !important}'), frame('<!doctype html><html><head></head><body></body></html>', false, undefined, null, null, 'red;}body{x').includes('--accent')], [true, false]);
      // Colours that read (13 December, night): a neon lime picked for an app on a cream page could hardly be seen.
      {
        const { readable, contrast, shownAccent, readBrief: rb } = await server.ssrLoadModule('/src/lib/make.ts');
        const cream = '#fff6e8';
        const lime = readable('#9fff1a', cream);
        same('a neon lime on cream is made to read', contrast(lime, cream) >= 3, true);
        same('a colour that already reads is left exactly as it is', [readable('#4255ff', '#f6f7fb'), readable('#ffd166', '#103b2c'), readable('#ffffff', '#110033', 7)], ['#4255ff', '#ffd166', '#ffffff']);
        same('a pale colour on a dark page is made lighter, not darker', contrast(readable('#2a3a2a', '#0b1020'), '#0b1020') >= 3, true);
        same('anything that is not a colour is left alone', [readable('red', cream), readable('#9fff1a', 'cream')], ['red', '#9fff1a']);
        const lk = rb('{"t":"look","id":"l1","name":"Level up","line":"Bright","bg":"#fff6e8","card":"#ffffff","ink":"#c9b8a6","acc":"#ff7a1a","acc2":"#ffcd1f","font":"round","corner":"pill"}\n', true).looks[0];
        same('a look always reads: text at 7 to 1, the accent at 3 to 1, the second accent left as it is', [contrast(lk.ink, lk.bg) >= 7, contrast(lk.acc, lk.bg) >= 3, lk.acc2, lk.bg, lk.card], [true, true, '#ffcd1f', '#fff6e8', '#ffffff']);
        const page = '<!doctype html>\n<!--\nNAME: Urge Log\nIDEA: x\nPALETTE: #fff6e8, #ff7a1a, #ffffff\n-->\n<html><head></head><body></body></html>';
        same('a lime picked before is shown made to read on the app\'s own page', [contrast(shownAccent('#9fff1a', page), cream) >= 3, shownAccent('#9fff1a', '<html></html>'), shownAccent('nope', page)], [true, '#9fff1a', null]);
        same('and the frame lays the readable one over the app', frame(page, true, undefined, null, null, '#9fff1a').includes('--accent:#9fff1a'), false);
      }
      {
        const { FONTS, fontById, fontsFor } = await server.ssrLoadModule('/src/lib/fonts.ts');
        same('no handwriting font is offered or known, and an app that picked one keeps its own font', [FONTS.some((f) => !['sans', 'serif', 'mono', 'round'].includes(f.kind)), fontById('caveat')], [false, null]);
        same('every look is offered six fonts that exist', ['grotesk', 'serif', 'mono', 'round', 'anything'].map((k) => fontsFor(k).length), [6, 6, 6, 6, 6]);
        const offered = new Set(['grotesk', 'serif', 'mono', 'round'].flatMap((k) => fontsFor(k).map((f) => f.id)));
        same('never offered: the logo\'s font, or the fonts that make a page look AI-made', ['schibsted', 'instrument', 'jetbrains'].filter((id) => offered.has(id)), []);
        same('but an app that picked one before keeps it', ['schibsted', 'instrument', 'jetbrains'].map((id) => !!fontById(id)), [true, true, true]);
        const fs = await import('node:fs');
        const missing = FONTS.flatMap((f) => [...new Set([f.display, f.body])].map((fam) => fam.replace(/^ea-/, ''))).filter((n) => !fs.existsSync(`public/fonts/${n}-400.woff2`));
        same('every font has its file', missing, []);
      }
      const ans = { q1: { picks: ['Press-ups'], own: '' }, q2: { picks: ['1', '3'], own: 'and a cheer' }, q3: { picks: [], own: '', auto: true }, s1: { picks: [], own: 'Sam <b>' }, s2: { picks: ['History'], own: 'Latin' } };
      same('answers, in words', answersText(b, ans), 'What for?\n- Press-ups (Sets)\n\nSeven options?\n- 1\n- 3\n- In their own words: and a cheer\n\nOne option only?\n- (left to you: decide for them, generously)');
      same('the set-up questions, in words', setupText(b), 's1: Your name? [they type: First name]\ns2: Which sets? [any of: Spanish | History]');
      same('the set-up answers', setupValues(b, ans), { s1: 'Sam <b>', s2: ['History', 'Latin'] });
      same('a look in their own words', lookLine('pastel, like a diary'), 'In their own words: pastel, like a diary');
      same('no look chosen', lookLine(''), '');
      const design = '<!doctype html>\n<!--\nNAME: Tally\n-->\n<html><head><title>Tally</title><style>' + 'a{color:red}'.repeat(90) + '</style></head>\n<body><h1>Draft home</h1></body></html>';
      const code = '<body><h1 id="v">v1</h1>' + '<p>x</p>'.repeat(60) + '<script>window.x=1</script></body></html>';
      const made = joinApp(design, code);
      if (!made.ok || !made.html.startsWith('<!doctype html>') || !made.html.includes('a{color:red}') || !made.html.includes('window.x=1') || made.html.includes('Draft home') || (made.html.match(/<body/g) || []).length !== 1) problems.add('joining a designed head to a written body must give one whole page with the style, the script and one body');
      const spriteDesign = design.replace('<body><h1>Draft home</h1>', '<body><svg style="display:none"><symbol id="star" viewBox="0 0 24 24"><path d="M12 2l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7z"/></symbol><symbol id="face"><circle r="9"/></symbol></svg><h1>Draft home</h1>');
      const usesStar = '<body class="app"><svg><use href="#star"/></svg><svg><use xlink:href="#own"/></svg><svg style="display:none"><symbol id="own"><rect/></symbol></svg>' + '<p>x</p>'.repeat(60) + '<script>window.x=1</script></body></html>';
      const carried = joinApp(spriteDesign, usesStar);
      same('drawings the written body uses but left in the design are carried across, once, and nothing else', [carried.ok, (carried.ok ? carried.html.match(/<symbol id="star"/g) || [] : []).length, carried.ok && carried.html.includes('<symbol id="face"'), carried.ok && carried.html.indexOf('<symbol id="star"') > carried.html.indexOf('<body class="app">')], [true, 1, false, true]);
      const parts = design.replace('<body><h1>Draft home</h1>', '<body><svg width="0"><defs><g id="pot"><g><path d="M1 1"/></g></g><path id="leaf" d="M2 2"/></defs><symbol id="pc-fern"><use href="#leaf"/><use href="#pot"/></symbol><symbol id="pc-ivy"><use href="#pot"/></symbol><symbol id="zz"/><symbol id="rose"/></svg>');
      const picks = joinApp(parts, code.replace('window.x=1', 'window.x=(k)=>`<svg><use href="#pc-${k}"/></svg><use href="#${["rose"][0]}"/>`'));
      same('what a carried drawing uses comes too, and those a script picks by the start of their name (25 December: plants without pots)', [picks.ok, ...['id="pc-fern"', 'id="pc-ivy"', '<g id="pot"><g><path d="M1 1"/></g></g>', '<path id="leaf" d="M2 2"/>', 'id="rose"', 'id="zz"'].map((x) => picks.ok ? picks.html.split(x).length - 1 : -1)], [true, 1, 1, 1, 1, 1, 0]);
      same('a written body that defines its own drawings is left as it is', joinApp(spriteDesign, code).ok && !joinApp(spriteDesign, code).html.includes('<symbol'), true);
      const ed = (f, t) => `<<<<<<< SEARCH\n${f}\n=======\n${t}\n>>>>>>> REPLACE`;
      const pg = '<h1>A</h1>\n<p>one</p>\n<p>two</p>\n<p>two</p>';
      same('edits apply in order, each found once', applyEdits(pg, ed('<h1>A</h1>', '<h1>B</h1>') + '\n' + ed('<p>one</p>', '<p>1</p>')), { ok: true, html: '<h1>B</h1>\n<p>1</p>\n<p>two</p>\n<p>two</p>', n: 2 });
      {
        // The questions depend on the kind of thing (20 Dec 2026, lib/kinds.ts).
        const { stepsFor, keepQs } = await server.ssrLoadModule('/src/lib/kinds.ts');
        const { noneOf } = await server.ssrLoadModule('/src/lib/make.ts');
        const B = (o) => ({ name: 'x', kind: '', like: '', sort: '', copy: '', ...o });
        const pick = (st) => [st.sort, st.copy, st.look, st.font, st.lookQs];
        same('a named game gets no look, font or colour questions', pick(stepsFor(B({ kind: 'american football game', sort: 'game', copy: 'Retro Bowl', like: 'Retro Bowl' }), 'make me retro bowl')), ['game', 'Retro Bowl', false, false, 0]);
        same('a copy the AI names that is not in their words does not count', stepsFor(B({ sort: 'tracker', copy: 'MyFitnessPal' }), 'a calorie tracker').copy, '');
        same('a game with nothing named gets no app look cards and one look question', pick(stepsFor(B({ kind: 'basketball game' }), 'a basketball game')), ['game', '', false, false, 1]);
        same('an app keeps its look cards and font, and is asked for no colour', pick(stepsFor(B({ kind: 'tap counter' }), 'a tally counter')), ['tracker', '', true, true, 0]);
        same('a named app of another kind gets no look questions either', pick(stepsFor(B({ kind: 'flashcards', sort: 'learning', like: 'Quizlet, Anki' }), 'make me a quizlet')).slice(1, 4), ['Quizlet', false, false]);
        same('the AI\'s look questions are kept only as many as the kind allows', keepQs([{ ask: 'How should the game look?' }, { ask: 'How should it be drawn?' }, { ask: 'Which mode?' }], 1).map((q) => q.ask), ['How should the game look?', 'Which mode?']);
        {
          // Twenty typed starts (20 Dec 2026, Julian: "planner for school" was offered a board game and a tiny town).
          // A separate checker reads box plus each chip: it must stay the same kind of app, add one concrete thing, never
          // a surprise outside a game, and never repeat what is typed.
          const { suggest, kindOf } = await server.ssrLoadModule('/src/lib/suggest.ts');
          const STARTS = ['planner for school', 'tracker for my', 'a game like', 'calorie', 'list for', 'planner for meals', 'tracker for my sleep', 'timer for studying', 'flashcards for French', 'budget', 'habit tracker', 'journal for my mood', 'workout', 'water tracker', 'chore chart for the kids', 'revision planner', 'period tracker', 'shopping list', 'game for times tables', 'meal planner'];
          const SURPRISE = /(board game|tiny town|pixel|robot|dragon|pirate|monster|castle|cat beside|tree|garden|jungle|pet|moon face|sassy|judgy|spaceship|confetti|video game)/i;
          for (const st of STARTS) {
            const box = st + ' ';
            const chips = suggest(box);
            const kind = kindOf(box);
            for (const c of chips) {
              const wish = c.next.trim();
              const k2 = kindOf(wish);
              const bad = [];
              if (kind && k2 !== kind) bad.push('changes the kind of app');
              if (kind && kind !== 'game' && kind !== 'timer' && SURPRISE.test(c.label)) bad.push('a surprise outside a game');
              if (!wish.toLowerCase().startsWith(st.toLowerCase())) bad.push('does not continue what is typed');
              const words = c.label.toLowerCase().split(/\s+/).filter((w) => w.length > 3 && !/^(with|like|that|from|where|about)$/.test(w)); // a turn begun is finished with its own first word
              if (words.some((w) => st.toLowerCase().split(/\s+/).includes(w))) bad.push('repeats a typed word');
              if (bad.length) problems.add(`chip "${c.label}" after "${st}": ${bad.join(', ')}`);
            }
            if (chips.length > 4) problems.add(`more than four chips after "${st}"`);
          }
          // A box that ends in the middle of a turn ("for my", "with a") gets what finishes it, never the same words again, and
          // never one that starts another turn (22 December 2026).
          const ends = (box) => suggest(box).map((c) => c.next.trim());
          const mine = ends('tracker for my '); // since 23 December 2026 the ranker chooses which, so what is held is their form
          same('"tracker for my" is finished, not started again', [mine.length >= 2 && mine.length <= 4, new Set(mine).size === mine.length, mine.every((x) => /^tracker for my [a-z]+$/.test(x))], [true, true, true]);
          same('"timer with" is finished', ends('timer with '), ['timer with breaks', 'timer with a sound at the end', 'timer with a daily goal', 'timer with a history']);
          same('"list for the" has nothing that begins so', ends('list for the '), []);
          for (const st of STARTS)
            for (const mid of ['for', 'for my', 'for the', 'with', 'with a', 'that', 'like', 'like a', 'to'])
              for (const wish of ends(`${st} ${mid} `))
                if (/\b(for|with|that|like|to)( (my|the|a))? (for|with|that|like|to|and)\b(?!-)/i.test(wish.slice(st.length))) problems.add(`a chip after "${st} ${mid}" makes "${wish}"`);
          const school = suggest('planner for school ').map((c) => c.label);
          same('"planner for school" gets timetable, homework, exams, revision', school, ['with my timetable', 'with homework due dates', 'with exam countdowns', 'for revision']);
          // Nothing on a button that an app here cannot do (22 December 2026: "with reminders", "shared with family", "that translates
          // meows" and a horoscope were on them).
          const said = readFileSync(new URL('../src/lib/suggest.ts', import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n').match(/(['"])(?:(?!\1).)+\1/g) || [];
          const cannot = said.filter((x) => /remind|notif|\balarm|shared? with|both parents|reads? (his|her|my) mind|translat|horoscope|astrolog|zodiac|tarot|my sign\b|widget|\bsync|my bank|scanner/i.test(x));
          if (said.length < 200 || cannot.length) problems.add(`a button under the box offers what no app here can do: ${cannot.join(', ') || 'none read'}`);
          // Under 18 nothing brings up calories, weight or fasting; whoever typed the word themselves is answered as ever.
          const { read, write } = await server.ssrLoadModule('/src/lib/store.ts');
          const had = read('settings', null);
          const heavy = (box) => suggest(box).map((c) => c.next).filter((x) => /calor|macro|fast|weight|diet/i.test(x));
          const everyBox = [...STARTS.filter((x) => !/calor|weight/i.test(x)), 'tracker', 'planner', 'timer', 'ca', 'cal', 'mac', 'di', 'fa', 'fas', 'tracker for ', 'tracker for my ', 'something for my dinner '];
          write('settings', { ...(had || {}), age: 'teen' });
          const teen = everyBox.flatMap(heavy);
          // Nor the first screen's sliding phones, nor the library's Make another.
          const { examplesFor, cardsFor } = await server.ssrLoadModule('/src/lib/examples.ts');
          const off = (l) => l.map((e) => e.words).filter((x) => /calor|macro|fast|weight|diet/i.test(x));
          same('under 18: the first screen and Make another', [off(examplesFor()), off(cardsFor({ age: 'teen' }, 30)), off(cardsFor({ age: 'teen', made: ['weight training', 'fast fives', 'diet coke'].map((name) => ({ name, wish: name })) }, 30)), examplesFor().length > 10], [[], [], [], true]);
          const asked = suggest('calorie ').map((c) => c.next.trim());
          write('settings', { ...(had || {}), age: 'adult' });
          const adult = everyBox.flatMap(heavy);
          write('settings', had || {});
          same('under 18: no button about calories, weight or fasting', teen, []);
          if (adult.length < 4) problems.add(`the check for under 18s has nothing to find: an adult sees only ${JSON.stringify(adult)}`);
          same('under 18, the word typed by themselves: answered as ever', asked, ['calorie tracker']);
        }
        {
          // Nothing we count names a health app (lib/track.ts, row 5.4 of tests/launch.md), whichever way it is called.
          const { fit, aboutHealth } = await server.ssrLoadModule('/src/lib/track.ts');
          same(
            'no count names a health app',
            [fit('app_make', { stage: 'done', model: 'periods' }), fit('app_tour', { model: 'quit', how: 'off' }), fit('tool_tab', { def: 'weight', tab: 'chart' }), fit('idea_tap', { key: 'kit-pregnancy', place: 2, top: 5 }), fit('app_part', { model: 'periods', id: 'fertile', on: true }), fit('start_chip', { label: 'for my period' }), fit('request', { at: 'fit:sleep' })],
            [{ stage: 'done', model: 'health' }, { model: 'health', how: 'off' }, { def: 'health' }, { key: 'health', place: 2 }, { model: 'health', on: true }, { label: 'health' }, { at: 'fit:health' }],
          );
          same('and the others still say which', [fit('app_make', { model: 'budget' }), fit('idea_tap', { key: 'kit-golf', place: 1, top: 0 }), fit('start_chip', { label: 'for chores' })], [{ model: 'budget' }, { key: 'kit-golf', place: 1, top: 0 }, { label: 'for chores' }]);
          same('the age is in none', fit('age_set', { age: 'teen' }), null);
          same('nor that somebody\'s words worried us', fit('app_make', { stage: 'fail', why: 'declined_care' }), { stage: 'fail', why: 'declined' });
          const health = ['calories', 'weight', 'fasting', 'periods', 'pregnancy', 'baby', 'sleep', 'skincare', 'meditate', 'quit', 'water', 'workouts'];
          same('each of our health apps is one', health.filter((m) => !aboutHealth(m)), []);
        }
        {
          // The shelf's search (lib/match.ts): a real word is never taken for one of ours spelt wrong (22 December 2026: "hamster"
          // brought the gym log and "cancer" the subscriptions), what is spelt wrong still is, and "to do" is the to-do list.
          const { match } = await server.ssrLoadModule('/src/lib/match.ts');
          const first = (t) => { const m = match(t); return m.care ? 'care' : m.sure ? m.ids[0] : ''; };
          const none = ['hamster', 'cancer', 'steak', 'reindeer', 'receipt', 'waitress', 'religion', 'stranger', 'launch', 'organic', 'contact', 'mutilation', 'germany', 'things to do in leeds', 'things to do in london with kids', 'my hamster', 'cancer treatment'];
          same('a real word is not a spelling mistake', none.filter(first), []);
          const right = { hamstrings: 'workouts', calroies: 'calories', calender: 'planner', medatation: 'meditate', excercise: 'workouts', buget: 'budget', 'to do': 'todo', 'things to do': 'todo', 'things to do today': 'todo', 'my to do': 'todo', 'to do list': 'todo' };
          same('what is spelt wrong is still understood, and "to do" is the to-do list', Object.keys(right).filter((t) => first(t) !== right[t]).map((t) => `${t}: ${first(t)}`), []);
        }
        same('a copy is never named after the original', readBrief('{"t":"app","name":"Retro Bowl","alt":["Gridiron Manager","Pixel Football"],"kind":"game","sort":"game","copy":"Retro Bowl"}\n', true).name, 'Gridiron Manager');
        same('never "Not sure yet"', [noneOf({ none: 'Not sure yet' }), noneOf({ none: '' }), noneOf({ none: 'Keep it as it is' }), noneOf({ none: '', pick: 'many' })], ['You choose', 'You choose', 'Keep it as it is', 'Keep it simple']);
      }
      same('an edit that gives a second element an id already used is caught; ids already shared before are not blamed', [newDupIds('<div id="burnday"></div><p id="x"></p><p id="x"></p>', '<div id="burnday"></div><div id="burnday" hidden></div><p id="x"></p><p id="x"></p>'), newDupIds('<a id="a"></a>', '<a id="a"></a><b id="b"></b>')], [['burnday'], []]);
      same('the line under a change is read, plain and short, and its edits still fit', [saidOf('x <!--SAID: Lyrics are bigger! Tap Learn — then see. -->', 'SAID'), saidOf('<!--CANNOT: No microphone here.-->', 'SAID'), saidOf('<!--CANNOT: No microphone here.-->', 'CANNOT'), applyEdits(pg, ed('<h1>A</h1>', '<h1>B</h1>') + '\n<!--SAID: The title says B.-->').ok], ['Lyrics are bigger. Tap Learn, then see.', '', 'No microphone here.', true]);
      same('an edit that is not in the page, or is there twice, applies nothing', [applyEdits(pg, ed('<h2>', 'x')).ok, applyEdits(pg, ed('<p>two</p>', 'x')).ok, applyEdits(pg, 'no edits at all').ok], [false, false, false]);
      // Indented code copied with the wrong spaces still fits (0.17.2), but only when found exactly once and long enough.
      const fn = 'function f() {\n\tlet total = 0;\n\treturn total;\n}\nS.cur={id:1,fin:false};S.next=2;';
      same('lines copied with other spaces at their ends still fit', applyEdits(fn, ed('  let total = 0;\n  return total;', '  let total = 1;\n  return total;')), { ok: true, html: 'function f() {\n\tlet total = 1;\n  return total;\n}\nS.cur={id:1,fin:false};S.next=2;', n: 1 });
      same('a line copied with a space in front still fits', applyEdits(fn, ed(' S.cur={id:1,fin:false};', ' S.cur={id:1,fin:false,music:0};')).ok && applyEdits(fn, ed(' S.cur={id:1,fin:false};', ' S.cur={id:1,fin:false,music:0};')).html.endsWith('S.cur={id:1,fin:false,music:0};S.next=2;'), true);
      same('a loose match found twice, too short, or with other words applies nothing', [applyEdits('\tlet total = 0;\n  let total = 0;', ed('    let total = 0;', 'x')).ok, applyEdits('\t<p>a</p>', ed('  <p>a</p>', 'x')).ok, applyEdits(fn, ed('let sum = 0;\nreturn sum;', 'x')).ok], [false, false, false]);
      same('code that parses, code that does not, and scripts that are not plain code', [scriptsParse('<p>x</p><script>let a = 1;</script>'), scriptsParse("<script>let x = 'it's';</script>"), scriptsParse('<script type="module">import x from "y";</script><script type="application/json">{"a":</script><script src="x.js"></script>')], [true, false, true]);
      same('an edit can delete, and fences around the answer are ignored', applyEdits(pg, '```\n' + ed('\n<p>one</p>', '') + '\n```'), { ok: true, html: '<h1>A</h1>\n<p>two</p>\n<p>two</p>', n: 1 });
      same('a second half that is cut short is not an app', joinApp(design, code.slice(0, code.length - 30)).ok, false);
      // 0.19.1: a whole answer with something after </html>, or one that stops after its last </script> or </body>, is an app.
      same('words after </html> are dropped, and the app kept', [joinApp(design, code + '\n\nHope you love it!').ok, joinApp(design, code + '\n\nHope you love it!').html.endsWith('</html>')], [true, true]);
      same('an IDEAS note written after </html> moves inside', joinApp(design, code.replace(/<!--IDEAS:[^>]*-->/, '') + '\n<!--IDEAS: Add a chart | Count by hand | Dark at night-->').html.includes('<!--IDEAS: Add a chart | Count by hand | Dark at night--></body>'), true);
      same('a second half that ends after its </script> is closed off', joinApp(design, code.replace(/<\/body>\s*<\/html>\s*$/i, '')).ok, true);
      same('a second half that ends after its </body> is closed off', joinApp(design, code.replace(/<\/html>\s*$/i, '')).ok, true);
      same('a second half cut off in the middle of its script is still not an app', joinApp(design, code.slice(0, code.indexOf('<script>') + 30)).ok, false);
      same('a second half that is a whole page is the app', joinApp(design, design.replace('</body>', '<script>1</script></body>')).ok, true);
      same('a declined second half', joinApp(design, '<!--declined:care-->'), { ok: false, why: 'declined_care' });
      same('a note written before the page is left out', [joinApp(design, 'I need to flag one thing first.\n\n' + design.replace('</body>', '<script>1</script></body>')).ok && joinApp(design, 'A note.\n' + design.replace('</body>', '<script>1</script></body>')).html.startsWith('<!doctype html>'), designOf('Note.\n' + design).html.startsWith('<!doctype html>')], [true, true]);
      same('a design with a style and a body can be used', [designOf(design).ok, designOf(design.slice(0, 300)).ok, designOf('<!--declined-->').no], [true, false, 'declined']);
      const handed = frameDoc(made.ok ? made.html : '', true, { s1: 'Sam </script><script>alert(1)' });
      if (handed.includes('</script><script>alert(1)') || !handed.includes('window.host.setup={"s1":"Sam \\u003c/script>')) problems.add('set-up answers must be written into the page so that nothing in them can end the script');
    }
    // When the day's limit starts again, on the phone's own clock: midnight UTC (30 December 2026: "tomorrow", at noon in New York and at nine in the evening).
    {
      const Ai = await server.ssrLoadModule('/src/lib/ai.ts');
      const was = process.env.TZ;
      const at = (zone, when) => ((process.env.TZ = zone), Ai.startsAgain(new Date(when)));
      same('the limit starts again', [at('America/New_York', '2026-12-30T17:00:00Z'), at('America/New_York', '2026-12-31T02:00:00Z'), at('Europe/London', '2026-12-30T17:00:00Z'), at('Europe/London', '2026-07-01T17:00:00Z'), at('Asia/Kolkata', '2026-12-30T21:00:00Z'), at('Asia/Tokyo', '2026-12-30T01:00:00Z')], ['at 7 pm', 'at 7 pm tomorrow', 'at midnight', 'at 1 am tomorrow', 'at 5:30 am', 'at 9 am tomorrow']);
      process.env.TZ = 'America/New_York';
      const said = [Ai.whyNow('address', 'wish'), Ai.whyNow('device_limit', 'answers'), Ai.whyNow('device_limit', 'change')];
      if (!said[0].startsWith('This connection has made all it can today. What you asked for is kept, and it starts again at 7 pm') || !said[1].includes('Your answers are kept, and it starts again at 7 pm') || !said[2].startsWith('No more changes can be made today. What you asked for is kept, and you can send it again at 7 pm')) problems.add('the words at a limit: ' + said.join(' | '));
      if (was === undefined) delete process.env.TZ;
      else process.env.TZ = was;
    }
    // Bringing rows in: reading pasted text and files, cleaning numbers and dates, and matching columns to fields.
    {
      const T = await server.ssrLoadModule('/src/lib/table.ts');
      const X = await server.ssrLoadModule('/src/lib/xlsx.ts');
      const sheetOf = (n) => '<worksheet><sheetData>' + '<row><c><v>1</v></c></row>'.repeat(n) + '</sheetData></worksheet>';
      same('read: a sheet is cut to the rows that are kept before it is read', [30000, 20001, 5].map((n) => [X.firstRows(sheetOf(n)).split('</row>').length - 1, X.firstRows(sheetOf(n)) === sheetOf(Math.min(n, 20001))]), [[20001, true], [20001, true], [5, true]]);
      same('read: Quizlet export (tab, no header)', T.readText('la casa\tthe house\nel perro\tthe dog\n'), [['la casa', 'the house'], ['el perro', 'the dog']]);
      same('read: CSV with quotes', T.readText('Date,Symbol,Profit\n12/03/2024,AAPL,"1,234.50"\n13/03/2024,"TSLA, Inc",(12.30)'), [['Date', 'Symbol', 'Profit'], ['12/03/2024', 'AAPL', '1,234.50'], ['13/03/2024', 'TSLA, Inc', '(12.30)']]);
      same('read: semicolons', T.readText('Datum;Gewinn\n12.03.2024;12,50\n13.03.2024;-3,20'), [['Datum', 'Gewinn'], ['12.03.2024', '12,50'], ['13.03.2024', '-3,20']]);
      same('read: term - definition lines', T.readText('bonjour - hello\nmerci - thank you'), [['bonjour', 'hello'], ['merci', 'thank you']]);
      same('read: a quoted line break stays in its cell', T.readText('a,b\n"one\ntwo",3'), [['a', 'b'], ['one\ntwo', '3']]);
      same('read: blank lines and a byte-order mark', T.readText('﻿a\tb\n\n\nc\td\n'), [['a', 'b'], ['c', 'd']]);
      same('numbers', ['1,234.50', '(12.30)', '−£12.30', '12.30-', '45%', 'USD 1,000', '+3', '', 'abc', '1.2.3'].map((x) => T.readNumber(x, false)), [1234.5, -12.3, -12.3, -12.3, 45, 1000, 3, null, null, null]);
      same('numbers with a decimal comma', ['1.234,50', '12,5', '-3,20'].map((x) => T.readNumber(x, true)), [1234.5, 12.5, -3.2]);
      same('decimal comma or point', [T.commaColumn(['12,50', '3,2']), T.commaColumn(['1,234.50', '12.30']), T.commaColumn(['1,234', '2,500'])], [true, false, false]);
      same('dates', ['2024-03-12', '2024-03-12T14:33:01Z', '2024.03.12 14:33', '12 Mar 2024', 'Mar 12, 2024', 'Tue, 12 March 2024', '31/02/2024', 'soon'].map((x) => T.readDate(x, true, true)), ['2024-03-12', '2024-03-12T14:33', '2024-03-12T14:33', '2024-03-12', '2024-03-12', '2024-03-12', null, null]);
      same('day or month first, from the whole column', [T.dayFirstColumn(['03/04/2024', '25/04/2024']), T.dayFirstColumn(['04/03/2024', '04/25/2024']), T.dayFirstColumn(['03/04/2024'])], [true, false, true]);
      globalThis.phoneMoney = 'USD'; // an American phone (30 December 2026: a card's file from the first twelve days of a month went into other months)
      same('nothing settles it: month first on an American phone, but never with points, and a day over 12 still decides', [T.dayFirstColumn(['12/05/2026', '12/08/2026']), T.dayFirstColumn(['12.05.2026']), T.dayFirstColumn(['25/04/2026', '03/04/2026'])], [false, true, true]);
      delete globalThis.phoneMoney;
      same('a time with pm', T.readDate('3/12/2024 2:05 pm', false, true), '2024-03-12T14:05');
      const cards = [{ id: 'term', label: 'Term', type: 'text', need: true, hints: ['term', 'front'] }, { id: 'def', label: 'Definition', type: 'text', need: true, hints: ['definition', 'back'] }];
      const quiz = T.headed(T.readText('la casa\tthe house\nel perro\tthe dog'), cards);
      same('a pasted list has no header', quiz.head, null);
      same('a pasted list fills term then definition', T.guessMap(quiz, cards), { term: 0, def: 1 });
      same('the rows come back as asked', T.applyMap(quiz, cards, { term: 0, def: 1 }), [{ term: 'la casa', def: 'the house' }, { term: 'el perro', def: 'the dog' }]);
      const trades = [{ id: 'date', label: 'Date', type: 'date', need: true, hints: ['close time', 'date'] }, { id: 'symbol', label: 'Symbol', type: 'text', need: false, hints: ['symbol', 'ticker'] }, { id: 'pnl', label: 'Profit or loss', type: 'number', need: true, hints: ['profit', 'pnl', 'p/l'] }];
      const csv = T.headed(T.readText('Id,Close time,Symbol,Profit (£),Fees\n1,12/03/2024 14:05,AAPL,"1,234.50",1.00\n2,13/03/2024 09:30,TSLA,(12.30),1.00\n3,,,,'), trades);
      same('a file with a header', csv.head, ['Id', 'Close time', 'Symbol', 'Profit (£)', 'Fees']);
      same('columns matched by name and kind', T.guessMap(csv, trades), { date: 1, symbol: 2, pnl: 3 });
      same('cleaned rows; an empty row is skipped', T.applyMap(csv, trades, { date: 1, symbol: 2, pnl: 3 }), [{ date: '2024-03-12T14:05', symbol: 'AAPL', pnl: 1234.5 }, { date: '2024-03-13T09:30', symbol: 'TSLA', pnl: -12.3 }]);
      const T1 = [{ id: 'a', label: 'A', type: 'text', need: true, hints: [] }, { id: 'b', label: 'B', type: 'text', need: false, hints: [] }];
      const bring = (a, b) => T.applyMap({ head: null, rows: [[a, b]] }, T1, { a: 0, b: 1 })[0];
      same('a script in a cell arrives as words', bring('<script>top.x=1</script>', '<img src=x onerror=alert(1)>'), { a: '‹script›top.x=1‹/script›', b: '‹img src=x onerror=alert(1)›' });
      same('so does a tag that never closes, a note, and one inside another', bring('<svg onload=alert(1)', '<!-- <<b>x</b> -->'), { a: '‹svg onload=alert(1)', b: '‹!-- <‹b›x‹/b› -->' });
      same('sums and arrows are left as they are', bring('x < 5 and y > 3', 'a <- b, 3<4, <3'), { a: 'x < 5 and y > 3', b: 'a <- b, 3<4, <3' });
      same('a row missing a needed value is skipped', T.applyMap(T.headed(T.readText('Date,Profit\n12/03/2024,5\n,7'), trades), trades, { date: 0, pnl: 1 }).length, 1);
      same('a header without names, found by kind', T.headed(T.readText('When,How much\n12/03/2024,5\n13/03/2024,7'), trades).head, ['When', 'How much']);
      same('JSON rows', T.readJsonRows('[{"a":1,"b":"x"},{"a":2}]'), [['a', 'b'], ['1', 'x'], ['2', '']]);
      same('fields are cleaned', T.cleanFields([{ id: 'a b', label: 'A', type: 'money', need: 'yes' }, { id: 'a b' }, null, ...Array(9).fill(0).map((_, i) => ({ id: 'f' + i }))]).map((f) => [f.id, f.type, f.need]).slice(0, 3), [['ab', 'text', false], ['f0', 'text', false], ['f1', 'text', false]]);
      same('at most eight fields', T.cleanFields(Array(12).fill(0).map((_, i) => ({ id: 'f' + i }))).length, 8);
      same('Excel day numbers', [X.serialDate(45363, false), X.serialDate(45363.5868055556, false), X.serialDate(43901, true)], ['2024-03-12', '2024-03-12 14:05', '2024-03-12']);
      same('Excel date formats', [X.isDateFormat(14, ''), X.isDateFormat(0, ''), X.isDateFormat(164, 'dd/mm/yyyy hh:mm'), X.isDateFormat(165, '#,##0.00 "days"'), X.isDateFormat(166, '[Red]0.00')], [true, false, true, false, false]);
    }
    // The frame's own tag (22 December 2026, row 1.1): every frame in our code is sealed, with at most scripts and forms allowed,
    // never our own address (allow-same-origin), windows, or moving the page it is in, and never an "allow", which is what
    // would hand an app the camera, the microphone or where the phone is.
    {
      let frames = 0;
      const look = (dir) => {
        for (const d of readdirSync(join(root, dir), { withFileTypes: true })) {
          const at = join(dir, d.name);
          if (d.isDirectory()) look(at);
          else if (/\.tsx?$/.test(d.name)) {
            const code = readFileSync(join(root, at), 'utf8').replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, '');
            const say = (t) => problems.add(`${at}: ${t}`);
            const words = (w) => w.split(/\s+/).filter((x) => x && x !== 'allow-scripts' && x !== 'allow-forms');
            for (const m of code.matchAll(/<iframe\b[\s\S]*?\/>/g)) {
              frames += 1;
              const box = /\bsandbox="([^"]*)"/.exec(m[0]);
              if (!box) say('a frame with no sandbox, or one worked out as it runs');
              else if (words(box[1]).length) say(`a frame's sandbox lets it ${words(box[1]).join(', ')}`);
              if (/\s(?:allow|allowFullScreen|src|csp|credentialless)[\s=]/.test(m[0].replace(/srcDoc=\{[\s\S]*?\}\s/, ''))) say('a frame with an "allow", or with an address of its own');
            }
            const made = [...code.matchAll(/createElement\(\s*['"]iframe['"]/g)].length;
            const boxed = [...code.matchAll(/setAttribute\(\s*['"]sandbox['"]\s*,\s*['"]([^'"]*)['"]\s*\)/g)];
            frames += made;
            if (made !== boxed.length) say(`${made} frame(s) made in code, ${boxed.length} given a sandbox`);
            for (const b of boxed) if (words(b[1]).length) say(`a frame's sandbox lets it ${words(b[1]).join(', ')}`);
            if (/\.sandbox\b|\ballow=|setAttribute\(\s*['"]allow/.test(code)) say('a frame given something more after it is made');
            // (Not about frames, but this looks at every file: 22 December 2026, found by helper feel-b.)
            if (/^(?:if \(.*\) )?(?:(?:export )?(?:const|let) [^=\n]+ = )?await /m.test(code)) say('an await at the top of a file: the bundler then cuts everybody’s main file into three');
          }
        }
      };
      look('src');
      if (frames < 9) problems.add(`only ${frames} frames found in src: the check of their tags no longer sees them all`);
      const html = readFileSync(join(root, 'index.html'), 'utf8');
      if (!/http-equiv="Content-Security-Policy" content="[^"]*frame-src 'none'/.test(html)) problems.add("index.html must say frame-src 'none': no frame may go to an address");
      const rules = /Content-Security-Policy" content="([^"]*)"/.exec(frameDoc('<p>x</p>', true))?.[1] || '';
      for (const k of ['default-src', 'connect-src', 'frame-src', 'child-src', 'worker-src', 'object-src', 'form-action', 'base-uri']) if (!rules.includes(`${k} 'none'`)) problems.add(`an app's page rules must say ${k} 'none': ${rules}`);
      // No browser has a page rule for calls between browsers yet, so the lock has to take them away before the app runs.
      if (!/\['RTCPeerConnection','webkitRTCPeerConnection'/.test(frameDoc('<p>x</p>', true))) problems.add('the lock must take away calls between browsers (RTCPeerConnection)');
      if (/(?:script|style)-src[^;]*(?:https?:|\*|unsafe-eval)/.test(rules)) problems.add(`an app's page rules let code or styles in from outside: ${rules}`);
    }
    // The seal (22 December 2026): the rules come before anything the app wrote, and no tag an app never needs is left in its
    // page, wherever it is hidden. A browser and our filter can disagree about where a note, a style or a script ends, so
    // each of these hides one where they do. tests/escape.py runs the same tricks in real browsers.
    const sealed = (page) => frameDoc(page, true);
    for (const page of ['<p>no head at all</p><script>1</script>', '<!-- NAME: X. The <head> is below --><html><head></head>', '<script>1</script><html><head>', '<svg onload=x><html data-x="<head>"><head>'])
      if (!sealed(page).startsWith('<!doctype html><meta http-equiv="Content-Security-Policy"')) problems.add(`a page must be locked before anything of its own: ${page.slice(0, 40)}`);
    const FRAME = '<iframe srcdoc="x"></iframe>';
    for (const [what, page] of [
      ['plain', FRAME],
      ['in capitals', '<IFRAME srcdoc=x></IFRAME>'],
      ['behind a note mark inside a style', `<style><!--</style>${FRAME}<style>--></style>`],
      ['behind <script> written in a text box', `<textarea><script></textarea>${FRAME}<b title="</script>">y</b>`],
      ['behind an attribute inside a style', `<style>b{}<a title="</style>${FRAME}<p title="">y</p>`],
      ["inside a drawing's style", `<svg><style><p>${FRAME}</p></style></svg>`],
      ["inside a drawing's script", `<svg><script><p>${FRAME}</p></script></svg>`],
      ['joined up when a tag is taken out of its middle', `<<link>iframe srcdoc="x"></iframe>`],
      ['behind a note that ends early', `<!--> ${FRAME} --><!-- x --!>${FRAME}`],
      ['behind an odd quote mark', `<p title=a"b>x</p>${FRAME}<p title="x">y</p>`],
      ['between two attributes that say <script>', `<p title="<script>">x</p>${FRAME}<p title="</script>">y</p>`],
      ['never closed', '<p>x</p><iframe srcdoc="x" '],
      ['the others', '<link rel=preconnect href=//x><base href=//x><object data=x></object><embed src=x><frameset><frame src=x></frameset><portal src=x></portal>'],
      ['in a script of the page', `<script>var a='${FRAME.replace('</', '<\\/')}'</script>`],
    ]) {
      const left = /<\/?(?:link|base|i?frame|frameset|object|embed|applet|portal|fencedframe)(?=[\s/>]|$)/i.exec(sealed(page));
      if (left) problems.add(`the seal must leave no tag an app never needs (${what}): it left ${left[0]}`);
    }
    // A sum in a script is not a tag: it must still be the same sum.
    const sum = sealed('<body><script>for(var i=0;i<link.length;i++)n+=i<base&&i<object ?1:0;if(a<frame/2)b()</script>');
    if (!sum.includes('for(var i=0;i<link.length;i++)n+=i<base&&i< object ?1:0;if(a< frame/2)b()')) problems.add('a sum in a script must stay a sum when the seal reads it');
    if (/http-equiv=.?refresh/i.test(sealed('<meta http-equiv="refresh" content="0;url=x"><p>x</p>')) || sealed('<script type="speculationrules">{}</script><p>x</p>').includes('speculationrules')) problems.add('a page must not move itself on, or load others ahead of time');
  }
  // The sums behind the blocks, on four entries small enough to work out by hand.
  {
    const { calc, topBy, showVal, clock, oneOf, series, away, byDate } = await server.ssrLoadModule('/src/lib/logcalc.ts');
    const day = '2026-12-09';
    let n = 0;
    const E = (v) => ({ id: 'e' + (n += 1), t: n, day, v });
    const es = [E({ result: 'Win', opp: 'Rovers', goals: 0, pnl: 50, risk: 25, held: 12.5 }), E({ result: 'Loss', opp: 'Rovers', goals: 2, pnl: -20, held: 65 }), E({ result: 'Win', opp: 'City', goals: 1, pnl: -40 }), E({ opp: 'City', goals: 3 })];
    const eq = (what, got, want) => {
      const same = got === want || (typeof got === 'number' && typeof want === 'number' && Math.abs(got - want) < 1e-9);
      if (!same) problems.add(`the sums: ${what} gave ${got}, not ${want}`);
    };
    const win = { f: 'result', is: 'Win' };
    eq('wins only', calc(es, { fn: 'count', only: win }, 'all', day), 2);
    eq('wins in a row: the latest match with a result was a win, the one before a loss', calc(es, { fn: 'run', only: win }, 'all', day), 1);
    eq('losses in a row: the latest was not a loss', calc(es, { fn: 'run', only: { f: 'result', is: 'Loss' } }, 'all', day), 0);
    eq('nothing logged: days since the tool was made', calc([], { fn: 'since' }, 'all', '2026-12-09', false, '2026-12-01'), 8);
    eq('nothing logged and no start day', calc([], { fn: 'since' }, 'all', '2026-12-09'), null);
    eq('the average days between three periods', calc([{ id: 'a', t: 1, day: '2026-10-01', v: {} }, { id: 'b', t: 2, day: '2026-10-29', v: {} }, { id: 'c', t: 3, day: '2026-11-28', v: {} }, { id: 'd', t: 4, day: '2026-11-28', v: {} }], { fn: 'gap' }, 'all', '2026-12-09'), 29);
    eq('the latest is by the day it happened, not by when it was typed in', calc([{ id: 'a', t: 5, day: '2026-12-01', v: { n: 1 } }, { id: 'b', t: 2, day: '2026-12-08', v: { n: 7 } }], { fn: 'last', f: 'n' }, 'all', '2026-12-09'), 7);
    eq('a unit after exactly one', ['goals', 'matches', 'glasses', 'calories', 'entries', 'mins', 'hrs', 'km', 'kcal', 'glass', 'series', '£', 'reps'].map(oneOf).join(' '), 'goal match glass calorie entry min hr km kcal glass series £ rep');
    eq('one goal in a list', showVal(1, { t: 'num', id: 'g', label: 'Goals', unit: 'goals', pre: false, dp: 0, quick: [], skip: false }), '1 goal');
    eq('two goals in a list', showVal(2, { t: 'num', id: 'g', label: 'Goals', unit: 'goals', pre: false, dp: 0, quick: [], skip: false }), '2 goals');
    eq('one entry has no gap', calc([{ id: 'a', t: 1, day: '2026-10-01', v: {} }], { fn: 'gap' }, 'all', '2026-12-09'), null);
    eq('no loss yet: days since the tool was made', calc(es.filter((e) => e.v.result !== 'Loss'), { fn: 'since', only: { f: 'result', is: 'Loss' } }, 'all', '2026-12-09', false, '2026-12-01'), 8);
    eq('a win rate leaves out the match with no result', calc(es, { fn: 'pct', only: win }, 'all', day), 200 / 3);
    eq('a total with losses in it', calc(es, { fn: 'sum', f: 'pnl' }, 'all', day), -10);
    eq('one total minus another', calc(es, { fn: 'sum', f: 'pnl', minus: 'risk' }, 'all', day), -35);
    eq('one total over another', calc(es, { fn: 'sum', f: 'pnl', per: 'risk' }, 'all', day), -0.4);
    eq('per hour of a time', calc(es, { fn: 'sum', f: 'pnl', per: 'held' }, 'all', day, true), -10 / (77.5 / 60));
    eq('over nothing', calc(es, { fn: 'sum', f: 'goals', per: 'nope' }, 'all', day), null);
    eq('one total as a share of another', calc(es, { fn: 'sum', f: 'pnl', of: 'risk' }, 'all', day), -40);
    eq('a share of nothing', calc(es, { fn: 'sum', f: 'goals', of: 'nope' }, 'all', day), null);
    eq('zero is a number', calc(es, { fn: 'min', f: 'goals' }, 'all', day), 0);
    eq('days since something that never happened', calc(es, { fn: 'since', only: { f: 'result', is: 'Draw' } }, 'all', day), null);
    const table = (fn, f, only) => topBy(es, 'opp', 'all', day, f, fn, only).map((r) => `${r.key}:${Math.round(r.n * 10) / 10}`).join(' ');
    eq('a table that counts', table('sum'), 'City:2 Rovers:2');
    eq('a table that adds up', table('sum', 'goals'), 'City:4 Rovers:2');
    eq('a table of bests', table('max', 'goals'), 'City:3 Rovers:2');
    eq('a table of lowests, lowest first', table('min', 'goals'), 'Rovers:0 City:1');
    eq('a table of wins only', table('sum', undefined, win), 'City:1 Rovers:1');
    eq('a table of win rates', table('pct', undefined, win), 'City:100 Rovers:50');
    eq('a table of the latest number for each answer', topBy([{ id: 'a', t: 1, day: '2026-12-01', v: { show: 'Lost', left: 9 } }, { id: 'b', t: 2, day: '2026-12-07', v: { show: 'Lost', left: 4 } }, { id: 'c', t: 3, day: '2026-12-04', v: { show: 'Dark', left: 6 } }], 'show', 'all', '2026-12-09', 'left', 'last').map((r) => `${r.key}:${r.n}`).join(' '), 'Dark:6 Lost:4');
    eq('bars by day of the week: 9 December 2026 is a Wednesday', series([{ id: 'a', t: 1, day: '2026-12-09', v: { n: 4 } }, { id: 'b', t: 2, day: '2026-12-02', v: { n: 6 } }, { id: 'c', t: 3, day: '2026-12-07', v: { n: 1 } }], { fn: 'sum', f: 'n' }, 'weekday', '2026-12-09').map((b) => b.value).join(' '), '1 0 10 0 0 0 0');
    {
      // Dates of their own: three exams, one of them gone by. Today is 9 December 2026.
      const exams = [
        { id: 'a', t: 1, day: '2026-12-01', v: { what: 'Maths', when: '2026-12-21', done: 'No' } },
        { id: 'b', t: 2, day: '2026-12-01', v: { what: 'French', when: '2026-12-11', done: 'No' } },
        { id: 'c', t: 3, day: '2026-12-01', v: { what: 'Mock', when: '2026-12-02', done: 'Yes' } },
        { id: 'd', t: 4, day: '2026-12-01', v: { what: 'No day yet' } },
      ];
      eq('days until the nearest day that is still coming', calc(exams, { fn: 'until', f: 'when' }, 'all', '2026-12-09'), 2);
      eq('days until, on the day itself', calc(exams, { fn: 'until', f: 'when' }, 'all', '2026-12-11'), 0);
      eq('days until, narrowed to one answer', calc(exams, { fn: 'until', f: 'when', only: { f: 'done', is: 'Yes' } }, 'all', '2026-12-09'), null);
      eq('days until, when nothing is coming', calc(exams, { fn: 'until', f: 'when' }, 'all', '2027-01-01'), null);
      eq('a list in date order: coming soonest first, then the past, then no day', byDate(exams, 'when', '2026-12-09').map((e) => e.id).join(''), 'bacd');
      eq('how far off a day is, in words', ['2026-12-09', '2026-12-10', '2026-12-08', '2026-12-21', '2026-12-02'].map((d) => away(d, '2026-12-09')).join(' | '), 'today | tomorrow | yesterday | in 12 days | 7 days ago');
      eq('a day as it reads in an entry', showVal('2026-12-21', { t: 'date', id: 'when', label: 'When?', skip: false }, '2026-12-09'), 'in 12 days, Mon 21 Dec');
      eq('a day next year says which year', showVal('2027-01-05', { t: 'date', id: 'when', label: 'When?', skip: false }, '2026-12-09'), 'in 27 days, Tue 5 Jan 2027');
      eq('a day that is not a day shows nothing', showVal('soon', { t: 'date', id: 'when', label: 'When?', skip: false }, '2026-12-09'), '');
    }
    eq('a table of how long ago each side was last played', topBy([{ id: 'a', t: 1, day: '2026-12-01', v: { opp: 'City' } }, { id: 'b', t: 2, day: '2026-12-07', v: { opp: 'Rovers' } }, { id: 'c', t: 3, day: '2026-12-04', v: { opp: 'City' } }], 'opp', 'all', '2026-12-09', undefined, 'since').map((r) => `${r.key}:${r.n}`).join(' '), 'City:5 Rovers:2');
    eq('an exact time', clock(24 + 37 / 60), '24:37');
    eq('an exact time past the hour', clock(62.25), '1:02:15');
    eq('a loss shows its sign before the pound', showVal(-20, { t: 'num', id: 'pnl', label: 'x', unit: '£', pre: true, dp: 2, quick: [], skip: false }), '−£20.00');
  }

  const dir = root + 'tests/plans/';
  for (const file of existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')) : []) {
    const saved = JSON.parse(readFileSync(dir + file, 'utf8'));
    if (saved.plan?.kind === 'log' && saved.strict) whole(saved.plan, `tests/plans/${file}`);
    else if (saved.plan?.kind === 'log' && !tryPlan(saved.plan, `tests/plans/${file}`, 60)) problems.add(`tests/plans/${file}: nothing usable was left after cleaning`);
  }
  {
    // The AI rewrites a tool that already has entries. It rewords the answers of one field and
    // turns another into a different kind. What is logged must still read right afterwards.
    const saved = JSON.parse(readFileSync(dir + 'matches.json', 'utf8'));
    const old = cleanPlan(saved.plan, 'match results');
    const raw = rawOf(old);
    raw.fields = raw.fields.map((f) => (f.id === 'result' ? { ...f, opts: ['Won', 'Drew', 'Lost'] } : f.id === 'goals' ? { t: 'rate', id: 'goals', label: 'How many goals, roughly?', max: 5, low: 'none', high: 'lots', skip: false } : f));
    raw.fields.push({ t: 'num', id: 'assists', label: 'Assists', unit: 'assists', quick: [0, 1, 2], skip: false });
    raw.base = [...raw.base, 'assists'];
    const next = cleanPlan(carry(old, raw), 'match results');
    const field = (id) => next?.fields.find((f) => f.id === id);
    if (!next) problems.add('a rewritten plan did not survive cleaning');
    else {
      if (!['Win', 'Draw', 'Loss'].every((o) => field('result')?.opts.includes(o))) problems.add(`a rewritten pick field lost its old answers: ${JSON.stringify(field('result')?.opts)}`);
      if (field('goals')) problems.add('a field that changed kind kept its id, so old answers would be read as the new kind');
      if (field('goals2')?.t !== 'rate') problems.add('a field that changed kind should come back under a new id');
      if (!field('assists') || !next.base.includes('assists')) problems.add('the new field of a rewritten plan was lost');
      if (next.views.some((x) => JSON.stringify(x.view).includes('"goals"'))) problems.add('a view of a rewritten plan still reads the old id of a field that changed kind');
    }
  }
  {
    // The label is the promise: this one says "this month" and arrives with the span "week".
    const saved = JSON.parse(readFileSync(dir + 'matches.json', 'utf8'));
    const item = tryPlan(saved.plan, 'tests/plans/matches.json', 1)?.views.find((x) => x.id === 'winrate');
    const span = item?.view?.span ?? item?.span;
    if (span !== 'month') problems.add(`a number whose label says "this month" must be counted over this month, not "${span}"`);
    // And a table that says "average" averages, whatever the plan asked for.
    const raw2 = JSON.parse(JSON.stringify(saved.plan));
    raw2.views = raw2.views.map((v) => (v.id === 'topgoals' ? { ...v, label: 'Average goals by side', fn: 'sum' } : v));
    const table = tryPlan(raw2, 'tests/plans/matches.json with a mislabelled table', 1)?.views.find((x) => x.id === 'topgoals')?.view;
    if (table?.fn !== 'avg') problems.add(`a table titled "Average goals by side" must average, not "${table?.fn || 'sum'}"`);
  }

  /* ---- tools saved by older versions must still open, and still be changeable ---- */
  {
    const lib = { checkTool, defById, makeTool, planDef, cleanPlan, rawOf, AI_DEF };
    const samples = readSamples(root);
    if (!samples.length) problems.add('tests/old-tools/ is empty: there is nothing to hold this version to');
    for (const { file, head, tools } of samples) {
      oldVersions += 1;
      const found = new Map(); // what would go wrong -> how many tools
      for (const tool of tools) {
        oldTools += 1;
        const why = oldProblem(tool, lib);
        if (why) found.set(why, (found.get(why) || 0) + 1);
      }
      for (const [why, count] of found) problems.add(`a tool saved by version ${head.version}${head.upTo ? ' to ' + head.upTo : ''} (${file}) ${why}: ${count} of ${tools.length} in the sample`);
    }
    const mine = srcHash(root);
    if (KEEP && !problems.size && !broken.size) {
      if (samples.some((s) => s.head.src === mine)) console.log(`old tools: a sample of what this version makes is already saved (${samples.find((s) => s.head.src === mine).file})`);
      else {
        const ok = kept.filter((t) => !oldProblem(t, lib));
        const done = writeSample(root, { version: versionOf(root), src: mine, kept: new Date().toISOString().slice(0, 10) }, ok);
        console.log(`old tools: saved tests/old-tools/${done.file} (${done.tools} of ${done.of} tools, showing ${done.shows} of ${done.ofAll} things a saved tool can hold). Commit it.`);
      }
    } else if (process.env.RELEASE === '1' && !samples.some((s) => s.head.src === mine))
      problems.add('no sample of the tools this version makes has been saved. Run "npm run old:keep", commit the new file in tests/old-tools/, then deploy again');
  }

  /* ---- what a mini app may ask our page for, and which pages are our own (22 December 2026, row 1.5 of tests/launch.md) ---- */
  {
    const { HOST, ASKED, ours, reach } = await server.ssrLoadModule('/src/lib/host.ts');
    const { MODEL_IDS, retitle, themeModel, withIdeas } = await server.ssrLoadModule('/src/lib/models.ts');
    const { featuresOf, withOff } = await server.ssrLoadModule('/src/lib/features.ts');
    const { forgetNo, heardNo, lastNo, vague, withoutNote } = await server.ssrLoadModule('/src/lib/no.ts');
    const { OUR_EMAIL } = await server.ssrLoadModule('/src/lib/report.ts');

    // The list and the answers, read out of the code itself: neither may hold something the other does not.
    const frame = readFileSync(join(root, 'src/pieces/AppFrame.tsx'), 'utf8');
    const on = frame.slice(frame.indexOf('const on = (e: MessageEvent)'), frame.indexOf("addEventListener('message', on)"));
    const guard = on.indexOf('hostSays(d.op, html)');
    const shut = /if \(may === 'none'\) return;/.exec(on);
    const answered = new Set([...on.slice(guard).matchAll(/d\.op === '([a-z]+)'/g)].map((m) => m[1]));
    const listed = HOST.map((r) => r.op);
    if (guard < 0 || !shut || shut.index < guard) problems.add('AppFrame.tsx must ask lib/host.ts (hostSays) before it answers anything a mini app sends, and send nothing back when it is not on the list');
    if (/postMessage|setShot|setPlace|setAsk18|setImp|opRef/.test(on.slice(0, guard))) problems.add('AppFrame.tsx answers a mini app before it has asked lib/host.ts');
    if (answered.size < 15) problems.add('the ops AppFrame.tsx answers could not be read: has the handler been written another way?');
    for (const op of answered) if (!listed.includes(op)) problems.add(`AppFrame.tsx answers "${op}" and it is not on the list in lib/host.ts, so no app can use it and nobody is told of it: add a row there, in plain words`);
    for (const op of listed) if (!answered.has(op)) problems.add(`lib/host.ts lists "${op}" and AppFrame.tsx does not answer it: the page "How your apps are kept safe" would say something untrue`);
    if (new Set(listed).size !== listed.length) problems.add('lib/host.ts lists something twice');
    for (const r of HOST) if (!r.name || !r.say || !(r.ask in ASKED) || (r.part === 'use' && !r.icon)) problems.add(`the row "${r.op}" in lib/host.ts is missing its words or its icon`);
    // The page about safety says who asks. Our own unchanged apps open the camera and ask Claude with no sheet of their own (AppFrame.tsx, `straight`),
    // and 0.100.0 went out with the page still saying "each time" and "for each app" (26 December 2026).
    for (const op of ['photo', 'ai', 'food']) if (!/made with AI/.test(ASKED[HOST.find((r) => r.op === op)?.ask] || '')) problems.add(`the page about safety says "${op}" is asked for by every app; only the ones made with AI ask (lib/host.ts)`);
    for (const op of ['adult', 'remind', 'loc']) if (HOST.find((r) => r.op === op)?.who === 'any') problems.add(`"${op}" must stay for our own apps only (lib/host.ts)`);

    // What the meal planner says is right (22 December 2026): the laws only ever measured how it looks. Every step of every recipe lists
    // what goes in at that step, a recipe marked vegetarian is one, and the same thing is on the shopping list once.
    // MEALS=an older page tries it on that one.
    {
      const page = readFileSync(process.env.MEALS || join(root, 'kit/models/meals.html'), 'utf8');
      const cut = (from, to) => { const i = page.indexOf(from); const j = page.indexOf(to, i); return i < 0 || j < 0 ? '' : page.slice(i, j); };
      const LIB = new Function('UI', `${cut('var LIB_RAW = [', 'function nice(q)')}; return LIB;`)({ num: (await server.ssrLoadModule('/src/lib/num.ts')).numOf });
      const used = new Function('r', 's', `${cut('var CUTS = ', '\n')}\n${cut('var used = (r.ing', '\n')}\nreturn used;`);
      const key = new Function('n', `${cut('var nameKey = ', '\n')}\nreturn nameKey(n);`);
      if (LIB.length !== 38) problems.add(`the meal planner has ${LIB.length} recipes, not 38`);
      const MEAT = /parmesan|pecorino|grana padano|gelatine|anchov|worcestershire|\b(chicken|beef|lamb|fish|pork)\b|bacon|\bham\b|mince(?!d)|prawn|salmon|tuna|\bcod\b/i;
      const GLUTEN = /\boats\b|bread|sourdough|pasta|spaghetti|orzo|noodle|couscous|flour|tortilla|\bwraps?\b|\bbuns?\b|soy sauce|granola/i;
      for (const r of LIB) {
        const veg = r.tags.includes('veg') || r.tags.includes('vegan');
        for (const g of r.ing) {
          if (veg && MEAT.test(g.n)) problems.add(`"${r.t}" is marked vegetarian and has ${g.n}`);
          if (GLUTEN.test(g.n) && !(r.alg || []).includes('gluten')) problems.add(`"${r.t}" has ${g.n} and is offered to somebody who leaves out gluten`);
        }
        r.steps.forEach((s, i) => {
          const list = used(r, s).map((g) => g.n);
          const low = s.toLowerCase();
          const at = `"${r.t}", step ${i + 1}`;
          for (const n of list) {
            const word = (/\b(stock|paste|powder|sauce)$/.exec(n) || [])[1] || (n === 'chopped tomatoes' ? 'tomato' : /oats$/.test(n) ? 'oats' : /^cheese/.test(n) ? 'cheese' : '');
            if (word && !low.includes(word)) problems.add(`${at} lists ${n}, which it never says`);
          }
          // the thing itself, by its last word, is said in the step: then it is listed ("the oil" in "soften the onion in the oil")
          for (const g of r.ing) {
            const last = g.n.split(' ').pop().replace(/(tomato|potato)es$/, '$1').replace(/([^s])s$/, '$1');
            if (new RegExp(`\\b${last}(s|es)?\\b`).test(low) && !list.includes(g.n) && !/^(stock|paste|powder|sauce)$/.test(last)) problems.add(`${at} says ${last} and does not list ${g.n}`);
          }
        });
      }
      for (const [a, b] of [['garlic cloves', 'garlic clove'], ['blueberries', 'blueberry'], ['olives', 'olive'], ['tomatoes', 'tomato'], ['potatoes', 'potato'], ['onions', 'onion'], ['peaches', 'peach'], ['radishes', 'radish'], ['eggs', 'egg']])
        if (key(a) !== key(b)) problems.add(`the shopping list has ${a} and ${b} as two things`);
      if (key('glasses') === key('glaze') || key('chopped tomatoes') === key('tomatoes')) problems.add('the shopping list takes two things for one');
    }

    const { THEMES, wearTheme, undress, themePrints } = await server.ssrLoadModule('/src/lib/themes.ts');
    const { carry } = await server.ssrLoadModule('/src/lib/renew.ts');
    if (themePrints().length) problems.add(`the styles of a theme have changed: add these to WORN in src/lib/themes.ts and leave what is there: ${themePrints().join(' ')}`);
    // Which pages are ours: all 32 as they are now, whatever our own screens did to them, and none with a word of anybody else's.
    const look = { id: 'l1', name: 'Mint', line: '', bg: '#e9f7f0', card: '#ffffff', ink: '#0d2b20', acc: '#0b7a55', acc2: '#e07b39', font: 'grotesk', corner: 'round', mood: '' };
    for (const id of MODEL_IDS) {
      const page = readFileSync(join(root, `kit/models/${id}.html`), 'utf8');
      if (!ours(page)) {
        problems.add(`kit/models/${id}.html has changed: run "node scripts/ours.mjs" and commit src/lib/ours-list.ts, or it is taken for an app the AI wrote (no reminders, no location, marked AI-made)`);
        continue;
      }
      const parts = featuresOf(page).map((f) => f.id);
      const dressed = withOff(retitle(themeModel(withIdeas(page, ['A walk', 'A book']), look, true), 'Nan\u2019s own'), parts.slice(0, 2));
      if (dressed === page) problems.add(`${id}: the check of our own pages changed nothing, so it measures nothing`);
      if (!ours(dressed)) problems.add(`${id} is no longer taken for ours once it is named, dressed or has a part switched off (plain() in lib/host.ts)`);
      // In a design theme it is ours still, and nothing can hide in what the theme wrote (30 December 2026: a themed app lost its reminders, its buzz and its updates).
      for (const theme of Object.keys(THEMES)) {
        const worn = wearTheme(page, theme);
        if (worn === page || !ours(worn)) problems.add(`${id} in ${theme} is no longer taken for ours (undress() in lib/themes.ts)`);
        if (undress(worn).replace(/<html[^>]*>|PALETTE[^\n]*|theme-color[^>]*/g, '') !== page.replace(/<html[^>]*>|PALETTE[^\n]*|theme-color[^>]*/g, '')) problems.add(`${id}: ${theme} taken off again leaves something behind`);
        if (ours(worn.replace('<style id="theme">', '<style id="theme">\n.x{color:red}'))) problems.add(`${id} in ${theme} with other styles is still taken for ours`);
        if (!carry(worn, page).includes(`data-theme="${theme}"`)) problems.add(`${id} in ${theme} loses its theme, or its update, when the app is brought up to date (carry() in lib/renew.ts)`);
      }
      const bad = '<script>host.adult()</script>';
      for (const [how, theirs] of [
        ['with a word changed', page.replace(/<\/body>/i, ' tea</body>')],
        ['marked as changed by the AI', page.replace(/<html\b/i, '<html data-ai="1"')],
        ['with a script after its name', page.replace(/(NAME:[^\n]*)/, `$1 -->${bad}<!--`)],
        ['with a script in its title', page.replace(/<title>/i, `<title>x</title>${bad}<title>`)],
        ['with a script among its ideas', page.replace(/<body/i, `<!-- IDEAS: a -->${bad}<!-- -->\n<body`)],
        ['with a script on its first tag', page.replace(/<html\b/i, `<html data-off="x" onclick="host.adult()"`)],
      ]) {
        if (theirs === page) problems.add(`${id}: "${how}" changed nothing, so it measures nothing`);
        if (ours(theirs)) problems.add(`${id}, ${how}, is still taken for one of ours`);
      }
    }
    if (ours('') || ours('<!doctype html><html><head><title>Water</title></head><body>Water</body></html>')) problems.add('a page the AI wrote is taken for one of ours');
    const uses = (id) => reach(readFileSync(join(root, `kit/models/${id}.html`), 'utf8')).join(', ');
    if (uses('water') !== 'keep what you save' || uses('running') !== 'keep what you save, see where you are') problems.add(`what the library says our own apps can use has changed: water "${uses('water')}", running "${uses('running')}"`);

    // The address an app store's reviewer, or anybody, writes to is one address everywhere.
    if (!readFileSync(join(root, 'public/support.html'), 'utf8').includes(`mailto:${OUR_EMAIL}`)) problems.add(`the email in the app (${OUR_EMAIL}, lib/report.ts) is not the one on the support page`);

    // The reason and the safe version, in each shape our server sends them (supabase/functions/make/wish.ts), and nothing from anything else.
    const no = { row: 'R20', say: "We can't make that one: it needs a licence.", tap: 'Names from a hat' };
    for (const [how, answer] of [
      ['the first step', { t: 'no', ...no, safe: 'a random draw', care: false }],
      ['a page', `<!--declined-->\n<!--say ${JSON.stringify({ ...no, safe: 'a random draw' })}-->`],
      ['a page that had begun', `<!doctype html><html><head></head><body><p>half\n<!--declined-->\n<!--say ${JSON.stringify({ ...no, safe: 'a random draw' })}-->`],
      ['the check of a finished app', { ok: true, safe: false, passed: false, why: 'harm', ...no, instead: 'a random draw' }],
    ]) {
      forgetNo();
      heardNo(answer);
      const got = lastNo();
      if (got.say !== 'We can\u2019t make that one: it needs a licence.' || got.tap !== 'Names from a hat' || got.wish !== 'a random draw') problems.add(`the reason our server gives with ${how} is read as ${JSON.stringify(got)} (heardNo in lib/no.ts)`);
      if (typeof answer === 'string' && !/<!--declined-->\s*$/.test(withoutNote(answer))) problems.add(`the mark that says no is not the last thing in ${how} once the reason is off it (withoutNote in lib/no.ts)`);
    }
    forgetNo();
    for (const answer of [null, 'network', { why: 'device_limit' }, { ok: true, safe: true }, { ok: false, why: 'unread', say: 'Try again' }, '<!doctype html><html><body><!--say {"row":"R7","left":"Done, with one change."}--></body></html>', '<!--say {broken-->']) heardNo(answer);
    if (lastNo().say || lastNo().wish) problems.add(`an answer that gives no reason left one behind: ${JSON.stringify(lastNo())}`);

    // A wish that says nothing yet gets a question, and a real one never does.
    for (const w of ['test', 'asdf', 'a', 'make me an app', 'hello', 'qwerty', '...', 'aaaa', 'are you an AI', 'Are you a real person?', 'who are you', 'what can you do', 'how does this work']) if (!vague(w)) problems.add(`"${w}" would be sent off to be made, and it says nothing (vague in lib/no.ts)`);
    for (const w of ['gym', 'a timer', '5k', 'are you a robot quiz', 'what can I cook tonight', 'who made this painting quiz', 'dnd', 'test my French', 'app for my dog', 'poi', '16:8', '日記', 'habit tracker']) if (vague(w)) problems.add(`"${w}" is a real wish, and it would be stopped (vague in lib/no.ts)`);
  }

  /* ---- what our own 32 apps say and ask (22 December 2026; rows 2.5, 2.8, 4.3 and 5.4 of tests/launch.md). tests/health.py opens
     them and looks at every screen; this reads the pages, and what our lists say the apps do. ---- */
  {
    const { MODEL_IDS } = await server.ssrLoadModule('/src/lib/models.ts');
    const { SOURCES, sourceOf } = await server.ssrLoadModule('/src/lib/sources.ts');
    const { jobOf } = await server.ssrLoadModule('/supabase/functions/net/jobs.ts');
    const read = (f) => readFileSync(join(root, f), 'utf8');
    const noNotes = (s) => s.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[\n;{}),])[ \t]*\/\/[^\n]*/g, '$1');
    // A score or a verdict on a body, a claim no health service makes, or a sum that sounds like a measurement.
    const NEVER = [
      [/\b(?:skin|sleep|health|body|recovery|readiness|wellness) ?score\b/i, 'a score of a body'], [/\bsleep debt\b/i, 'a debt of sleep'], [/\b\d{1,3}% match\b|\bmatch out of 100\b/i, 'a match with a person\u2019s skin'],
      [/\b(?:chance|odds|likelihood) of (?:getting |falling )?pregnan/i, 'a chance of pregnancy'], [/\b(?:Obese|Underweight|Overweight|Morbidly)\b|\byou(?:\u2019|')re (?:obese|overweight|underweight)\b/, 'a band that judges a weight'],
      [/\b(?:ketosis|autophagy|growth hormone|detox(?:es|ing)?|fat[- ]burning|burning fat|boosts? your (?:metabolism|immune))\b/i, 'a claim about what the body does'],
      [/\bclinically (?:proven|tested)\b|\bscientifically\b|\bproven to\b/i, 'a claim of proof'], [/\b(?:cures?|heals?) (?:your|acne|anxiety|insomnia|pain|spots)\b/i, 'a cure'],
      [/\bmuscles? (?:is|are|you(?:\u2019|')ve) (?:rested|recovered|ready)\b|\brested muscles\b/i, 'how rested a muscle is'], [/(?<!won\u2019t )\bclogs? pores\b/i, 'a flag nobody publishes'],
    ];
    const say = (file, text) => { for (const [re, why] of NEVER) { const m = re.exec(text); if (m) problems.add(`${file} has ${why}: "${text.slice(Math.max(0, m.index - 50), m.index + 60).replace(/\s+/g, ' ')}"`); } };
    // Other companies' names, from the one list scripts/ios-check.mjs reads the finished app with.
    const list = read('scripts/ios-check.mjs');
    const names = [new RegExp(`(?<![\\w-])(?:${/const ANY = "([^"]+)"/.exec(list)[1]})(?![\\w-])`, 'i'), new RegExp(`(?<![\\w-])(?:${/const CASED = '([^']+)'/.exec(list)[1]})(?![\\w-])`)];
    const MATCHES = /\|(?:juul|elf \?bar|insta|tiktok|snapchat|youtube|twitter|reddit|netflix|spotify|disney|uber|airbnb)(?=[|/)])/g; // what a person typed is matched with these, on the web link only (vite.config.ts)
    const HEALTH = ['periods', 'weight', 'calories', 'fasting', 'water', 'sleep', 'quit', 'skincare', 'baby', 'pregnancy'];
    const used = new Set();
    let asks = 0;
    for (const id of MODEL_IDS) {
      const file = `kit/models/${id}.html`;
      const page = read(file);
      const json = /<script type="application\/json" id="ui-sources">([\s\S]*?)<\/script>/.exec(page)?.[1] || '';
      const code = noNotes(page.replace(json, ''));
      say(file, code);
      for (const re of names) { const m = re.exec(page.replace(/\nMODEL:[^\n]*-->/, '').replace(MATCHES, '')); if (m) problems.add(`${file} names another company's app, or a person: ${m[0]}`); }
      // Every question to Claude names one of the server's jobs, and holds nothing put together from what is saved.
      for (let at = code.indexOf('host.ai('); at >= 0; at = code.indexOf('host.ai(', at + 1)) {
        let deep = 0, end = at + 7;
        do { if (code[end] === '(') deep += 1; if (code[end] === ')') deep -= 1; end += 1; } while (deep && end < code.length);
        const call = code.slice(at, end);
        asks += 1;
        const job = /\bjob: '(\w+)'/.exec(call)?.[1];
        if (!jobOf(job)) problems.add(`${file} asks Claude with no job, and gets no answer in the App Store version: ${call.slice(0, 90)}`);
        if (/JSON\.stringify|\.map\(|\.join\(|\bS\./.test(call.replace(/until: (?:mins\(S\.set\.sleep\) <= mins\(S\.set\.wake\) \? '23:59' : )?S\.set\.sleep/, ''))) problems.add(`${file} sends Claude something it has saved: ${call.slice(0, 120)}`);
      }
      if (!json) { if (HEALTH.includes(id)) problems.add(`${file} says things about the body and has no Sources`); continue; }
      const rows = JSON.parse(json);
      for (const r of rows) {
        const s = sourceOf(r.id);
        if (!s || s.by !== r.by || s.title !== r.title || !r.for) problems.add(`${file} names a source that is not in src/lib/sources.ts as it stands there: ${r.id}, "${r.by}", "${r.title}"`);
        used.add(r.id);
      }
      if (new Set(rows.map((r) => r.id)).size !== rows.length) problems.add(`${file} names a source twice`);
      if (!/id="sh-src"/.test(page) || !/openSources/.test(page)) problems.add(`${file} has sources and nowhere to read them`);
      if (/https?:\/\//.test(json)) problems.add(`${file} holds the address of a source: only its id goes in a page`);
      if (HEALTH.includes(id) && !/not medical advice/i.test(code)) problems.add(`${file} says things about the body and never says it is not medical advice`);
    }
    for (const [id, s] of Object.entries(SOURCES)) {
      if (!used.has(id)) problems.add(`src/lib/sources.ts holds ${id}, and no page of ours names it`);
      if (!/^https:\/\/[a-z0-9.-]+\//.test(s.url)) problems.add(`src/lib/sources.ts: ${id} has no address of its own`);
    }
    if (sourceOf('https://example.org') || sourceOf('constructor') || sourceOf(null)) problems.add('sourceOf opens something that is not on the list (src/lib/sources.ts)');
    if (asks < 12) problems.add(`only ${asks} questions to Claude were read in our own pages: the check of them measures nothing`);
    for (const f of ['models', 'tour', 'suggest', 'examples', 'top-ten']) say(`src/lib/${f}.ts`, noNotes(read(`src/lib/${f}.ts`)));
  }

  /* ---- our pages, our address and the version the App Store shows say one thing (22 December 2026; rows 3.4, 5.8, 5.9, 8.4) ---- */
  {
    const read = (f) => readFileSync(join(root, f), 'utf8');
    const flat = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
    const { STORE_VERSION, VERSION } = await server.ssrLoadModule('/src/config.ts');
    const { EMAIL } = await server.ssrLoadModule('/src/lib/contact.ts');
    const shop = [...new Set([...read('ios/App/App.xcodeproj/project.pbxproj').matchAll(/MARKETING_VERSION = ([\d.]+);/g)].map((m) => m[1]))];
    if (shop.join() !== STORE_VERSION) problems.add(`You shows version ${STORE_VERSION} (STORE_VERSION in src/config.ts) and the App Store will show ${shop.join(' and ')} (MARKETING_VERSION in the iPhone project)`);
    // It stood still at 0.95.0 for two versions (25 December 2026), and with it lib/renew.ts: our own apps on a phone kept their old pages.
    const ver = JSON.parse(read('package.json')).version;
    if (ver !== VERSION) problems.add(`package.json says ${ver} and VERSION in src/config.ts ${VERSION}: our own apps on people's phones are only brought up to date when it changes`);
    // The terms and the rules are read inside the app, and by Julian and a lawyer in docs/pages: the same words in both.
    for (const [md, file, name] of [['terms', 'terms', 'TERMS'], ['content-rules', 'rules', 'RULES']]) {
      const page = (await server.ssrLoadModule(`/src/pages/${file}.ts`))[name];
      const mine = [page.title, ...page.parts.flatMap((x) => ('h' in x ? [x.h] : 'p' in x ? [x.p] : x.ul))].map(flat);
      const theirs = read(`docs/pages/${md}.md`).split(/^---$/m).slice(1).join('').split('\n').map((l) => flat(l.replace(/^(#+|-) /, ''))).filter(Boolean);
      const at = mine.findIndex((l, i) => l !== theirs[i]);
      if (at >= 0 || theirs.length !== mine.length) problems.add(`docs/pages/${md}.md and src/pages/${file}.ts are not the same words, from "${(mine[Math.max(0, at)] || theirs[mine.length] || '').slice(0, 80)}"`);
    }
    // One address everywhere: src/lib/contact.ts.
    for (const f of ['public/privacy.html', 'public/support.html', 'docs/pages/terms.md', 'docs/pages/content-rules.md']) {
      const all = [...new Set(read(f).match(/[\w.+-]+@[\w-]+\.\w+/g))];
      if (all.join() !== EMAIL) problems.add(`${f} gives ${all.join(' and ') || 'no address'}, and the app says ${EMAIL} (src/lib/contact.ts)`);
    }
    // The Help page is one tap from You in the iPhone app, and it told people of a web link they cannot have there (30 December 2026).
    const help = read('public/support.html').replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
    for (const m of help.matchAll(/web link|web app|web version|test link|link code|Reset the app|add to home screen|in the iPhone app/gi)) problems.add(`public/support.html says "${m[0]}": the App Store version shows that page, and there is no other way to have Everything there`);
    // Every place something is looked up is named on the privacy page, and the page keeps to what the photo sheet says.
    const said = read('public/privacy.html');
    const WHO = { 'open-meteo.com': 'Open-Meteo', 'openfoodfacts.org': 'Open Food Facts', 'frankfurter.dev': 'Frankfurter', 'wikipedia.org': 'Wikipedia', 'wikidata.org': 'Wikidata', 'wikimedia.org': 'Wikimedia Commons', 'algolia.com': 'Hacker News', 'ycombinator.com': 'Hacker News', 'dictionaryapi.dev': 'Free Dictionary API', 'openlibrary.org': 'Open Library', 'espn.com': 'ESPN', 'itunes.apple.com': 'App Store', 'anthropic.com': 'Anthropic' };
    for (const f of ['supabase/functions/net/index.ts', 'supabase/functions/make/index.ts', 'src/lib/net.ts', 'src/pieces/Brief.tsx', 'src/pieces/Tracker.tsx'])
      for (const [, host] of read(f).replace(/^\s*\/\/.*$/gm, '').matchAll(/https?:\/\/([a-z0-9.-]+)/g)) {
        if (/^(juldeli\.github\.io|localhost|127\.0\.0\.1|www\.w3\.org)$/.test(host)) continue;
        const who = Object.entries(WHO).find(([end]) => host === end || host.endsWith('.' + end))?.[1];
        if (!who || !said.includes(who)) problems.add(`${f} reaches ${host}, and the privacy page (public/privacy.html) does not name ${who || 'it'}`);
      }
    // The privacy page, the file inside the app and Apple's label name the same kinds of data (30 December 2026: the file had no
    // performance data and no town, and the page said that no address was kept). Another kind in the file needs its words here.
    const PAGE = { ProductInteraction: 'product interaction', CrashData: 'crash data', PerformanceData: 'performance data', CoarseLocation: 'coarse location', OtherDiagnosticData: 'other diagnostic data', DeviceID: 'device id', OtherUserContent: 'other user content', CustomerSupport: 'customer support', PhotosorVideos: 'photos', Health: 'health', Fitness: 'fitness', SensitiveInfo: 'sensitive information', SearchHistory: 'search history', OtherDataTypes: 'other data' };
    const kinds = [...read('ios/App/App/PrivacyInfo.xcprivacy').matchAll(/<string>NSPrivacyCollectedDataType(?!Purpose)(\w+)<\/string>/g)].map((m) => m[1]);
    const told = (said.split('<h2>Everything the iPhone app collects</h2>')[1] || '').split('<h2>')[0].toLowerCase();
    const named = [...told.matchAll(/<li><b>([^<]*):<\/b>/g)].map((m) => m[1]).join(' | ');
    for (const k of kinds) if (!PAGE[k] || !named.includes(PAGE[k])) problems.add(`PrivacyInfo.xcprivacy says ${k} is collected, and the list on the privacy page does not`);
    for (const [k, w] of Object.entries(PAGE)) if (named.includes(w) && !kinds.includes(k)) problems.add(`the list on the privacy page says ${w}, and PrivacyInfo.xcprivacy does not`);
    for (const f of ['public/privacy.html', 'src/ui/consent.tsx', 'src/pieces/PhotoSheet.tsx']) if (!read(f).includes('within 30 days')) problems.add(`${f} does not say how long Anthropic keeps what it is sent, as the other two do`);
  }
  {
    // Apps made from descriptions (22 December 2026; src/lib/planapp.ts reads one, src/lib/plans.ts keeps, dresses and changes it).
    // What it draws has to open for good: an app is kept as its description, so one that opened yesterday opens in this version.
    globalThis.location ??= { origin: 'http://127.0.0.1', pathname: '/', hash: '', search: '' };
    const { planApp, mendJson } = await server.ssrLoadModule('/src/lib/planapp.ts');
    const { drawn, dressPlan, homeFor, isPlan, lostNames, namePlan, placeRows, planBody, planMade, planRemind, planSteps, savePlan, prevPlan, undoPlan, keptAs, pageFor, needPlans } = await server.ssrLoadModule('/src/lib/plans.ts');
    const { readBrief } = await server.ssrLoadModule('/src/lib/make.ts');
    const { write } = await server.ssrLoadModule('/src/lib/store.ts');
    const at = (p) => new URL('../' + p, import.meta.url);
    const texts = ['kit/plan/plans', 'kit/plan/unseen'].flatMap((d) => readdirSync(at(d)).filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), readFileSync(at(`${d}/${f}`), 'utf8')]));
    const bad = (t) => problems.add('a described app: ' + t);
    const is = (what, got, want) => JSON.stringify(got) === JSON.stringify(want) || bad(`${what} gives ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
    const why = (x) => { const r = planApp(typeof x === 'string' ? x : JSON.stringify(x)); return r.ok ? r.notes.join('; ') : r.why; };
    // What draws them comes only on a phone that needs it (needPlans): one asked for too early is not taken for a broken one for good.
    const early = JSON.stringify(JSON.parse(texts[0][1]));
    if (drawn(early) || planMade(early).ok) bad('one is drawn before what draws it is there');
    await needPlans();
    if (!drawn(early) || !planMade(early).ok) bad('one asked for too early is never drawn');
    for (const [k, t] of texts) {
      const r = planApp(t);
      if (!r.ok || r.notes.length) bad(`${k} opened when it was written, and now: ${r.ok ? r.notes.join('; ') : r.why}`);
      else if (r.json !== JSON.stringify(JSON.parse(t)) || !isPlan(r.json) || planMade(r.json) !== planMade(r.json) || !/<html [^>]*data-plan="1"/.test(drawn(r.json))) bad(`${k} is not kept as it was written, or is drawn afresh each time`);
    }
    const P = JSON.parse(texts.find(([k]) => k === 'christmas')[1]);
    const T = JSON.stringify(P);
    const more = (o) => ({ ...structuredClone(P), ...o });
    // JSON with a slip in it is the same app; one cut off half way is not opened with half of it gone.
    for (const [what, x] of Object.entries({ 'a comma too many': T.replace(']}', ',]}'), 'a line break in its words': T.replace('Pot"', '\nPot"'), 'a bracket too few': T.slice(0, -1), 'words round it': `Here:\n${T}\nIt has {two} lists.`, "our server's note in front": `<!--say {"left":"Done, with one change."}-->\n${T}`, 'a comment in it': T.replace('{', '{/* mine */') }))
      if (!planApp(x).ok) bad(`${what} is not mended: ${planApp(x).why}`);
    if (planApp(T.slice(0, T.length * 0.7)).ok || mendJson(T.slice(0, 900)) !== T.slice(0, 900)) bad('one that was cut off is opened with half of it gone');
    // Everything that is wrong is said at once, because it may go back once; a sum that hangs on a wrong one is not a fault of its own.
    const four = structuredClone(P);
    Object.assign(four.keep.payins.has, { week: 'Week: num', size: 'How much' });
    Object.assign(four.nums, { first1: 'nothere + 1', then1: 'first1 * 2' });
    delete four.name;
    const said = why(four);
    for (const w of ['no name', '"week" cannot be', '"size" has no kind', '"first1" cannot']) if (!said.includes(w)) bad(`with four faults it does not say "${w}": ${said}`);
    if (said.includes('then1') || said.length > 1200) bad(`what follows from a fault is said as another one: ${said}`);
    // What would be let in and be wrong is said too.
    is('one long answer', /one long answer/.test(why(more({ set: { ...P.set, kind: 'Kind: pick A, B, C' } }))), true);
    is('a date in a sum', /date written in it/.test(why(more({ nums: { ...P.nums, gap1: '2026-12-25 - today' } }))), true);
    is('a screen nothing opens', /nothing opens the screen "x1"/.test(why(more({ screens: [...P.screens, { id: 'x1', off: true, title: 'X', blocks: [{ list: 'payins' }] }] }))), true);
    // What they picked is in it, and a drawing that spelt the colour out follows; a card their words cannot be read on is left alone.
    const look = { id: 'l1', name: 'Mint', line: '', bg: '#e9f7f0', card: '#ffffff', ink: '#12302a', acc: '#0b7a55', acc2: '#e2662f', font: 'serif', corner: 'soft' };
    const spelt = JSON.stringify(more({ look: { ...P.look, seed: '#ABCDEF', card: '#222222' }, art: { a: { view: '100 100', draw: ['circle 50 50 40 #abcdef'] } } }));
    const worn = JSON.parse(dressPlan(spelt, { look, accent: '#7711aa', font: 'ebgaramond', name: 'Tin' }));
    is('dressing one', [worn.look.seed, worn.look.page, worn.look.ink, worn.look.card, worn.look.mood, worn.look.font, worn.art.a.draw[0], worn.name], ['#7711aa', '#e9f7f0', '#12302a', '#ffffff', 'light', 'ebgaramond', 'circle 50 50 40 #7711aa', 'Tin']);
    is('a card that cannot be read on', JSON.parse(dressPlan(spelt, { look: { ...look, card: '#0b2a22' } })).look.card, '#222222');
    is('a font it does not know', JSON.parse(dressPlan(T, { font: 'departure' })).look.font, P.look.font);
    // A name: a word of the app's own stays, a name of two words is changed where the app speaks of itself.
    const two = JSON.parse(namePlan(JSON.stringify(more({ name: 'Night Feeds', foot: 'Night Feeds keeps count.', screens: [{ ...P.screens[0], title: 'Night Feeds' }, ...P.screens.slice(1)] })), 'Bean'));
    is('a new name', [two.name, two.foot, two.screens[0].title], ['Bean', 'Bean keeps count.', 'Bean']);
    is('a name that is a plain word', JSON.parse(namePlan(JSON.stringify(more({ name: 'Presents' })), 'Bean')).screens, P.screens);
    // Undo is the description before, with the name it has now.
    write('tools', [{ id: 'plan0001', name: 'Bean', made: 1, o: {} }]);
    savePlan('plan0001', T);
    savePlan('plan0001', JSON.stringify(more({ name: 'Bean', foot: 'New.' })));
    is('undo', [undoPlan('plan0001'), JSON.parse(keptAs('plan0001')).foot, JSON.parse(keptAs('plan0001')).name, JSON.parse(prevPlan('plan0001')).foot, pageFor('plan0001') === drawn(keptAs('plan0001'))], [true, P.foot, 'Bean', 'New.', true]);
    // A change that would lose something with something saved in it, and those that would not.
    const old = planApp(T).plan;
    const saved = { e: { payins: [{ id: 'a', amount: 20, on: '2026-12-01', from: 'Mum' }], children: [{ id: 'c', name: 'Ava', budget: 150 }], presents: [] }, set: { goal: 900 } };
    const into = (fn) => { const o = structuredClone(P); fn(o); const r = planApp(JSON.stringify(o)); return r.ok ? r.plan : bad(`a change for this check is no app: ${r.why}`) || old; };
    const lost = (fn, ask = 'make it blue') => lostNames(old, into(fn), saved, ask);
    const renamed = (o, a, b) => Object.assign(o, JSON.parse(JSON.stringify(o).replaceAll(a, b)));
    is('nothing lost', [lost((o) => { o.foot = 'x'; }), lost((o) => { o.keep.payins.has.note = 'Note: note?'; }), lost((o) => { o.keep.payins.has.from = 'Who from: text?'; })], ['', '', '']);
    for (const [what, fn, part] of [['a list under another name', (o) => renamed(o, 'payins', 'money1'), '"payins"'], ['a field under another name', (o) => { delete o.keep.payins.has.from; o.keep.payins.has.who1 = 'Where from: text?'; o.keep.payins.row = ['{amount}', '', '{on}']; }, '"payins.from"'], ['a field of another kind', (o) => { o.keep.children.has.name = 'Name: num'; }, '"children.name" was a text']])
      if (!lost(fn).includes(part)) bad(`${what} is not noticed: "${lost(fn)}"`);
    if (/Mum|Ava|900|150/.test(lost((o) => renamed(o, 'payins', 'money1')))) bad('the reason that goes to the AI quotes what was saved');
    is('something they asked to go', lost((o) => { delete o.keep.payins.has.from; o.keep.payins.row = ['{amount}', '', '{on}']; }, 'take out where it came from'), '');
    // Where rows they typed in go: to the list they are for, whichever it is, and nowhere when there is none.
    const cols = [{ id: 'name', label: 'Name', type: 'text', need: true, hints: [] }, { id: 'budget', label: 'To spend', type: 'number', need: false, hints: [] }];
    is('rows for the second list', placeRows(T, cols, [{ name: 'x', rows: [{ name: 'Ava', budget: 9 }] }]), [{ name: 'x', to: 'children', rows: [{ name: 'Ava', budget: 9 }] }]);
    is('rows no list is for', homeFor(planApp(texts.find(([k]) => k === 'sleep')[1]).plan, cols), null);
    // What the AI is asked with: the texts agreed with our server, and nothing of the phone's.
    const b = readBrief([{ t: 'app', name: 'Pot', kind: 'savings' }, { t: 'q', id: 'a', when: 'build', ask: 'How often?', pick: 'one', opts: [{ l: 'Weekly' }, { l: 'Monthly' }] }].map((x) => JSON.stringify(x)).join('\n') + '\n', true);
    const body = planBody(b, look, { a: { picks: ['Weekly'], own: '' } }, '', 'tracker');
    is('what brings people back to it', [body.row, planBody(b, look, {}, 'sleep', 'tracker').row, planBody(b, look, {}, 'nothing like it', 'other').row].map((r) => r.split(':')[0]), ['tracker', 'sleep', 'other']);
    is('a daily reminder is offered where its row has one', [planRemind('sleep', 'list'), planRemind('meals', 'tracker'), planRemind('', 'tracker'), planRemind('', 'list')], [true, false, true, false]);
    is('what goes with a wish', Object.keys(body).filter((k) => body[k] !== undefined), ['app', 'answers', 'must', 'look', 'row', 'last', 'country', 'today']);
    is('the look that goes with it', [body.look, body.answers.includes('Weekly')], [{ name: 'Mint', seed: '#0b7a55', page: '#e9f7f0', ink: '#12302a', mood: 'light', font: 'newsreader' }, true]);
    // The wait names only what has come.
    is('half of one', planSteps(T.slice(0, T.indexOf('"nums"'))).filter((x) => !['Its look', 'Its drawing', 'What it keeps'].includes(x)), []);
    if (planSteps(T).length < 5) bad(`the wait has only ${planSteps(T).length} things to say`);
  }

  /* ---- the review before 0.94 (25 December 2026) ---- */
  {
    const { factOf } = await server.ssrLoadModule('/src/lib/fact.ts');
    const { isOver } = await server.ssrLoadModule('/src/lib/alerts.ts');
    const at = new Date(2026, 11, 25, 12).getTime();
    const says = (over) => factOf('pregnancy', { 'pregnancy:v1': { due: '2027-04-13', over } }, at);
    if (!/days to go/.test(says(null))) problems.add(`pregnancy: its card should count the days, and says "${says(null)}"`);
    if (says('2026-12-20')) problems.add(`pregnancy: no longer pregnant, and its card still says "${says('2026-12-20')}"`);
    const ends = { 'x:v1': { over: '2026-12-31' } };
    const page = (id) => readFileSync(join(root, `kit/models/${id}.html`), 'utf8');
    if (isOver(page('todo'), ends)) problems.add('another app that keeps a day called "over" would lose its daily reminder');
    if (!isOver(page('pregnancy'), ends)) problems.add('"no longer pregnant" would keep its daily reminder');
    // The planner's alerts fall on the days its page shows a task (30 December 2026): the two rules are held together over two years.
    {
      const { fallsOn, alertsOf } = await server.ssrLoadModule('/src/lib/alerts.ts');
      const src = page('planner');
      const line = (from) => src.slice(src.indexOf(from), src.indexOf('\n', src.indexOf(from)));
      const block = src.slice(src.indexOf('  function occurs(t, day) {'), src.indexOf('  var dayTasks = '));
      const occurs = new Function(`const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), DAY = 864e5; ${['  var parse = ', '  var addDays = ', '  var daysBetween = ', '  var isoDay = ', '  var mondayOf = '].map(line).join('\n')} ${block}; return occurs;`)();
      const reps = [{ kind: 'once', every: 1 }, { kind: 'daily', every: 1 }, { kind: 'daily', every: 3, end: '2027-02-01' }, { kind: 'weekly', every: 1, days: [1, 3, 5] }, { kind: 'weekly', every: 2 }, { kind: 'weekly', every: 3, days: [7] }, { kind: 'monthly', every: 1 }, { kind: 'monthly', every: 2, dom: 31 }];
      const days = Array.from({ length: 760 }, (_, i) => ((d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date(2026, 11, 1 + i, 12)));
      for (const date of ['2026-12-06', '2026-12-31', '2027-01-30', '2027-03-28']) for (const rep of reps) {
        const t = { date, rep, skip: { '2027-01-04': 1 } };
        const wrong = days.find((d) => !!occurs(t, d) !== fallsOn(t, d));
        if (wrong) problems.add(`planner: a task from ${date}, ${JSON.stringify(rep)}, stands on ${wrong} in ${occurs(t, wrong) ? 'its page and not in its alerts' : 'its alerts and not on its page'}`);
      }
      const now = new Date(2026, 11, 30, 12).getTime();
      // The list begins on the day it is made, so this day is stood in for (31 December 2026: it failed the day after it was written).
      const Day = Date;
      globalThis.Date = class extends Day { constructor(...a) { if (a.length) super(...a); else super(now); } };
      const got = alertsOf('planner', { 'planner:v1': { tasks: [{ id: 'a', title: 'Dentist', date: '2026-12-31', start: '09:30' }, { id: 'b', title: 'Wake up', date: '2026-12-01', start: '07:00', rep: { kind: 'daily' } }, { id: 'c', title: 'Run', date: '2026-12-29', start: '18:00', rep: { kind: 'daily' }, done: { '2026-12-30': 1 } }, { id: 'd', title: 'Holiday', date: '2026-12-31', allDay: true, start: '09:00' }, { id: 'e', title: 'Some day', date: null, start: null }] } }, now);
      globalThis.Date = Day;
      if (got[0]?.body !== 'Dentist' || got[1]?.body !== 'Run' || got.length !== 14 || new Set(got.map((x) => x.key)).size !== 14) problems.add(`planner: its alerts are ${JSON.stringify(got.slice(0, 3))} and ${got.length} in all, not the dentist and thirteen runs`);
    }
    // Two muscles that share a shape on the map: the one trained last colours it.
    const w = page('workouts');
    if (!w.includes('heat[m] = 1 - rec[m] / 1e4')) problems.add('workouts: the map of how long ago can show a rested muscle over one trained today (upper back and lats share a shape)');
  }

  /* ---- buying (22 December 2026; rows 6.1 to 6.6 of tests/launch.md). The screens themselves are in tests/pay.py. ---- */
  {
    const read = (f) => readFileSync(join(root, f), 'utf8');
    const P = await server.ssrLoadModule('/src/lib/plan.ts');
    const S = await server.ssrLoadModule('/src/lib/shop.ts');
    const { factsOf, wishHead, exFor } = await server.ssrLoadModule('/src/screens/PayV.tsx');
    const { wishOf } = await server.ssrLoadModule('/src/lib/first.ts');
    const { planSays } = await server.ssrLoadModule('/src/screens/Locked.tsx');
    const F = await server.ssrLoadModule('/supabase/functions/_shared/free.ts');
    const is = (what, got, want) => JSON.stringify(got) !== JSON.stringify(want) && problems.add(`buying: ${what} gives ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
    const DAY = 86_400_000;
    const now = Date.UTC(2026, 11, 22, 12);

    // What Julian decided (19 and 21 December): how much each plan holds, and what comes before one.
    is('what the plans hold', [P.HOLDS, P.BEFORE], [{ month: { apps: 10, edits: 10, swaps: 3 }, year: { apps: 20, edits: 10, swaps: 2 } }, { apps: 1, edits: 1 }]);

    // Open or locked, every case in the row. A plan that began ten days ago, unless it says otherwise.
    const y = (o) => ({ tier: 'year', at: now - 10 * DAY, until: now + 5 * DAY, renews: true, seen: now - DAY, ...o });
    const CASES = [
      ['nobody ever paid', { tier: 'free', at: 0 }, false, 'never', 0],
      ['free days running', y({ trial: true, until: now + 2 * DAY }), true, 'trial', now + 2 * DAY],
      ['free days, switched off, days left', y({ trial: true, renews: false, until: now + 2 * DAY }), true, 'trial-off', now + 2 * DAY],
      ['free days, switched off, their last moment', y({ trial: true, renews: false, until: now + 1 }), true, 'trial-off', now + 1],
      ['free days over', y({ trial: true, renews: false, until: now }), false, 'trial-over', now],
      ['paid', y({}), true, 'paid', now + 5 * DAY],
      ['renewal off, time left', y({ renews: false }), true, 'off', now + 5 * DAY],
      ['renewal off, time gone', y({ renews: false, until: now - 1 }), false, 'lapsed', now - 1],
      ['a payment late, two days on', y({ late: true, until: now - 2 * DAY }), true, 'late', now + 14 * DAY],
      ['a payment late, and Apple says until when', y({ late: true, until: now - 2 * DAY, grace: now + DAY }), true, 'late', now + DAY],
      ['a payment late, and that day is past', y({ late: true, until: now - 4 * DAY, grace: now - DAY }), false, 'unpaid', now - 4 * DAY],
      ['a payment late for sixteen days', y({ late: true, until: now - 16 * DAY }), false, 'unpaid', now - 16 * DAY],
      ['the first payment after free days never went through', y({ trial: true, late: true, until: now - 1 }), false, 'unpaid', now - 1],
      ['money given back with time left', y({ refunded: true }), false, 'refunded', now + 5 * DAY],
      ['offline since before it renewed, three days', y({ until: now - 3 * DAY, seen: now - 9 * DAY }), true, 'unheard', now + 4 * DAY],
      ['offline since before it renewed, eight days', y({ until: now - 8 * DAY, seen: now - 30 * DAY }), false, 'stale', now - 8 * DAY],
      ['offline for two months, inside its year', y({ seen: now - 60 * DAY }), true, 'paid', now + 5 * DAY],
      ['switched off, then offline: no days are added', y({ renews: false, until: now - 1, seen: now - 9 * DAY }), false, 'lapsed', now - 1],
      ['its day has come, and the shop has not its renewal yet', y({ until: now - 60_000, seen: now }), true, 'paid', now - 60_000],
      ['the same at the end of the free days', y({ trial: true, until: now - 60_000, seen: now }), true, 'paid', now - 60_000],
      ['and still not a day later', y({ until: now - DAY, seen: now }), false, 'lapsed', now - DAY],
      ['the clock put back after it ended', y({ renews: false, until: now + DAY, seen: now + 2 * DAY }), false, 'lapsed', now + DAY],
      ['a pretend plan from an older version, with no end', { tier: 'year', at: now - 9 * DAY, demo: true }, true, 'paid', 0],
    ];
    for (const [what, state, open, why, until] of CASES) {
      const a = P.access(state, now);
      is(what, [a.open, a.why, a.until, a.tier], [open, why, until, open ? 'year' : 'free']);
      // It locks once. Nothing but news from the shop opens it again, whatever the time.
      let shut = false;
      for (let t = now - 40 * DAY; t < now + 90 * DAY; t += DAY / 2) {
        const o = P.access(state, t).open;
        if (o && shut) problems.add(`buying: ${what}: locked, and then open again by itself`);
        shut = !o;
      }
      // And every one of them is said in plain words, with a day where there is one.
      const says = planSays(a);
      if (!says.line || /undefined|NaN|Invalid|1970/.test(JSON.stringify(says))) problems.add(`buying: ${what}: the plan page says ${JSON.stringify(says)}`);
    }

    // Which apps that opens. Nothing is ever taken away: this only says which of them open.
    const three = ['a', 'b', 'c'];
    const over = P.access(y({ renews: false, until: now - 1 }), now);
    const none = P.access({ tier: 'free', at: 0 }, now);
    is('with a plan, all of them open', P.openApps(P.access(y({}), now), three, true, 'none'), three);
    is('before the first paywall, the first app opens', P.openApps(none, ['a'], false, 'none'), ['a']);
    is('after "Not now" (pay to keep)', P.openApps(none, ['a'], true, 'none'), []);
    is('after "Not now" (one stays open)', P.openApps(none, ['a'], true, 'one'), ['a']);
    is('apps from before there were plans', P.openApps(none, three, true, 'none'), three);
    is('after a plan has ended (pay to keep)', P.openApps(over, three, true, 'none'), []);
    is('after a plan has ended (one stays open)', P.openApps(over, three, true, 'one'), ['a']);
    // The small ones that are open to everybody (?small=1): they never count, whatever else is so.
    is('small ones, after "Not now"', P.openApps(none, ['s', 'a'], true, 'none', ['s']), ['s']);
    is('small ones beside the first app', P.openApps(none, ['s', 'a', 't'], true, 'one', ['s', 't']), ['s', 'a', 't']);
    is('small ones are not apps from before there were plans', P.openApps(none, ['s', 't', 'a'], true, 'none', ['s', 't']), ['s', 't']);
    is('small ones after a plan has ended', P.openApps(over, ['a', 's', 'b'], true, 'none', ['s']), ['s']);
    // Our own ready-made apps never count (row 6.8). Whether they stay open without a plan is SMALL_OPEN's to say.
    is('ready-made apps beside the first app, before the paywall', P.openApps(none, ['r', 'a'], false, 'none', [], ['r']), ['r', 'a']);
    is('ready-made apps after "Not now"', P.openApps(none, ['r', 'a'], true, 'one', [], ['r']), ['a']);
    is('ready-made apps alone have nothing to pay for', P.openApps(none, ['r', 'q'], true, 'none', [], ['r', 'q']), ['r', 'q']);
    // From Yearly to Monthly (row 6.9): what they picked, never more than there is room for, and nothing that has gone.
    is('which stay open', [P.picksOf(['a', 'x', 'c'], [{ id: 'a' }, { id: 'b' }, { id: 'c' }], 2), P.picksOf([], [{ id: 'a' }], 2)], [['a', 'c'], []]);
    is('no app is small until Julian says', [P.SMALL_OPEN, P.smallKind('shopping'), P.counted([{ id: 'a' }]).length], [false, false, 1]);

    // Swaps: only once the library is full, and only what was made since then.
    const month = new Date().toISOString().slice(0, 7);
    const lib = (...ids) => ids.map((id) => ({ id }));
    is('swaps', [P.swapped(null, lib('a', 'b'), 2), P.swapped({ month, ids: ['a', 'b'], swaps: 0 }, lib('a', 'b'), 2), P.swapped({ month, ids: ['a', 'b'], swaps: 1 }, lib('b', 'c'), 2), P.swapped({ month: '2020-01', ids: ['a', 'b'], swaps: 9 }, lib('b', 'c'), 2)], [0, 0, 2, 0]);

    // What a price is called, in the buyer's own money.
    const item = (plan, price, amount, money, free = null) => ({ plan, price, amount, money, every: { n: 1, unit: plan }, monthly: '', free });
    const uk = { year: item('year', '£39.99', 39.99, 'GBP', { n: 3, unit: 'day' }), month: item('month', '£6.99', 6.99, 'GBP') };
    is('the words of a price', [S.inFull(uk.year), S.inFull(uk.month), S.byDay(uk.year), S.byDay(uk.month), S.saving(uk)], ['3 days free, then £39.99 a year', '£6.99 a month', 'about 11p a day', 'about 23p a day', 'Save 52%']);
    is('no free days', [S.inFull({ ...uk.year, free: null }), S.freeDays({ ...uk.year, free: null }), S.freeDays({ ...uk.year, free: { n: 1, unit: 'week' } })], ['£39.99 a year', '', '1 week free']);
    is('a day in other money', [S.byDay(item('year', '39,99 €', 39.99, 'EUR')), S.byDay(item('year', '¥6,000', 6000, 'JPY')), S.byDay(item('year', '₹3,999.00', 3999, 'INR')), S.byDay(item('month', 'CHF 6.90', 6.9, 'CHF')), S.byDay(item('year', '$39.99', 39.99, 'USD')), S.byDay(item('month', '0,05 €', 0.05, 'EUR'))], ['about 0,11 € a day', 'about ¥16 a day', 'about ₹10.96 a day', 'about CHF 0.23 a day', 'about 11¢ a day', '']);
    is('a saving is never made up', [S.saving(null), S.saving({ year: uk.year }), S.saving({ year: item('year', '£80.00', 80, 'GBP'), month: uk.month }), S.saving({ year: item('year', '£83.00', 83, 'GBP'), month: uk.month })], ['', '', '', '']);
    // The key facts, for every buyer, in the words decided for them (briefs, "Pay screens").
    const facts = factsOf({ ...uk.year, monthly: '£3.33' }, now).join(' ').replace(/\u00a0/g, ' ');
    for (const w of ['Yearly: up to 20 apps kept.', '3 days free, then £39.99 a year (that is £3.33 a month). First charge on 25 December.', 'Renews every year until you cancel. The least you will pay is £39.99.', 'Cancel any time in Your plan or in your Apple subscriptions. Cancel before 24 December, ' + new Date(now + 2 * DAY).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' and you pay nothing. No notice period.', 'on 23 December.', 'You can change your mind within 14 days of starting, within 14 days of the first charge and within 14 days of each yearly renewal. Details in the Terms.'])
      if (!facts.includes(w)) problems.add(`buying: the key facts do not say "${w}": ${facts}`);
    for (const p of [{ ...uk.year, free: null }, uk.month]) if (/free|remind|pay nothing/i.test(factsOf(p, now).join(' '))) problems.add(`buying: the key facts name free days that this buyer cannot have: ${factsOf(p, now).join(' ')}`);

    // What the shop says, read as our own few facts.
    const iso = (t) => new Date(t).toISOString();
    const sub = (o) => ({ purchaseDate: iso(now - 3 * DAY), expiresDate: iso(now + 5 * DAY), periodType: 'NORMAL', willRenew: true, unsubscribeDetectedAt: null, billingIssuesDetectedAt: null, gracePeriodExpiresDate: null, refundedAt: null, ...o });
    const buyer = (subs) => ({ requestDate: iso(now), subscriptionsByProductIdentifier: subs });
    const reads = (o, plan = 'year') => P.access(S.stateOf(buyer({ [S.PRODUCT[plan]]: sub(o) })), now).why;
    is('what the shop says', [reads({}), reads({ periodType: 'TRIAL' }), reads({ periodType: 'TRIAL', willRenew: false, unsubscribeDetectedAt: iso(now - DAY) }), reads({ willRenew: false, unsubscribeDetectedAt: iso(now) }), reads({ expiresDate: iso(now - DAY), willRenew: false, billingIssuesDetectedAt: iso(now - DAY) }), reads({ refundedAt: iso(now) }), reads({ refundedAt: iso(now - 9 * DAY) }), reads({ expiresDate: iso(now - DAY), willRenew: false }), P.access(S.stateOf(buyer({})), now).why], ['paid', 'trial', 'trial-off', 'off', 'late', 'refunded', 'paid', 'lapsed', 'never']);
    is('two plans: Yearly ranks above Monthly while it runs', S.stateOf(buyer({ [S.PRODUCT.year]: sub({}), [S.PRODUCT.month]: sub({ expiresDate: iso(now + 20 * DAY) }) })).tier, 'year');
    is('two plans: the one that runs longest', S.stateOf(buyer({ [S.PRODUCT.year]: sub({ expiresDate: iso(now - DAY), willRenew: false }), [S.PRODUCT.month]: sub({}) })).tier, 'month');
    const intro = { price: 0, periodUnit: 'DAY', periodNumberOfUnits: 3 };
    is('free days only for somebody the shop says can have them', [0, 1, 2, 3, undefined].map((s) => !!S.freeOf({ introPrice: intro }, s)).concat(!!S.freeOf({ introPrice: { ...intro, price: 1.99 } }, 2), !!S.freeOf({ introPrice: null }, 2)), [false, false, true, false, false, false, false]);
    is('how often it is charged', [S.spanOf('P1Y'), S.spanOf('P3M'), S.spanOf('P1M'), S.spanOf(null), S.spanOf('PT5M')], [{ n: 1, unit: 'year' }, { n: 3, unit: 'month' }, { n: 1, unit: 'month' }, null, null]);
    is('why a purchase did not happen', [{ code: '1' }, { code: '9', userCancelled: true }, { code: '20' }, { code: 10 }, { code: '35' }, { code: '3' }, { code: '7' }, new Error('x'), null].map(S.whyOf), ['no', 'no', 'wait', 'away', 'away', 'shut', 'failed', 'failed', 'failed']);

    // A wish from the new first screens says something about the person on a second line. No pay screen shows it, or is misled by it.
    const both = wishOf('A calorie tracker.', 'I am vegetarian and want to lose 5 kg');
    is('the heading of a wish', [both, 'calorie tracker', 'Make me a gym log', 'i want an app that wakes me', 'track my water', wishOf('', 'My money is gone')].map(wishHead), ['Make your calorie tracker', 'Make your calorie tracker', 'Make your gym log', 'Make your next app', 'Make your next app', 'Make your next app']);
    is('the picture of a wish', [exFor(both)?.key, exFor('calorie tracker')?.key, exFor('something nobody has a picture of')?.key ?? null], [exFor('calorie tracker')?.key, 'kit-calories', null]);

    // The names of the products move with the app's own name; no price is written in our code but the stand-in's.
    const appId = /appId:\s*'([^']+)'/.exec(read('capacitor.config.ts'))?.[1];
    for (const id of Object.values(S.PRODUCT)) if (!appId || !id.startsWith(appId + '.')) problems.add(`buying: the product ${id} does not start with the app's own name, ${appId}`);
    if (!/const PRODUCTS = '([^']+)'/.exec(read('supabase/functions/_shared/free.ts'))?.[1]?.startsWith(appId + '.')) problems.add('buying: our server looks for products under another name than the app has (PRODUCTS in _shared/free.ts)');
    const bare = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:"'`])\/\/.*$/gm, '$1');
    for (const f of ['src/lib/plan.ts', 'src/lib/try.ts', 'src/lib/shop.ts', ...['Pay', 'PayV', 'Locked', 'HaveIt', 'You', 'YouStore'].map((n) => `src/screens/${n}.tsx`)]) {
      const code = f.endsWith('shop.ts') ? bare(f).replace(/function pretendGoods\(\)[\s\S]*?\n\}/, '') : bare(f);
      const m = /[£€¥]\s?\d|\$\d+[.,]\d|\d+[.,]99\b/.exec(code);
      if (m) problems.add(`buying: ${f} has a price written in it ("${m[0]}"): only the shop says what something costs`);
    }
    // Said nowhere on the pay screens and in You, because this build does not make them true (row 6.6).
    for (const f of ['Pay', 'PayV', 'Locked', 'You', 'YouStore'].map((n) => `src/screens/${n}.tsx`)) {
      const m = /sign in with apple|never lose|yours to keep|phone.s backup|for life|half price|get new apps first|a badge\b/i.exec(bare(f));
      if (m) problems.add(`buying: ${f} says "${m[0]}", which nothing here makes true yet`);
    }
    // The tests' own copy of the iPhone app, with plans on and a made-up key, is never the one that goes to Apple.
    for (const f of ['.github/workflows/ios.yml', 'package.json']) if (/tests-pay/.test(read(f))) problems.add(`buying: ${f} makes the iPhone app with --mode tests-pay, which is only for tests/pay.py`);
    // Switched on, it needs all of this. A build that could not sell must not be sent.
    if (P.PAY_LIVE) {
      if (!/^appl_/.test(S.SHOP_KEY)) problems.add('buying: PAY_LIVE is on with no key for the shop (SHOP_KEY in src/lib/shop.ts)');
      if (!JSON.parse(read('package.json')).dependencies['@revenuecat/purchases-capacitor']) problems.add('buying: PAY_LIVE is on without @revenuecat/purchases-capacitor, so nothing can be bought');
      if (!read('public/privacy.html').includes('RevenueCat')) problems.add('buying: PAY_LIVE is on, and the privacy page does not name RevenueCat');
      if (!read('ios/App/App/PrivacyInfo.xcprivacy').includes('NSPrivacyCollectedDataTypePurchaseHistory')) problems.add('buying: PAY_LIVE is on, and PrivacyInfo.xcprivacy does not say that purchases are collected');
    }

    // The free app and the free change, counted by our server (supabase/functions/_shared/free.ts), on lists in place of its tables.
    const tables = { settings: [{ key: 'ai', value: {} }], free_used: [], plans: [] };
    const trips = [];
    const db = {
      from(t) {
        let hit = [...tables[t]];
        let one = false;
        const q = {
          select: () => (trips.push(t), q),
          eq: (k, v) => ((hit = hit.filter((r) => r[k] === v)), q),
          maybeSingle: () => ((one = true), q),
          insert: async (r) => (tables[t].some((x) => ['device', 'what', 'one'].every((k) => x[k] === r[k])) ? { error: { code: '23505' } } : (tables[t].push(r), { error: null })),
          upsert: async (r) => ((tables[t] = [...tables[t].filter((x) => x.device !== r.device), r]), { error: null }),
          then: (yes) => Promise.resolve({ data: one ? hit[0] || null : hit, error: null }).then(yes),
        };
        return q;
      },
    };
    // Every step the app writer has is placed here on purpose: one it learns later (plan and replan, 22 December 2026) would else
    // be a way round the count.
    const steps = /if \(!\[(.+?)\]\.includes\(kind\)\) return no\(req, 'bad_request'/.exec(readFileSync(root + 'supabase/functions/make/index.ts', 'utf8'))?.[1].match(/'(\w+)'/g)?.map((x) => x.slice(1, -1)) || [];
    const past = (left) => steps.filter((k) => F.mayGo(k, left)).sort().join(' ');
    is('the steps that go on past the free ones', [steps.length > 9, past({ builds: 0, fixes: 0 }), past({ builds: 0, fixes: 1 })], [true, 'check repair suggest wish', 'change check edit repair replan suggest wish']);
    const me = 'phone1';
    const stops = async (kind, code = 'app-ios') => F.freeStop(db, kind, code, me);
    const says = (o = {}, code = 'app-ios') => F.freeAnswer(db, o, code, me);
    F.freeSet({ on: true });
    is('the count, switched off', [await stops('code'), await stops('change'), trips.length, await says({ opened: [{ what: 'build', one: 'app1' }] }), tables.free_used.length], ['', '', 0, { ok: true, on: false }, 0]);
    tables.settings[0].value = { free: { builds: 1, fixes: 1 } };
    F.freeSet(tables.settings[0].value);
    const { Deno: hadDeno } = globalThis;
    const hadFetch = globalThis.fetch;
    let shop = { subscriber: { subscriptions: {} } };
    let asked = 0;
    globalThis.Deno = { env: { get: (k) => (k === 'REVENUECAT_KEY' ? 'a-key' : undefined) } };
    globalThis.fetch = async () => ((asked += 1), shop ? new Response(JSON.stringify(shop)) : new Response('', { status: 500 }));
    const quiet = console.error;
    console.error = () => undefined;
    try {
      is('the free app: every step of it goes on', await Promise.all(['ask', 'design', 'code', 'edit', 'repair', 'check'].map((k) => stops(k))), ['', '', '', '', '', '']);
      // Turned down, failed or stopped: the phone tells nothing, so nothing has changed. The same steps go on again.
      is('after a build that never opened', [await stops('ask'), await stops('code'), await says()], ['', '', { ok: true, on: true, builds: 1, fixes: 1, plan: false }]);
      is('once it has opened', await says({ opened: [{ what: 'build', one: 'app1' }] }), { ok: true, on: true, builds: 0, fixes: 1, plan: false });
      is('told twice, it counts once', [(await says({ opened: [{ what: 'build', one: 'app1' }, { what: 'build', one: 'app1' }] })).builds, tables.free_used.length], [0, 1]);
      is('then another app needs a plan, and the one change does not', await Promise.all(['ask', 'design', 'code', 'whole', 'change', 'edit', 'repair', 'check'].map((k) => stops(k))), ['plan', 'plan', 'plan', 'plan', '', '', '', '']);
      is('a change that failed leaves it', [await stops('edit'), (await says()).fixes], ['', 1]);
      is('the change has opened', (await says({ opened: [{ what: 'fix', one: 'app1:x' }] })).fixes, 0);
      is('then a change needs a plan too, and what is under way is finished', await Promise.all(['change', 'edit', 'repair', 'check'].map((k) => stops(k))), ['plan', 'plan', '', '']);
      is('nobody else is stopped', [await stops('code', 'test5'), await F.freeStop(db, 'code', 'app-ios', 'phone2')], ['', '']);
      is('junk is not written down', [(await says({ opened: [{ what: 'gift', one: 'x' }, { what: 'fix', one: 'a b' }, 7, null, { what: 'fix' }] })).ok, tables.free_used.length, F.openedOf('x').length], [true, 2, 0]);
      is('under 13 nothing is written down', await says({ age: 'u13', opened: [{ what: 'build', one: 'z' }] }), { ok: true, on: false });
      // A plan: our server asks the shop, never the phone.
      const name = '$RCAnonymousID:' + 'ab12'.repeat(8);
      is('a phone that only says it has paid', [(await says({ shop: 'me' })).plan, await stops('code'), asked], [false, 'plan', 0]);
      shop = { subscriber: { subscriptions: { [S.PRODUCT.year]: { purchase_date: iso(Date.now() - DAY), expires_date: iso(Date.now() + 2 * DAY), period_type: 'trial', refunded_at: null, billing_issues_detected_at: null, grace_period_expires_date: null } } } };
      is('a phone with a plan', [(await says({ shop: name })).plan, await stops('code'), await stops('change'), asked], [true, '', '', 1]);
      tables.plans[0].checked = iso(Date.now() - 2 * DAY);
      shop = null;
      is('the shop does not answer: nobody is turned away', await stops('code'), '');
      tables.plans[0].until = iso(Date.now() - DAY);
      is('nor when its day is past', await stops('code'), '');
      shop = { subscriber: { subscriptions: {} } };
      is('the shop says it has ended', await stops('code'), 'plan');
      globalThis.Deno.env.get = () => undefined;
      is('without the key, nobody is turned away', await stops('code'), '');
    } finally {
      console.error = quiet;
      globalThis.fetch = hadFetch;
      if (hadDeno) globalThis.Deno = hadDeno;
      else delete globalThis.Deno;
      F.freeSet(null);
    }
    // The phone and our server make the same of the same buyer, at every moment.
    for (let i = 0; i < 400; i += 1) {
      const maybe = (t) => (rnd() < 0.3 ? iso(t) : null);
      const [bought, ends] = [now - rnd() * 20 * DAY, now + (rnd() - 0.6) * 30 * DAY];
      const [off, late, grace, back] = [maybe(now), maybe(now), maybe(ends + rnd() * 20 * DAY), rnd() < 0.1 ? iso(bought + (rnd() - 0.5) * 9 * DAY) : null];
      const type = rnd() < 0.4 ? 'TRIAL' : 'NORMAL';
      const phone = P.access(S.stateOf(buyer({ [S.PRODUCT.year]: sub({ purchaseDate: iso(bought), expiresDate: iso(ends), periodType: type, willRenew: !off && !late, unsubscribeDetectedAt: off, billingIssuesDetectedAt: late, gracePeriodExpiresDate: grace, refundedAt: back }) })), now).open;
      const ours = F.untilOf({ subscriber: { subscriptions: { [S.PRODUCT.year]: { purchase_date: iso(bought), expires_date: iso(ends), period_type: type.toLowerCase(), unsubscribe_detected_at: off, billing_issues_detected_at: late, grace_period_expires_date: grace, refunded_at: back } } } }) > now;
      if (phone !== ours) problems.add(`buying: the phone says ${phone ? 'open' : 'locked'} and our server the other way: ends ${iso(ends)}, now ${iso(now)}, ${type}, late ${!!late}, grace ${grace}, money back ${back}, bought ${iso(bought)}`);
    }
  }
} finally {
  await server.close();
}

for (const [key, seen] of broken) problems.add(`${key}, ${seen.n} path(s), for example ${seen.eg}`);
if (problems.size) {
  console.log(`${problems.size} catalog problem(s)`);
  for (const p of [...problems].slice(0, 40)) console.log(' - ' + p.slice(0, 700));
  process.exit(1);
}
const n = (x) => x.toLocaleString('en-GB');
console.log(`catalog: 0 problems (${n(paths)} answer paths, ${n(questions)} questions, ${n(plansTried)} AI plans tried of which ${n(plansKept)} were usable, ${n(oldTools)} tools saved by ${oldVersions} older versions still open)`);
