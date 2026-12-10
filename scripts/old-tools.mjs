// Tools saved by older versions of the app, and the promise that this version still opens them.
//
// Why it matters: when the app starts, a saved tool that fails the recipe check is taken off the home
// screen (cleanTools in src/lib/tools.ts). So if a change to the recipe format ever refuses what an
// older version saved, people would open the app and find a tool gone. This is the guard against that.
//
// tests/old-tools/ holds a small sample of the tools every published version could save, one file
// per version (a few hundred tools, picked so that between them they show every key, every fixed
// word, short and long text, zero and big numbers). `npm run check` puts every one of them through
// this version: it must still pass the check, still find its questions, still rebuild from its saved
// answers without losing anything it records, and (if the AI built it) still be sendable for a change.
//
// `npm run old:keep` saves a sample of what this version makes. `npm run deploy` refuses to publish
// until that has been done and committed, so there is a sample of everything that was ever live.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

const FILES = ['src/recipe/types.ts', 'src/recipe/catalog.ts', 'src/recipe/plan.ts'];
const dirOf = (root) => root + 'tests/old-tools/';

/** A short fingerprint of the files that decide what a saved tool looks like. */
export function srcHash(root) {
  const h = createHash('sha256');
  for (const f of FILES) if (existsSync(root + f)) h.update(readFileSync(root + f));
  return h.digest('hex').slice(0, 12);
}

export const versionOf = (root) => /VERSION = '([^']+)'/.exec(readFileSync(root + 'src/config.ts', 'utf8'))?.[1] || '0';

/** Every saved sample: its first line says which version made it, the rest are tools. */
export function readSamples(root) {
  const dir = dirOf(root);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.jsonl.gz'))
    .sort()
    .map((file) => {
      const [head, ...tools] = gunzipSync(readFileSync(dir + file)).toString('utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
      return { file, head, tools };
    });
}

/**
 * What would go wrong for a person who saved this tool on an older version and opens the app now.
 * Null when nothing would. `lib` is this version's own code.
 */
export function oldProblem(tool, lib) {
  const r = lib.checkTool(tool);
  if (!r.ok) return `would be taken off the home screen (${tool.def}: ${r.why})`;
  let def;
  try {
    def = tool.def === lib.AI_DEF ? (r.tool.plan ? lib.planDef(r.tool.plan) : undefined) : lib.defById(tool.def);
  } catch (e) {
    return `its questions cannot be read (${tool.def}: ${e?.message || e})`;
  }
  if (!def) return `has no questions any more, so it could not be changed (${tool.def})`;
  let again;
  try {
    again = lib.makeTool(def, { a: r.tool.a, o: r.tool.o }, { id: tool.id, made: tool.made });
  } catch (e) {
    again = { ok: false, why: 'it threw: ' + (e?.message || e) };
  }
  if (!again.ok) return `cannot be rebuilt from its saved answers (${tool.def}: ${again.why})`;
  if (again.tool.cfg.kind !== r.tool.cfg.kind) return `rebuilds as another kind of tool (${tool.def}: ${r.tool.cfg.kind} to ${again.tool.cfg.kind})`;
  if (r.tool.cfg.kind === 'log' && again.tool.cfg.kind === 'log') {
    // Entries are kept under each question's id. Rebuilt, it may ask more, but never lose or change one.
    const now = new Map(again.tool.cfg.fields.map((f) => [f.id, f.t]));
    const lost = r.tool.cfg.fields.find((f) => now.get(f.id) !== f.t);
    if (lost) return `rebuilt from its saved answers, it loses or changes a question that has entries (${tool.def}: "${lost.id}")`;
  }
  if (r.tool.plan && lib.rawOf) {
    let back = null;
    try {
      back = lib.cleanPlan(lib.rawOf(r.tool.plan), tool.name, !r.tool.plan.questions.length);
    } catch (e) {
      return `cannot be written out for "Ask for a change" (${e?.message || e})`;
    }
    if (!back || back.fields.length !== r.tool.plan.fields.length) return 'written out for "Ask for a change", it does not come back whole';
  }
  return null;
}

/* ---- picking a small sample that still shows everything ---- */
const WORDY = /\.(label|name|eg|q|line|say|noun|nouns|add|unit|low|high)$/;
function things(x, path, into) {
  if (Array.isArray(x)) {
    into.add(`${path}[${Math.min(x.length, 12)}]`);
    for (const v of x) things(v, path + '[]', into);
  } else if (x && typeof x === 'object') {
    for (const k of Object.keys(x)) {
      const p = /^(a|o)$/.test(path.split('.').pop()) ? path + '.*' : `${path}.${k}`; // answers are filed under question ids: any id will do
      into.add(p);
      things(x[k], p, into);
    }
  } else if (typeof x === 'string') into.add(/^[a-z0-9_-]{1,12}$/.test(x) && !WORDY.test(path) ? `${path}=${x}` : `${path}~${Math.ceil(x.length / 6)}`);
  else if (typeof x === 'number') into.add(`${path}#${x === 0 ? '0' : x < 0 ? 'neg' : !Number.isInteger(x) ? 'dec' : x > 999 ? 'big' : 'int'}`);
  else into.add(`${path}=${x}`);
  return into;
}

/** One of every kind of tool first, then whichever tool shows the most not yet seen, until nothing new is left. */
export function pick(tools, most = 500) {
  const sets = tools.map((t) => things({ def: t.def, look: t.look, a: t.a, o: t.o, cfg: t.cfg, plan: t.plan }, '', new Set()));
  const all = new Set();
  for (const s of sets) for (const f of s) all.add(f);
  const seen = new Set();
  const picked = [];
  const left = new Set(tools.map((_, i) => i));
  const take = (i) => {
    picked.push(i);
    left.delete(i);
    for (const f of sets[i]) seen.add(f);
  };
  const firstOf = new Map();
  tools.forEach((t, i) => firstOf.has(t.def) || firstOf.set(t.def, i));
  for (const i of firstOf.values()) take(i);
  while (picked.length < most && seen.size < all.size) {
    let best = -1;
    let gain = 0;
    for (const i of left) {
      let g = 0;
      for (const f of sets[i]) if (!seen.has(f)) g += 1;
      if (g > gain) [gain, best] = [g, i];
    }
    if (best < 0) break;
    take(best);
  }
  return { tools: picked.map((i) => tools[i]), shows: seen.size, ofAll: all.size };
}

/** Saves a sample. `head` says which version made the tools. Returns the file's name and what it holds. */
export function writeSample(root, head, tools, most = 500) {
  const got = pick(tools, most);
  const dir = dirOf(root);
  mkdirSync(dir, { recursive: true });
  const file = `${head.version}-${head.src}.jsonl.gz`;
  const full = { ...head, tools: got.tools.length, of: tools.length, shows: got.shows, ofAll: got.ofAll };
  writeFileSync(dir + file, gzipSync([JSON.stringify(full), ...got.tools.map((t) => JSON.stringify(t))].join('\n') + '\n', { level: 9 }));
  return { file, ...full };
}
