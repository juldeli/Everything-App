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
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { oldProblem, readSamples, srcHash, versionOf, writeSample } from './old-tools.mjs';

const WALKS = Number(process.env.WALKS || 400); // answer paths tried per built-in tool
const PLANS = Number(process.env.PLANS || 1500); // made-up AI plans tried, of each kind
const root = fileURLToPath(new URL('..', import.meta.url));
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
  // The library's "Make another" ideas (18 December 2026; Julian, 16 December: "we got 4 trackers"): each a different
  // kind of app, none they already have, the ones that go with their apps first, and a surprise in the last place.
  {
    const { nextIdeas, nextBeyond, EXAMPLES: SHOWN } = await server.ssrLoadModule('/src/lib/examples.ts');
    for (const e of SHOWN) if (!e.form || !e.area) problems.add(`the example ${e.key} has no kind or part of life, so Make another cannot place it`);
    const libs = [[], ['Calories a calorie tracker'], ['Calories calorie tracker', 'Water water tracker'], ['Flashcards make me a quizlet', 'Urge Log a tracker to count and cut down a habit', 'Christmas Planner a planner for christmas gifts', 'Sleep sleep tracker'], ['Look One a test app', 'Look Two a test app'], ['Revision revision timetable for my gcses'], ['Study Flashcards flashcards for studying', 'Food Diary a food diary']];
    for (const have of libs)
      for (const n of [1, 2, 4, 6]) {
        const got = nextBeyond(have, n);
        const said = `Make another for ${JSON.stringify(have)} (${n} ideas) gave ${JSON.stringify(got.map((e) => e.words))}`;
        const words = new Set(have.join(' ').toLowerCase().match(/[a-z0-9-]+/g) ?? []);
        if (got.length !== n && (got.length < 2 || got.length % 2)) problems.add(`${said}: not ${n} ideas, nor an even row`);
        if (new Set(got.map((e) => e.form)).size !== got.length) problems.add(`${said}: two of one kind`);
        if (got.filter((e) => e.form === 'tracker').length > 1) problems.add(`${said}: more than one tracker`);
        if (got.some((e) => e.tags.some((t) => words.has(t)))) problems.add(`${said}: an app they already have`);
        if (n >= 2 && !got[got.length - 1]?.wild) problems.add(`${said}: no surprise in the last place`);
        if (got.some((e, i) => e.wild && got.slice(i + 1).some((x) => !x.wild))) problems.add(`${said}: a surprise before an everyday idea`);
      }
    // A library that already has nearly every kind still gets a full row, with no idea twice.
    for (const n of [4, 6]) {
      const full = nextBeyond(['calorie tracker', 'study timer', 'flashcards', 'shopping list', 'running coach', 'revision timetable', 'mood journal', 'gym workout log', 'meditation app'], n);
      const said = `Make another for a library with nearly every kind (${n} ideas) gave ${JSON.stringify(full.map((e) => e.words))}`;
      if (full.length < 2 || full.length % 2 || new Set(full.map((e) => e.key)).size !== full.length) problems.add(`${said}: not an even row of different ideas`);
      if (full.some((e, i) => e.wild && full.slice(i + 1).some((x) => !x.wild))) problems.add(`${said}: a surprise before an everyday idea`);
      if (full.filter((e) => e.form === 'tracker').length > 1) problems.add(`${said}: more than one tracker`);
    }
    // One app that names nearly every kind (the edge-case audit's case): never a row of trackers.
    for (const n of [4, 6]) {
      const hub = nextBeyond(['Life Hub an everything app for my calories, gym, study timer, flashcards, mood journal, shopping list, running, meditation, revision, my dog, zombies, the weather and my steps'], n);
      if (hub.filter((e) => e.form === 'tracker').length > 1 || hub.length % 2) problems.add(`Make another for an app that names nearly every kind (${n} ideas) gave ${JSON.stringify(hub.map((e) => e.words))}`);
    }
    // The ones that go with their apps come first: after a calorie tracker, the first two are from food's neighbours.
    const first = nextBeyond(['Calories a calorie tracker'], 4);
    if (!first.slice(0, 2).every((e) => ['home', 'fitness', 'body'].includes(e.area)) || !first.some((e) => e.key === 'kit-shopping')) problems.add(`Make another after a calorie tracker gave ${JSON.stringify(first.map((e) => e.words))}: the first two should go with food (a shopping list, a run, a body tracker)`);
    // Their own part of life ranks below the ones next to it (the design review's case): no second sleep app.
    if (nextBeyond(['Sleep sleep tracker', 'Water water tracker'], 2).some((e) => e.area === 'sleep')) problems.add(`Make another offered a second sleep app to someone with a sleep tracker: ${JSON.stringify(nextBeyond(['Sleep sleep tracker', 'Water water tracker'], 2).map((e) => e.words))}`);
    // Words joined by a hyphen, and the -ing and plural forms, count as the word.
    for (const [have, key] of [['Calorie-Counter a calorie-counting app', 'kit-calories'], ['Journaling a daily journaling app', 'kit-journal'], ['My Habits', 'kit-habits']])
      if (nextBeyond([have], 6).some((e) => e.key === key)) problems.add(`Make another offered ${key} to someone whose app is ${JSON.stringify(have)}`);
    // The top ten come first (20 Dec 2026, Julian: "number one right in front of them"), in order, leaving out any they
    // have; the rules above hold for the ideas beyond them.
    {
      const { TOP_TEN } = await server.ssrLoadModule('/src/lib/top-ten.ts');
      if (TOP_TEN.length !== 10 || new Set(TOP_TEN.map((e) => e.key)).size !== 10) problems.add('the top ten is not ten different apps');
      const fs = await import('node:fs');
      for (const e of TOP_TEN) if (!fs.existsSync(root + 'public/gallery/ex-' + e.key + '.webp')) problems.add(`the top ten's ${e.key} has no picture`);
      const want = (have, n) => { const w = new Set(have.join(' ').toLowerCase().match(/[a-z0-9-]+/g) ?? []); return TOP_TEN.filter((e) => !e.tags.some((t) => w.has(t))).slice(0, n).map((e) => e.key); };
      for (const have of [[], ['Calories a calorie tracker'], ['Habits habit tracker', 'Budget budget planner'], ['Water water tracker']])
        for (const n of [1, 3, 6]) {
          const got = nextIdeas(have, n).map((e) => e.key);
          if (JSON.stringify(got) !== JSON.stringify(want(have, n))) problems.add(`Make another for ${JSON.stringify(have)} (${n}) gave ${JSON.stringify(got)}, not the top ten in order: ${JSON.stringify(want(have, n))}`);
        }
      if (nextIdeas([], 1)[0]?.key !== 'kit-calories') problems.add('number one is not first in Make another');
      const lots = nextIdeas(['calorie tracker', 'habit tracker', 'budget planner', 'gym workout', 'flashcards', 'to-do list', 'meal planner', 'period tracker', 'basketball game'], 4);
      if (lots[0]?.key !== 'kit-water' || lots.length !== 4 || new Set(lots.map((e) => e.key)).size !== 4) problems.add(`with nine of the ten, Make another gave ${JSON.stringify(lots.map((e) => e.key))}: water first, then three more`);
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
      const { readBrief, joinApp, setupValues, answersText, setupText, lookLine, designOf, applyEdits, impText, scriptsParse, newDupIds } = await server.ssrLoadModule('/src/lib/make.ts');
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
      same('the brief: questions', b.qs.map((q) => [q.id, q.when, q.pick, q.opts.length]), [['q1', 'design', 'one', 2], ['q2', 'design', 'many', 6], ['q3', 'design', 'text', 0], ['s1', 'build', 'text', 0], ['s2', 'build', 'many', 2]]);
      same('the brief: checklist', b.must, ['A big button', 'A total']);
      same('option icons: a known one is kept, anything else dropped', b.qs[0].opts.map((o) => o.i), ['dumbbell', '']);
      // The AI is told the same icon names the app can draw.
      const { ICON_NAMES } = await server.ssrLoadModule('/src/ui/icons.tsx');
      const told = (readFileSync(root + 'supabase/functions/make/index.ts', 'utf8').match(/exactly one of: ([a-z ]+)\)/) || [])[1] || '';
      same('the icons the AI is told about', told.split(' ').sort(), [...ICON_NAMES].sort());
      const { joinSaid } = await server.ssrLoadModule('/src/lib/dictate.ts');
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
        const { featuresOf, offOf, withOff, leaderNamed } = await server.ssrLoadModule('/src/lib/features.ts');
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
        for (const id of ['habits', 'focus', 'quit', 'sleep', 'running', 'baby', 'flashcards', 'golf', 'countdown', 'calories', 'budget', 'periods', 'pregnancy', 'chores'])
          same(`the ready-made ${id} app keeps a drawing that moves`, /class="ui-(sway|wave|bob|twinkle|breathe|heave|blink|orbit)\b/.test(readFileSync(root + `kit/models/${id}.html`, 'utf8')), true);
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
      const { renameApp, accentsFor, hueName, frameDoc: frame } = await server.ssrLoadModule('/src/lib/make.ts');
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
      const six = accentsFor('#4255ff');
      same('six colours, its own first, all different', [six.length, six[0].name, six[0].hex, new Set(six.map((x) => x.name)).size], [6, 'Its own', '#4255ff', 6]);
      same('a white accent gets ready colours', accentsFor('#ffffff').map((x) => x.hex).slice(0, 3), ['#ffffff', '#4255ff', '#16a34a']);
      same('colour names', ['#4255ff', '#e11d48', '#16a34a', '#ffffff'].map(hueName), ['Blue', 'Red', 'Green', 'White']);
      same('a picked colour is laid over the accent', [frame('<!doctype html><html><head></head><body></body></html>', false, undefined, null, null, '#16a34a').includes(':root{--accent:#16a34a !important}'), frame('<!doctype html><html><head></head><body></body></html>', false, undefined, null, null, 'red;}body{x').includes('--accent')], [true, false]);
      // Colours that read (13 December, night): a neon lime picked for an app on a cream page could hardly be seen.
      {
        const { readable, contrast, shownAccent, readBrief: rb } = await server.ssrLoadModule('/src/lib/make.ts');
        const cream = '#fff6e8';
        const lime = readable('#9fff1a', cream);
        same('a neon lime on cream is made to read, and stays a green', [contrast(lime, cream) >= 3, ['Lime', 'Green'].includes(hueName(lime))], [true, true]);
        same('a colour that already reads is left exactly as it is', [readable('#4255ff', '#f6f7fb'), readable('#ffd166', '#103b2c'), readable('#ffffff', '#110033', 7)], ['#4255ff', '#ffd166', '#ffffff']);
        same('a pale colour on a dark page is made lighter, not darker', contrast(readable('#2a3a2a', '#0b1020'), '#0b1020') >= 3, true);
        same('anything that is not a colour is left alone', [readable('red', cream), readable('#9fff1a', 'cream')], ['red', '#9fff1a']);
        const offered = accentsFor('#ff7a1a', cream);
        same('every colour offered for a cream look reads on it, all different', [offered.length, offered.every((x) => contrast(x.hex, cream) >= 3), new Set(offered.map((x) => x.hex)).size], [6, true, 6]);
        same('every colour offered for a dark look reads on it', accentsFor('#7c5cff', '#0d1b2a').every((x) => contrast(x.hex, '#0d1b2a') >= 3), true);
        same('a warm page is offered a cool colour first, a green page a pink one', [['Blue', 'Sky', 'Teal', 'Indigo'].includes(accentsFor('#ff7a1a', cream)[1].name), ['Pink', 'Violet', 'Red'].includes(accentsFor('#2d6a4a', '#e9efe9')[1].name)], [true, true]);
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
      same('a written body that defines its own drawings is left as it is', joinApp(spriteDesign, code).ok && !joinApp(spriteDesign, code).html.includes('<symbol'), true);
      const ed = (f, t) => `<<<<<<< SEARCH\n${f}\n=======\n${t}\n>>>>>>> REPLACE`;
      const pg = '<h1>A</h1>\n<p>one</p>\n<p>two</p>\n<p>two</p>';
      same('edits apply in order, each found once', applyEdits(pg, ed('<h1>A</h1>', '<h1>B</h1>') + '\n' + ed('<p>one</p>', '<p>1</p>')), { ok: true, html: '<h1>B</h1>\n<p>1</p>\n<p>two</p>\n<p>two</p>', n: 2 });
      {
        // The questions depend on the kind of thing (20 Dec 2026, lib/kinds.ts).
        const { stepsFor, keepQs } = await server.ssrLoadModule('/src/lib/kinds.ts');
        const { noneOf } = await server.ssrLoadModule('/src/lib/make.ts');
        const B = (o) => ({ name: 'x', kind: '', like: '', sort: '', copy: '', ...o });
        const pick = (st) => [st.sort, st.copy, st.look, st.font, st.colour, st.lookQs];
        same('a named game gets no look, font or colour questions', pick(stepsFor(B({ kind: 'american football game', sort: 'game', copy: 'Retro Bowl', like: 'Retro Bowl' }), 'make me retro bowl')), ['game', 'Retro Bowl', false, false, false, 0]);
        same('a copy the AI names that is not in their words does not count', stepsFor(B({ sort: 'tracker', copy: 'MyFitnessPal' }), 'a calorie tracker').copy, '');
        same('a game with nothing named gets no app look cards and one look question', pick(stepsFor(B({ kind: 'basketball game' }), 'a basketball game')), ['game', '', false, false, false, 1]);
        same('an app keeps its look cards, font and colour', pick(stepsFor(B({ kind: 'tap counter' }), 'a tally counter')), ['tracker', '', true, true, true, 0]);
        same('a named app of another kind gets no look questions either', pick(stepsFor(B({ kind: 'flashcards', sort: 'learning', like: 'Quizlet, Anki' }), 'make me a quizlet')).slice(1, 5), ['Quizlet', false, false, false]);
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
          same('"tracker for my" is finished, not started again', ends('tracker for my '), ['tracker for my period', 'tracker for my sleep']);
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
          const asked = suggest('calorie ').map((c) => c.next.trim());
          write('settings', { ...(had || {}), age: 'adult' });
          const adult = everyBox.flatMap(heavy);
          write('settings', had || {});
          same('under 18: no button about calories, weight or fasting', teen, []);
          if (adult.length < 4) problems.add(`the check for under 18s has nothing to find: an adult sees only ${JSON.stringify(adult)}`);
          same('under 18, the word typed by themselves: answered as ever', asked, ['calorie tracker']);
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
        same('never "Not sure yet"', [noneOf({ none: 'Not sure yet' }), noneOf({ none: '' }), noneOf({ none: 'Keep it as it is' })], ['You choose', 'You choose', 'Keep it as it is']);
      }
      same('an edit that gives a second element an id already used is caught; ids already shared before are not blamed', [newDupIds('<div id="burnday"></div><p id="x"></p><p id="x"></p>', '<div id="burnday"></div><div id="burnday" hidden></div><p id="x"></p><p id="x"></p>'), newDupIds('<a id="a"></a>', '<a id="a"></a><b id="b"></b>')], [['burnday'], []]);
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
    // Bringing rows in: reading pasted text and files, cleaning numbers and dates, and matching columns to fields.
    {
      const T = await server.ssrLoadModule('/src/lib/table.ts');
      const X = await server.ssrLoadModule('/src/lib/xlsx.ts');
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
    for (const op of ['adult', 'remind', 'loc']) if (HOST.find((r) => r.op === op)?.who === 'any') problems.add(`"${op}" must stay for our own apps only (lib/host.ts)`);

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
    if (uses('water') !== 'what you save in it' || uses('running') !== 'what you save in it, where you are') problems.add(`what "My mini apps" says our own apps can use has changed: water "${uses('water')}", running "${uses('running')}"`);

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
    for (const w of ['test', 'asdf', 'a', 'make me an app', 'hello', 'qwerty', '...', 'aaaa']) if (!vague(w)) problems.add(`"${w}" would be sent off to be made, and it says nothing (vague in lib/no.ts)`);
    for (const w of ['gym', 'a timer', '5k', 'dnd', 'test my French', 'app for my dog', 'poi', '16:8', '日記', 'habit tracker']) if (vague(w)) problems.add(`"${w}" is a real wish, and it would be stopped (vague in lib/no.ts)`);
  }

  /* ---- our pages, our address and the version the App Store shows say one thing (22 December 2026; rows 3.4, 5.8, 5.9, 8.4) ---- */
  {
    const read = (f) => readFileSync(join(root, f), 'utf8');
    const flat = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
    const { STORE_VERSION } = await server.ssrLoadModule('/src/config.ts');
    const { EMAIL } = await server.ssrLoadModule('/src/lib/contact.ts');
    const shop = [...new Set([...read('ios/App/App.xcodeproj/project.pbxproj').matchAll(/MARKETING_VERSION = ([\d.]+);/g)].map((m) => m[1]))];
    if (shop.join() !== STORE_VERSION) problems.add(`You shows version ${STORE_VERSION} (STORE_VERSION in src/config.ts) and the App Store will show ${shop.join(' and ')} (MARKETING_VERSION in the iPhone project)`);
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
    // Every place something is looked up is named on the privacy page, and the page keeps to what the photo sheet says.
    const said = read('public/privacy.html');
    const WHO = { 'open-meteo.com': 'Open-Meteo', 'openfoodfacts.org': 'Open Food Facts', 'frankfurter.dev': 'Frankfurter', 'coingecko.com': 'CoinGecko', 'wikipedia.org': 'Wikipedia', 'wikidata.org': 'Wikidata', 'wikimedia.org': 'Wikimedia Commons', 'algolia.com': 'Hacker News', 'ycombinator.com': 'Hacker News', 'dictionaryapi.dev': 'Free Dictionary API', 'openlibrary.org': 'Open Library', 'espn.com': 'ESPN', 'itunes.apple.com': 'App Store', 'anthropic.com': 'Anthropic' };
    for (const f of ['supabase/functions/net/index.ts', 'supabase/functions/make/index.ts', 'src/lib/net.ts', 'src/pieces/Brief.tsx', 'src/pieces/Tracker.tsx'])
      for (const [, host] of read(f).replace(/^\s*\/\/.*$/gm, '').matchAll(/https?:\/\/([a-z0-9.-]+)/g)) {
        if (/^(juldeli\.github\.io|localhost|127\.0\.0\.1|www\.w3\.org)$/.test(host)) continue;
        const who = Object.entries(WHO).find(([end]) => host === end || host.endsWith('.' + end))?.[1];
        if (!who || !said.includes(who)) problems.add(`${f} reaches ${host}, and the privacy page (public/privacy.html) does not name ${who || 'it'}`);
      }
    for (const f of ['public/privacy.html', 'src/ui/consent.tsx', 'src/pieces/PhotoSheet.tsx']) if (!read(f).includes('within 30 days')) problems.add(`${f} does not say how long Anthropic keeps what it is sent, as the other two do`);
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
