// Answers every question the builder can ask, thousands of ways, with no browser (about two seconds).
// It fails when:
//   - a question shows too many options. One answer: five at most, "something else" included.
//     Pick several: six at most, plus "something else". Colours and faces are pickers and do not count.
//   - any set of answers builds a tool that fails the recipe check (it would never reach the screen).
//   - a tool cannot be reached from the "Make me a…" opener, or the opener points at a tool that is gone.
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const WALKS = Number(process.env.WALKS || 400); // answer paths tried per tool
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

const problems = new Set();
const broken = new Map(); // tool and reason -> how many answer paths, and one of them
let paths = 0;
let questions = 0;

try {
  const { TOP, DEFS, defById, lookSteps, makeTool, resolve } = await server.ssrLoadModule('/src/recipe/catalog.ts');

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

  /* ---- every tool's questions ---- */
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

  for (const def of DEFS) {
    for (let w = 0; w < WALKS; w += 1) {
      const c = { a: {}, o: {} };
      for (const st of [...def.steps, ...lookSteps(def)]) {
        if (st.when && !st.when(c)) continue;
        const opts = resolve(st.opts, c);
        const q = resolve(st.q, c);
        questions += 1;
        const several = st.type === 'many';
        // "custom" is only met when editing a tool made before the blocks; its answers must stay valid, so its lists stay.
        if ((!st.ui || st.ui === 'list') && def.id !== 'custom') {
          const cap = several ? 6 : st.other ? 4 : 5;
          if (opts.length > cap) problems.add(`${def.id}, "${q}": ${opts.length} options${st.other ? ` plus "${st.other.label}"` : ''} (at most ${cap})`);
        }
        if (new Set(opts.map((o) => o.id)).size !== opts.length) problems.add(`${def.id}, "${q}": two options share an id`);
        if (!opts.length && !st.other) {
          problems.add(`${def.id}, "${q}": nothing to pick`);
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
      } catch (e) {
        made = { ok: false, why: 'it threw: ' + (e?.message || e) };
      }
      if (!made.ok) {
        const key = `${def.id}: some answers do not build (${String(made.why).slice(0, 160)})`;
        const seen = broken.get(key) || { n: 0, eg: JSON.stringify(c.a).slice(0, 300) };
        seen.n += 1;
        broken.set(key, seen);
      }
    }
  }
} finally {
  await server.close();
}

for (const [key, seen] of broken) problems.add(`${key}, ${seen.n} of ${WALKS} paths, for example ${seen.eg}`);
if (problems.size) {
  console.log(`${problems.size} catalog problem(s)`);
  for (const p of [...problems].slice(0, 40)) console.log(' - ' + p);
  process.exit(1);
}
console.log(`catalog: 0 problems (${paths.toLocaleString('en-GB')} answer paths, ${questions.toLocaleString('en-GB')} questions)`);
