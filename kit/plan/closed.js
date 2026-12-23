// What a description may be (22 December 2026, row 7.7 of tests/launch.md). It is settings for parts that are already in the app, and
// nothing else. It may name things, put them in order, label them, set numbers within limits, and choose from the printed list of
// calculations below (CALCS). It may not
//   repeat   say that something is done again and again, or for each of something
//   feed     give one calculation the answer of another
//   if       say "if this, do that"
//   write    change what somebody has saved
//   run      carry words that are read as an instruction: a formula, a script, an address
// Each of those is refused, by its name, here on the phone (src/lib/planapp.ts) and on our server (supabase/functions/make/plan.ts),
// with this one file. Whatever a part does, it does by itself: a timer's Start button is there while nothing runs because the timer is
// made that way, and no description says so.
//
// closed(d) reads a description and gives back `d`: the same app in the words the engine draws from (core.js). Those words can say more
// than a description may, so they are only ever written here, out of names, numbers and quoted answers that have been checked one by one:
// nothing of the description is copied into one of them as it stands.
//
// Plain parts only, no network and no page: the server reads it too.

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const NAME = /^[a-zA-Z][a-zA-Z0-9_]{0,23}$/;
const MOST = 1e7; // no number in a description is larger
const PERIODS = ['day', 'week', 'month', 'year'];

/** The printed list of calculations: the settings each one must have, and those it may have. The same list is in FORMAT.md, and
 *  tests/closed.mjs holds the two against each other. */
export const CALCS = {
  count: [['of'], ['over', 'only', 'mine']],
  sum: [['of', 'field'], ['times', 'start', 'over', 'only', 'mine']],
  average: [['of', 'field'], ['over', 'only', 'mine']],
  highest: [['of', 'field'], ['over', 'only', 'mine']],
  lowest: [['of', 'field'], ['over', 'only', 'mine']],
  best: [['of', 'field'], ['over', 'only', 'mine']],
  last: [['of'], ['field', 'over', 'only', 'mine']],
  first: [['of'], ['field', 'over', 'only', 'mine']],
  next: [['of'], ['field', 'only', 'mine']],
  change: [['of', 'field'], ['over', 'only', 'mine']],
  different: [['of', 'field'], ['over', 'only', 'mine']],
  percent: [['of', 'field', 'by'], ['over', 'only', 'mine']],
  ratio: [['of', 'field', 'by'], ['over', 'only', 'mine']],
  balance: [['of', 'field', 'less', 'lessfield'], ['start', 'over', 'mine']],
  left: [['of', 'goal'], ['field', 'over', 'only', 'mine']],
  above: [['of', 'goal'], ['field', 'over', 'only', 'mine']],
  share: [['of', 'goal'], ['field', 'over', 'only', 'mine']],
  pace: [['of', 'field', 'goal', 'by'], ['a', 'only', 'mine']],
  days: [['of', 'over'], ['only', 'mine']],
  streak: [['of'], ['field', 'least', 'most', 'only', 'mine']],
  longest: [['of'], ['field', 'least', 'most', 'only', 'mine']],
  time: [['of'], ['over', 'only', 'mine']],
  averagetime: [['of'], ['over', 'only', 'mine']],
  timeshare: [['of', 'goal'], ['over', 'only', 'mine']],
  lasttime: [['of'], ['only', 'mine']],
  running: [['of'], []],
  since: [['of'], ['only', 'mine']],
  until: [[], ['of', 'date', 'only', 'mine']],
  usualclock: [['of', 'field'], ['over', 'only', 'mine']],
};
/** What can be worked out inside one thing from its own fields, as the kind of a field: "Hours: between bed up". */
export const WORKED = { between: [2, 2], plus: [2, 8], minus: [2, 2], times: [2, 3], per: [2, 2], percent: [2, 2], weekday: [1, 1], total: [2, 2], left: [3, 3], share: [3, 3] };

/** Words that give a forbidden shape away when they stand where a setting's name stands. */
const FORBIDDEN = {
  if: 'if', ifs: 'if', when: 'if', unless: 'if', else: 'if', elseif: 'if', then: 'if', switch: 'if', case: 'if', where: 'if', test: 'if', condition: 'if', rule: 'if', rules: 'if', trigger: 'if', do: 'if',
  repeat: 'repeat', loop: 'repeat', for: 'repeat', foreach: 'repeat', forEach: 'repeat', each: 'repeat', every: 'repeat', while: 'repeat', map: 'repeat', interval: 'repeat',
  set: 'write', write: 'write', update: 'write', save: 'write', delete: 'write', remove: 'write', clear: 'write', replace: 'write', move: 'write', change: 'write', gather: 'write',
  run: 'run', script: 'run', code: 'run', js: 'run', eval: 'run', exec: 'run', call: 'run', function: 'run', fn: 'run', formula: 'run', expr: 'run', html: 'run', css: 'run', style: 'run', url: 'run', href: 'run', src: 'run', onclick: 'run', onload: 'run', steps: 'run', prompt: 'run',
  from: 'feed', input: 'feed', result: 'feed', using: 'feed', pipe: 'feed',
};
const WHY = {
  if: 'says "if this, do that"',
  repeat: 'repeats something',
  write: 'changes what they have saved',
  run: 'is an instruction, and a description holds only settings',
  feed: 'feeds one calculation into another',
};
export const SHAPES = Object.keys(WHY);
const CODE = /<\/?(?:script|iframe|object|embed|link|style|img|svg|form|base|meta)\b|\b(?:java|vb)script\s*:|=>|\bfunction\s*\w*\s*\(|\b(?:eval|import|require|fetch|setTimeout|setInterval)\s*\(|\$\{|\{\{/i;

/** A part of a description that makes no sense: it is left out, and that is said. */
class Out extends Error {}

export function closed(src) {
  const faults = [], notes = [];
  const fault = (shape, where, what = '') => { const say = `${where} ${WHY[shape] || shape}${what ? ': ' + what : ''}`.slice(0, 220); if (!faults.some((f) => f.say === say) && faults.length < 40) faults.push({ shape: WHY[shape] ? shape : 'limits', say }); };
  const note = (s) => { if (notes.length < 40) notes.push(s.slice(0, 200)); };
  const out = (why) => { throw new Out(why); };
  const D = isObj(src) ? src : {};
  const clip = (v) => { let t = ''; try { t = typeof v === 'string' ? v : JSON.stringify(v) || ''; } catch { t = ''; } return '"' + t.slice(0, 50) + '"'; };

  /** Only the settings a part has. One that says what a description may not say is refused; any other is left out, and that is said. */
  const only = (o, where, names) => { for (const k of Object.keys(o)) if (!names.includes(k)) { if (own(FORBIDDEN, k)) fault(FORBIDDEN[k], `${where}, "${k.slice(0, 20)}",`); else note(`${where} has no setting called "${k.slice(0, 24)}"`); } };
  const list = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);

  /* ---------- names, numbers and words */
  const sets = isObj(D.set) ? D.set : {}, keep = isObj(D.keep) ? D.keep : {}, lists = isObj(D.lists) ? D.lists : {}, nums = isObj(D.nums) ? D.nums : {};
  const good = (v) => typeof v === 'string' && NAME.test(v);
  /** A name, and never a sum: words that are more than a name are an instruction. */
  const name = (v, where) => { if (good(v)) return v; if (typeof v === 'string' && v.trim()) fault('run', where, clip(v)); else out(where + ' names nothing'); return out(where + ' is not a name'); };
  const number = (v, where) => { if (typeof v !== 'number' || !isFinite(v)) return out(where + ' is not a number'); if (Math.abs(v) > MOST) { fault('is over the most a number may be', where, String(v)); out(where); } return v; };
  const n2 = (n) => (n < 0 ? `(${n})` : String(n));
  const quote = (s) => "'" + String(s).replace(/[\u0000-\u001f\ue000]/g, ' ').slice(0, 60).replace(/[\\']/g, (c) => '\\' + c) + "'";
  const text = (v, where) => { const s = (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').replace(/\ue000/g, ''); if (CODE.test(s)) fault('run', where, clip(s)); return s; };
  /** Words for the screen without anything shown in them. */
  const still = (v, where) => { if (v === undefined || v === null) return undefined; const s = text(v, where); return s.replace(/[{}]/g, ''); };
  /** Words with names in braces: {left}, {on|day}, {meal.cost|£}. A name is all that may stand there. */
  const words = (v, where) => {
    if (v === undefined || v === null) return undefined;
    if (Array.isArray(v)) { const parts = v.slice(0, 5).map((x) => words(x, where)).filter(Boolean); return parts.length ? parts.join('\ue000') : undefined; } // each is left out by itself while there is nothing to show in it (core.js, pieces)
    const s = text(v, where);
    let bare = s.replace(/\{([^{}]*)\}/g, (all, inside) => {
      const [path, ...fmt] = inside.split('|'), p = path.trim();
      if (!/^[a-zA-Z][a-zA-Z0-9_]{0,23}(?:\.[a-zA-Z][a-zA-Z0-9_]{0,23})?$/.test(p) || fmt.length > 1 || /['"(){}\[\]?]/.test(fmt[0] || '')) { fault('run', where, clip(all)); return ''; }
      return ''; });
    if (/[{}]/.test(bare)) { note(`${where}: a brace is not closed in ${clip(s)}`); bare = ''; return s.replace(/\{[^{}]*$|[{}]/g, ''); }
    return s;
  };

  /* ---------- what is kept */
  const kinds = {}; // of each thing kept: the kind of each of its fields
  const KIND = /^(?:([^:|=]{1,48}):\s*)?(text|note|picks|pick|num|money|mins|rate|yes|at|date|time|of|many|lines|photo|start|stop|between|plus|minus|times|percent|per|weekday|total|left|share)(\?)?(?=\s|$)([\s\S]*)$/;
  const plainKind = (s) => { const m = KIND.exec(String(s).trim()); return m ? { label: m[1], k: m[2], opt: m[3] || '', rest: m[4] || '' } : null; };
  for (const c of Object.keys(keep)) { kinds[c] = {}; const has = isObj(keep[c]) ? (isObj(keep[c].has) ? keep[c].has : {}) : {}; for (const f of Object.keys(has)) { const q = plainKind(has[f]); if (q) { kinds[c][f] = { k: q.k, opt: !!q.opt, to: q.k === 'of' || q.k === 'many' ? (/^\s*([A-Za-z_]\w*)/.exec(q.rest) || [])[1] : '' }; } } }
  const worked = (q) => !!q && own(WORKED, q.k);
  const cols = (c) => { const l = isObj(lists[c]) ? lists[c] : {}; const x = list(l.cols).flatMap((v) => (typeof v === 'string' ? v.split(/[\s,|]+/) : [])).filter(Boolean); return x.length ? x : ['name']; };
  /** One of the kept things (or, where it may be, of the lists that come with the app). */
  const thing = (v, where, orList) => { const c = name(v, where); if (own(keep, c) || (orList && own(lists, c))) return c; return out(`${where}: nothing is kept under "${c}"`); };
  const fieldAt = (c, f) => (own(keep, c) ? (own(kinds[c] || {}, f) ? kinds[c][f] : null) : own(lists, c) ? (f === 'group' || f === 'star' || cols(c).includes(f) ? { k: 'any' } : null) : null);
  /** A field of a thing, or one of what it points at (meal.cost). `raw`: only what somebody typed in, never a worked-out one. */
  const field = (v, c, where, raw = true) => {
    const p = typeof v === 'string' ? v.split('.') : [];
    if (typeof v !== 'string' || p.length > 2 || !p.every(good)) return void (name(v, where), 0) || out(where);
    let at = c, q = null;
    for (const f of p) { if (q) { if (q.k !== 'of' || !q.to) out(`${where}: "${v}" asks a part of something that has none`); at = q.to; } q = fieldAt(at, f); if (!q) { if (own(nums, f)) { fault('feed', where, clip(v)); } out(`${where}: a ${at} has no "${f}"`); } }
    if (raw && worked(q)) { fault('feed', where, clip(v) + ' is worked out already'); out(where); }
    return v;
  };
  const oneKind = (c, ks) => Object.keys(kinds[c] || {}).find((f) => ks.includes(kinds[c][f].k));
  const dayOf = (c) => { const d = isObj(keep[c]) && keep[c].day; return good(d) && own(kinds[c] || {}, d) ? d : oneKind(c, ['start']) || oneKind(c, ['at']) || Object.keys(kinds[c] || {}).find((f) => kinds[c][f].k === 'date' && !kinds[c][f].opt) || oneKind(c, ['date']); };
  const kindAt = (c, f) => (kinds[c] && kinds[c][f] ? kinds[c][f].k : '');
  const spanOf = (c, where) => { const a = oneKind(c, ['start']), z = oneKind(c, ['stop']); if (!a || !z) out(`${where}: ${c} has no start and stop`); return [a, z]; };

  /* ---------- which of them: a stretch of time and the answers they have, never a test */
  const answer = (f, v, where) => {
    if (v === true) return f;
    if (v === false) return `not ${f}`;
    if (typeof v === 'number') return `${f} = ${n2(number(v, where))}`;
    if (typeof v === 'string') { text(v, where); if (/^\s*=/.test(v)) fault('run', where, clip(v)); return `${f} = ${quote(v)}`; }
    if (Array.isArray(v)) { const l = v.slice(0, 6).filter((x) => typeof x === 'string' || typeof x === 'number'); return l.length ? '(' + l.map((x) => answer(f, x, where)).join(' or ') + ')' : out(where + ' names no answer'); }
    if (isObj(v) && v.as !== undefined) { only(v, where, ['as']); const s = name(v.as, where), k = own(sets, s) ? (plainKind(sets[s]) || {}).k : out(`${where}: there is no setting called "${s}"`); return k === 'picks' ? `has(${s}, ${f})` : `${f} = ${s}`; } // the answer they gave to one of their settings
    if (isObj(v)) { only(v, where, ['least', 'most', 'as']); const l = []; if (v.least !== undefined) l.push(`${f} >= ${n2(number(v.least, where))}`); if (v.most !== undefined) l.push(`${f} <= ${n2(number(v.most, where))}`); return l.length ? l.join(' and ') : out(where + ' says nothing'); }
    return out(where + ' is not an answer');
  };
  const tests = (c, v, where) => { if (v === undefined || v === null) return []; if (!isObj(v)) { if (typeof v === 'string') fault('if', where, clip(v)); return out(where + ' is not a list of answers'); } return Object.keys(v).slice(0, 4).map((f) => answer(field(f, c, where), v[f], where + '.' + f.slice(0, 24))); };
  const during = (c, over, where) => {
    if (over === undefined || over === null || over === 'ever') return [];
    if (typeof over === 'number') return [`past ${Math.max(1, Math.min(400, Math.round(number(over, where))))}`];
    const m = /^(\d{1,3})\s*days?$/.exec(String(over)); if (m) return [`past ${Math.max(1, Math.min(400, +m[1]))}`];
    if (PERIODS.includes(over) || over === 'sofar') { if (!dayOf(c)) out(`${where}: ${c} has no day`); return [over]; }
    if (over === 'ahead' || over === 'behind') { const d = dayOf(c); if (kindAt(c, d) !== 'date') out(`${where}: ${c} has no date`); return [`${d} ${over === 'ahead' ? '>=' : '<'} today`]; }
    if (typeof over === 'string' && !good(over)) fault('run', where, clip(over));
    return out(`${where}: "${String(over).slice(0, 20)}" is not a stretch of time`);
  };
  const some = (c, o, where, more = []) => { const l = [...during(c, o.over, where + '.over'), ...more, ...tests(c, o.only, where + '.only')]; return (o.mine === true ? `mine(${c})` : c) + (l.length ? `[${l.join(' and ')}]` : ''); };

  /* ---------- the calculations */
  /** A number to hold something against: one written here, one of their settings, or, for a thing's own things, one of its fields. */
  const goal = (v, where) => { if (typeof v === 'number') return n2(number(v, where)); const g = name(v, where); if (own(nums, g)) { fault('feed', where, clip(v)); out(where); } return g; };
  const calcOf = (id) => {
    const o = nums[id], w = `the sum "${id.slice(0, 24)}"`;
    if (typeof o === 'string') { fault('run', w, clip(o)); return out(w); }
    if (!isObj(o) || typeof o.calc !== 'string') { if (isObj(o)) only(o, w, ['calc', ...Object.values(CALCS).flat(2)]); return out(`${w} does not say which calculation it is`); }
    if (!own(CALCS, o.calc)) { if (!good(o.calc)) fault('run', w, clip(o.calc)); return out(`${w}: "${o.calc.slice(0, 24)}" is not on the list of calculations`); }
    const [must, may] = CALCS[o.calc]; only(o, w, ['calc', ...must, ...may]);
    for (const k of must) if (o[k] === undefined) out(`${w}: ${o.calc} needs "${k}"`);
    for (const k of ['of', 'field', 'by', 'goal', 'times', 'less', 'date', 'least', 'most', 'start', 'lessfield', 'over', 'a']) if (isObj(o[k]) || Array.isArray(o[k]) || (typeof o[k] === 'string' && own(nums, o[k]) && !own(keep, o[k]) && !(own(kinds, o.of) && own(kinds[o.of], o[k])))) { fault('feed', `${w}, "${k}",`, clip(o[k])); out(w); }
    const c = o.of === undefined ? '' : thing(o.of, w), L = (more, more1) => some(c, { ...o, ...(more1 || {}) }, w, more), F = (k = 'field') => field(o[k], c, `${w}, "${k}"`);
    const T = (q = {}) => (o.field === undefined ? `count(${L([], q)})` : `sum(${L([], q)}, ${F()})`);
    const G = () => goal(o.goal, `${w}, "goal"`);
    const atDay = () => { const d = dayOf(c); return d || out(`${w}: ${c} has no day`); };
    switch (o.calc) {
      case 'count': return `count(${L()})`;
      case 'sum': return `${o.start === undefined ? '' : '(' + goal(o.start, `${w}, "start"`) + ' ?? 0) + '}sum(${L()}, ${F()}${o.times === undefined ? '' : ' * ' + F('times')})`;
      case 'average': return `avg(${L()}, ${F()})`;
      case 'highest': return `max(${L()}, ${F()})`;
      case 'lowest': return `min(${L()}, ${F()})`;
      case 'best': return `best(${L()}, ${F()})`;
      case 'last': case 'first': return `${o.calc}(${L()})` + (o.field === undefined ? '' : '.' + F());
      case 'next': return `first(${L([], { over: 'ahead' })})` + (o.field === undefined ? '' : '.' + F());
      case 'change': return `last(${L([F()])}).${F()} - first(${L([F()])}).${F()}`;
      case 'different': return `distinct(${L()}, ${F()})`;
      case 'percent': return `pct(sum(${L()}, ${F()}), sum(${L()}, ${F('by')}))`;
      case 'ratio': return `sum(${L()}, ${F()}) / sum(${L()}, ${F('by')})`;
      case 'balance': { const z = thing(o.less, `${w}, "less"`); return `${o.start === undefined ? '' : '(' + goal(o.start, `${w}, "start"`) + ' ?? 0) + '}sum(${L()}, ${F()}) - sum(${some(z, { over: o.over, mine: o.mine }, w)}, ${field(o.lessfield, z, `${w}, "lessfield"`)})`; }
      case 'left': return `clamp(${G()} - ${T()}, 0, ${MOST})`;
      case 'above': return `clamp(${T()} - ${G()}, 0, ${MOST})`;
      case 'share': return `${T()} / ${o.goal === 'all' ? (o.field === undefined ? `count(${L([], { only: undefined })})` : `sum(${L([], { only: undefined })}, ${F()})`) : G()}`;
      case 'pace': { const d = goal(o.by, `${w}, "by"`), per = { day: 1, week: 7, month: 30 }[o.a || 'week'] || out(`${w}: "a" is day, week or month`); return `ceil(clamp(${G()} - ${T()}, 0, ${MOST}) / max(1, ceil(until(${d}) / ${per})))`; }
      case 'days': { const p = PERIODS.slice(1).includes(o.over) ? o.over : typeof o.over === 'number' ? String(Math.max(1, Math.min(400, Math.round(number(o.over, w))))) : out(`${w}: "over" is week, month, year or a number of days`); atDay(); return `count(days(${p})[count(${L([], { over: 'day' })}) > 0])`; }
      case 'streak': case 'longest': { atDay(); return `${o.calc === 'streak' ? 'run' : 'longest'}(${T({ over: 'day' })} ${o.most !== undefined ? '<= ' + goal(o.most, `${w}, "most"`) : '>= ' + (o.least === undefined ? 1 : goal(o.least, `${w}, "least"`))}, 1)`; }
      case 'time': case 'averagetime': { const [a, z] = spanOf(c, w); return `${o.calc === 'time' ? 'sum' : 'avg'}(${L([z])}, ${z} - ${a})`; }
      case 'timeshare': { const [a, z] = spanOf(c, w); return `sum(${L([z])}, ${z} - ${a}) / ${G()}`; }
      case 'lasttime': { const [a, z] = spanOf(c, w); return `last(${L([z])}).${z} - last(${L([z])}).${a}`; }
      case 'running': { const [a] = spanOf(c, w); return `now - open(${c}).${a}`; }
      case 'since': { const d = atDay(); return kindAt(c, d) === 'date' ? `ago(last(${L()}).${d})` : `now - last(${L()}).${d}`; }
      case 'until': { if (o.date !== undefined) return `until(${goal(o.date, `${w}, "date"`)})`; if (!c) out(`${w}: until needs "of" or "date"`); return `until(first(${L([], { over: 'ahead' })}).${atDay()})`; }
      case 'usualclock': return `usual(${L([F()])}, ${F()})`;
    }
    return out(w);
  };
  const sums = {};
  const each = (where, fn) => { try { return fn(); } catch (e) { if (!(e instanceof Out)) throw e; note(e.message || where); return undefined; } };
  for (const id of Object.keys(nums).slice(0, 80)) { const s = each(id, () => calcOf(id)); if (s !== undefined) sums[id] = s; }
  /** The answer of a calculation, by its name, to be shown. */
  let here = ''; // the kind of thing whose own page is being read: a field of it may be shown there as a sum is
  const sum = (v, where) => { const id = name(v, where); if (here && !own(nums, id) && fieldAt(here, id)) return id; return own(sums, id) ? id : own(nums, id) ? out(`${where}: the sum "${id}" could not be used`) : out(`${where}: no sum is called "${id}"`); };
  const per = (v, where, unit) => { const id = sum(v, where); if (nums[id].over !== unit) out(`${where}: "${id}" has to be over one ${unit} ("over":"${unit}")`); return id; };

  /* ---------- fields */
  const fieldLine = (id, v, where, setting) => {
    if (typeof v !== 'string') return out(`${where} says nothing`);
    const s = text(v, where).trim();
    if (/^(?:[^:|=]{1,48}:\s*)?=/.test(s)) { fault('run', where, clip(s)); return out(where); }
    const q = plainKind(s); if (!q) return s; // no kind: the reader says so
    const label = q.label ? q.label.trim() + ': ' : '';
    const bare = q.rest.replace(/'[^']*'/g, '');
    if (/\sif\s/.test(bare)) { fault('if', where, clip(s)); return out(where); }
    if (/\sis\s*=/.test(bare)) { fault('feed', where, clip(s)); return out(where); }
    if (!own(WORKED, q.k)) {
      const rest = /'[^']*\s(?:if|is|from)\s[^']*'/.test(q.rest) ? q.rest.replace(/'[^']*'/g, '') : q.rest; // a hint that would be read as more than a hint
      return `${label}${q.k}${q.opt}${rest}`;
    }
    if (setting) { fault('feed', where, clip(s)); return out(where); }
    const [args, fmt] = q.rest.split('|'), l = args.trim().split(/[\s,]+/).filter(Boolean), [lo, hi] = WORKED[q.k];
    if (l.length < lo || l.length > hi) out(`${where}: ${q.k} takes ${lo === hi ? lo : lo + ' to ' + hi} of its fields`);
    const at = where.split('.')[0], many = q.k === 'total' ? l[0] : q.k === 'left' || q.k === 'share' ? l[1] : '';
    if (many) { if (kindAt(at, many) !== 'many') out(`${where}: "${many}" is not several of something`); field(l[l.length - 1], kinds[at][many].to, where); if (q.k !== 'total') field(l[0], at, where); } else l.forEach((f) => field(f, at, where)); // several units in a list, each with its points and how many there are
    const all = many ? `sum(${many}, ${l[l.length - 1]} * n)` : '';
    const z = (f) => (kindAt(at, f) && kinds[at][f].opt ? `(${f} ?? 0)` : f), f2 = (fmt || '').trim(), tail = f2 ? ` | ${/['"(){}]/.test(f2) ? '' : f2}` : '';
    const sumOf = { between: () => `${l[1]} - ${l[0]}`, plus: () => l.map(z).join(' + '), minus: () => `${l[0]} - ${z(l[1])}`, times: () => l.join(' * '), per: () => `${l[0]} / ${l[1]}`, percent: () => `pct(${l[0]}, ${l[1]})`, weekday: () => `weekday(${l[0]})`, total: () => all, left: () => `${l[0]} - ${all}`, share: () => `${all} / ${l[0]}` }[q.k]();
    return `${label}= ${sumOf}${tail}`;
  };

  /* ---------- buttons: each is one built-in thing to do */
  const ACT = { log: ['with'], add: ['with'], start: ['with'], stop: ['after'], edit: [], go: [], import: [], timer: ['log', 'minutes', 'with'], calm: ['lines', 'why', 'log', 'field', 'passed', 'gave'], show: [], collect: ['over', 'lines', 'to', 'made', 'done'] };
  const given = (c, v, where) => { // the answers a new one starts with: fixed ones, or the time it is
    if (v === undefined) return undefined; if (!isObj(v)) return out(where + ' is not a list of answers');
    const o = {};
    for (const f of Object.keys(v).slice(0, 12)) { const q = field(f, c, where), x = v[f], k = kindAt(c, q);
      if (typeof x === 'string' && /^\s*=/.test(x)) { fault('run', `${where}.${f}`, clip(x)); continue; }
      if (typeof x === 'string' && own(nums, x)) { fault('feed', `${where}.${f}`, clip(x)); continue; }
      if (x === 'today' && k === 'date') o[f] = '=today'; else if (x === 'now' && /^(at|start|stop|time)$/.test(k)) o[f] = k === 'time' ? '=clock(now)' : '=now';
      else if (typeof x === 'string') o[f] = text(x, where); else if (typeof x === 'number') o[f] = number(x, where); else if (typeof x === 'boolean') o[f] = x; else note(`${where}: "${f}" is not an answer`); }
    return o;
  };
  const act = (a, where) => {
    if (!isObj(a)) return out(where + ' is not a button');
    const k = Object.keys(a).find((x) => own(ACT, x) && !(x === 'log' && (own(a, 'timer') || own(a, 'calm'))));
    if (!k) { only(a, where, ['label', 'hint', 'icon', 'toast', 'quiet', 'none', 'with']); return out(where + ' does nothing known'); }
    if (k === 'edit' && own(a, 'with')) { fault('write', `${where}, "with" beside "edit",`); return out(where); }
    only(a, where, [k, ...ACT[k], 'label', 'hint', 'icon', 'toast', 'quiet', 'none']);
    const o = { label: words(a.label, where), hint: words(a.hint, where), icon: a.icon, toast: words(a.toast, where), none: still(a.none, where) };
    if (a.quiet !== undefined) o.hot = a.quiet !== true;
    if (k === 'log' || k === 'add' || k === 'start') { const c = thing(a[k], where); o[k] = c; o.with = given(c, a.with, where + '.with'); const link = Object.keys(kinds[c]).find((f) => kinds[c][f].k === 'of' && kinds[c][f].to === here); if (here && link) o.with = { ...(o.with || {}), [link]: '=me' }; if (k === 'start') { spanOf(c, where); o.if = `not open(${c})`; } } // the timer's own two buttons: one is there while nothing runs, the other while something does
    else if (k === 'stop') { const c = thing(a.stop, where); spanOf(c, where); o.stop = c; o.if = `open(${c})`; o.after = still(a.after, where); }
    else if (k === 'edit') { const m = /^(?:me|last ([a-zA-Z]\w{0,23}))$/.exec(String(a.edit)); if (!m) { fault('run', where, clip(a.edit)); return out(where); } o.edit = m[1] ? `last(${thing(m[1], where)})` : 'me'; }
    else if (k === 'go') o.go = name(a.go, where);
    else if (k === 'import') o.import = thing(a.import, where);
    else if (k === 'show') o.show = true;
    else if (k === 'timer' || k === 'calm') {
      o[k] = goal(a[k], where); if (k === 'calm') o.lines = list(a.lines).slice(0, 8).map((x) => still(x, where)).filter(Boolean);
      if (a.why !== undefined && k === 'calm') o.why = thing(a.why, where);
      if (k === 'calm' && a.log !== undefined) { const c = thing(a.log, where), f = field(a.field, c, where), one = (v, usual) => { const s = still(v, where) || usual; return { log: c, with: { [f]: s }, label: s }; }; o.done = one(a.passed, 'It passed'); o.else = one(a.gave, 'Not this time'); }
      else if (a.log !== undefined) { const c = thing(a.log, where), w = given(c, a.with, where + '.with') || {}; if (a.minutes !== undefined) w[field(a.minutes, c, where)] = '=' + o[k]; const link = oneKind(c, ['of']); if (link && w[link] === undefined && here === kinds[c][link].to) w[link] = '=me'; o.then = { log: c, with: w }; }
    } else if (k === 'collect') { // a week of dinners into one shopping list: the lines of each, put under another thing once
      const c = thing(a.collect, where), to = thing(a.to, where), p = field(a.lines, c, where).split('.');
      o.gather = { from: some(c, { over: a.over }, where), of: p[1] ? p[0] : undefined, lines: p[1] || p[0], to, by: a.made === undefined ? undefined : field(a.made, to, where), done: a.done === undefined ? undefined : field(a.done, to, where), none: still(a.none, where) };
    }
    return o;
  };

  /* ---------- the parts of a screen */
  const TONE = ['good', 'warn', 'bad', 'quiet'];
  const tone = (v, where) => { if (v === undefined) return undefined; if (TONE.includes(v)) return quote(v); if (typeof v === 'string' && !good(v)) fault('if', `${where}.tone`, clip(v)); note(`${where}: a tone is good, warn, bad or quiet`); return undefined; };
  const rowOf = (v, where) => (v === undefined ? undefined : list(v).slice(0, 3).map((x) => words(x, where + ' row') || ''));
  const markOf = (v, c, where) => { if (v === undefined) return undefined; const [k, a, ...x] = String(v).trim().split(/\s+/); if (x.length || (a !== undefined && !/^[a-zA-Z]\w*(\.\w+)?$/.test(a))) { fault('run', where + ' mark', clip(v)); return undefined; } return k === 'ring' ? `ring ${sum(a, where + ' mark')}` : a ? `${k} ${a}` : k; };
  const ref = (v, where) => (v === undefined ? undefined : goal(v, where));
  const same = (b, o, ...ks) => { for (const k of ks) if (b[k] !== undefined) o[k] = b[k]; };
  const flags = (b, o, ...ks) => { for (const k of ks) if (b[k] === true) o[k] = true; };
  const common = (b, o, w) => { o.label = words(b.label, w); o.sub = words(b.sub, w); o.empty = still(b.empty, w); o.tone = tone(b.tone, w); };
  const LIST = ['over', 'only', 'mine'];
  const PARTS = {
    big: [['label', 'sub', 'empty', 'tone', 'share'], (b, w) => { const o = { big: words(b.big, w) }; common(b, o, w); if (b.share !== undefined) o.meter = sum(b.share, w); return [o]; }],
    // A clock that runs while something is timed, and says how long the last one was while nothing is.
    clock: [['label', 'done', 'empty'], (b, w) => {
      const c = thing(b.clock, w), [a, z] = spanOf(c, w), l = `last(${c}[${z}])`;
      return [{ big: `{now - open(${c}).${a}|timer}`, if: `open(${c})`, label: words(b.label, w), sub: `Since {open(${c}).${a}|clock}` }, { big: `{${l}.${z} - ${l}.${a}|hm}`, if: `not open(${c})`, label: words(b.done, w), sub: `{${l}.${a}|clock} to {${l}.${z}|clock}`, empty: still(b.empty, w) }];
    }],
    ring: [['in', 'as', 'label', 'sub', 'empty', 'tone', 'limit'], (b, w) => { const o = { ring: sum(b.ring, w), in: words(b.in, w), as: b.as, over: b.limit === true || undefined }; common(b, o, w); return [o]; }],
    marks: [['of', 'as', 'label', 'sub', 'empty', 'tone'], (b, w) => { const o = { marks: sum(b.marks, w), of: ref(b.of, w), as: b.as }; common(b, o, w); return [o]; }],
    figures: [['as'], (b, w) => [{ figures: list(b.figures).slice(0, 5).map((f) => (Array.isArray(f) ? [words(f[0], w), words(f[1], w)] : out(w + ' has a figure with no words'))), as: b.as }]],
    meter: [['left', 'label', 'tone'], (b, w) => [{ meter: sum(b.meter, w), left: words(b.left, w), right: words(b.right, w), label: words(b.label, w), tone: tone(b.tone, w) }]],
    say: [['show'], (b, w) => { const l = list(b.say).slice(0, 8).map((x) => (isObj(x) ? (only(x, w, ['words', 'icon', 'tone', 'button']), { words: words(x.words, w), icon: x.icon, tone: TONE.includes(x.tone) ? x.tone : void tone(x.tone, w), do: x.button === undefined ? undefined : act(x.button, w) }) : { words: words(x, w) })); return [{ say: l, show: typeof b.show === 'number' ? b.show : Math.min(5, l.length) }]; }],
    tip: [[], (b, w) => [{ tip: own(lists, b.tip) ? b.tip : out(`${w}: there is no list called "${String(b.tip).slice(0, 24)}"`) }]],
    art: [[], (b, w) => [{ art: name(b.art, w) }]],
    buttons: [['as'], (b, w) => [{ buttons: list(b.buttons).slice(0, 4).map((x, i) => each(w, () => act(x, `${w} ${i + 1}`))).filter(Boolean), as: b.as }]],
    links: [[], (b, w) => [{ links: list(b.links).map((x) => name(x, w)) }]],
    taps: [['by', 'with'], (b, w) => { const c = thing(b.taps, w); return [{ taps: c, by: b.by === undefined ? undefined : field(b.by, c, w), with: given(c, b.with, w) }]; }],
    week: [['goal', 'as', 'limit', 'ahead', 'end'], (b, w) => { const o = { week: per(b.week, w, 'day'), goal: ref(b.goal, w) }; same(b, o, 'as', 'end'); flags(b, o, 'limit', 'ahead'); return [o]; }],
    month: [['goal', 'as', 'of', 'fmt', 'ahead'], (b, w) => { const o = { month: per(b.month, w, 'day'), goal: ref(b.goal, w), of: b.of === undefined ? nums[b.month].of : thing(b.of, w), fmt: still(b.fmt, w), as: b.as }; flags(b, o, 'ahead'); return [o]; }],
    chart: [['of', 'by', 'only', 'over', 'as', 'goal', 'limit', 'fmt', 'height', 'empty'], (b, w) => {
      const o = { as: b.as, goal: ref(b.goal, w), fmt: still(b.fmt, w), height: b.height, empty: still(b.empty, w), over: typeof b.over === 'number' ? b.over : still(b.over, w) }; flags(b, o, 'limit');
      if (b.of === undefined) { const u = /(day|week|month)/.exec(String(b.over ?? 'day'))?.[1] || 'day'; o.chart = per(b.chart, w, u); if (b.by !== undefined || b.only !== undefined) note(`${w}: "by" and "only" go with "of"`); return [o]; }
      const c = thing(b.of, w); o.of = c;
      if (Array.isArray(b.chart)) o.chart = b.chart.slice(0, 2).map((f) => field(f, c, w)); else o.chart = b.chart === 'count' ? '1' : field(b.chart, c, w);
      if (b.by !== undefined) o.by = field(b.by, c, w); const t = tests(c, b.only, w + '.only'); if (t.length) o.where = t.join(' and '); return [o]; }],
    hours: [[...LIST, 'empty'], (b, w) => [{ hours: some(thing(b.hours, w), b, w), empty: still(b.empty, w) }]],
    ribbon: [['always'], (b, w) => { const o = { ribbon: list(b.ribbon).slice(0, 3).map((x) => thing(x, w)) }; flags(b, o, 'always'); return [o]; }],
    list: [[...LIST, 'sort', 'group', 'order', 'total', 'count', 'chips', 'search', 'tick', 'row', 'mark', 'bar', 'star', 'starword', 'add', 'first', 'empty', 'art', 'as', 'quiet'], (b, w) => {
      const c = thing(b.list, w, true), o = { list: some(c, b, w) }; same(b, o, 'order', 'first', 'art', 'as'); flags(b, o, 'quiet');
      const either = (v) => (own(sums, v) ? v : field(v, c, w, false));
      if (b.sort !== undefined) { const m = /^(-?)([\w.]+)$/.exec(String(b.sort)); if (!m) { fault('run', w + '.sort', clip(b.sort)); out(w); } o.sort = m[1] + either(m[2]); }
      if (b.group !== undefined) o.group = b.group === 'day' || b.group === 'month' ? b.group : field(b.group, c, w, false);
      if (b.total !== undefined) o.gsum = `{sum(these, ${field(b.total, c, w)})}`; else if (b.count === true) o.gsum = '{count(these)}';
      if (b.chips !== undefined) o.chips = list(b.chips).slice(0, 8).map((x) => (Array.isArray(x) ? [still(x[0], w), tests(c, x[1], w + '.chips').join(' and ') || out(w + ': a chip names no answer')] : field(x, c, w, false)));
      if (b.search !== undefined) o.search = b.search === true ? true : still(b.search, w);
      if (b.tick !== undefined) { if (!/^[a-zA-Z]\w*( (day|week|month|year))?$/.test(String(b.tick))) { fault('run', w + '.tick', clip(b.tick)); out(w); } o.tick = b.tick; }
      o.row = rowOf(b.row, w); o.mark = markOf(b.mark, c, w); if (b.bar !== undefined) o.bar = either(b.bar); if (b.star !== undefined) o.star = field(b.star, c, w);
      o.starword = still(b.starword, w); if (b.add === false) o.add = false; else if (typeof b.add === 'string') o.add = still(b.add, w); else if (isObj(b.add)) o.add = given(c, b.add, w + '.add');
      o.empty = still(b.empty, w); return [o]; }],
    tops: [[...LIST, 'by', 'value', 'average', 'as', 'plain', 'first', 'fmt', 'empty'], (b, w) => {
      const c = thing(b.tops, w), o = { tops: some(c, b, w), by: field(b.by, c, w, false), fmt: still(b.fmt, w), empty: still(b.empty, w) }; same(b, o, 'as', 'first'); flags(b, o, 'plain');
      if (b.value !== undefined) o.value = field(b.value, c, w); else if (b.average !== undefined) o.value = `avg(these, ${field(b.average, c, w)})`; return [o]; }],
    table: [[...LIST, 'cols', 'double', 'tie', 'word', 'enter', 'empty', 'rounds'], (b, w) => { const c = thing(b.table, w), o = { table: some(c, b, w), cols: list(b.cols).slice(0, 8).map((f) => field(f, c, w)), word: still(b.word, w), enter: still(b.enter, w), empty: still(b.empty, w) }; if (b.double !== undefined) o.double = field(b.double, c, w); if (b.tie !== undefined) o.tie = field(b.tie, c, w); if (b.rounds === false) o.rounds = false; return [o]; }],
    days: [['by', 'row', 'empty'], (b, w) => { const c = thing(b.days, w); return [{ days: c, by: b.by === undefined ? undefined : field(b.by, c, w), row: rowOf(b.row, w), empty: still(b.empty, w) }]; }],
    // A week of jobs. What happens to one that was missed is a setting of the part, and the part does it.
    plan: [['done', 'missed', 'row', 'empty'], (b, w) => { const c = thing(b.plan, w), d = dayOf(c), f = b.done === undefined ? oneKind(c, ['yes']) : field(b.done, c, w); if (kindAt(c, d) !== 'date') out(`${w}: ${c} has no date`); if (kindAt(c, f) !== 'yes') out(`${w}: ${c} has nothing to tick ("done": a field that is yes or no)`); if (b.missed !== undefined && !['next', 'today', 'stay'].includes(b.missed)) { if (typeof b.missed === 'string' && !good(b.missed)) fault('if', `${w}.missed`, clip(b.missed)); note(`${w}: missed is next, today or stay`); } return [{ plan: c, done: f, missed: ['next', 'today', 'stay'].includes(b.missed) ? b.missed : 'next', row: rowOf(b.row, w), empty: still(b.empty, w) }]; }],
    // Today's few: the ones left alone for longest, which is how this part chooses.
    picks: [['only', 'take', 'mins', 'log', 'row', 'why', 'done', 'empty'], (b, w) => {
      const c = thing(b.picks, w), o = { picks: some(c, { only: b.only }, w), take: ref(b.take, w), mins: ref(b.mins, w), row: rowOf(b.row, w), why: words(b.why, w), done: still(b.done, w), empty: still(b.empty, w), score: '1' };
      if (b.log !== undefined) { const l = thing(b.log, w), d = dayOf(l), m = oneKind(l, ['mins']); o.log = l; if (!Object.values(kinds[l]).some((q) => q.k === 'of' && q.to === c)) out(`${w}: ${l} is not of one of ${c}`); o.score = `ago(last(mine(${l})).${d}) ?? 9999`; if (m && o.mins !== undefined) o.with = { [m]: '=' + o.mins }; }
      return [o]; }],
    session: [['parts', 'log', 'lifts', 'how', 'why', 'row', 'start', 'finish', 'empty'], (b, w) => {
      const c = own(lists, b.session) ? b.session : out(`${w}: a session is made from a list that comes with the app`), o = { session: c };
      const val = (v, w1) => (v === undefined ? undefined : typeof v === 'string' && cols(c).includes(v) ? v : goal(v, w1));
      o.parts = list(b.parts).slice(0, 10).filter(isObj).map((p) => { only(p, w, ['name', 'only', 'take', 'sets', 'reps', 'mins', 'rest']); const q = { name: still(p.name, w) }, t = tests(c, p.only, w + '.only'); if (t.length) q.where = t.join(' and '); for (const k of ['take', 'sets', 'reps', 'mins', 'rest']) if (p[k] !== undefined) q[k] = val(p[k], `${w}.${k}`); return q; });
      if (b.log !== undefined) o.log = thing(b.log, w); if (b.lifts !== undefined) o.lifts = thing(b.lifts, w); if (b.how !== undefined) o.how = name(b.how, w); if (b.why !== undefined) o.why = name(b.why, w);
      o.row = rowOf(b.row, w); o.start = still(b.start, w); o.finish = still(b.finish, w); o.empty = still(b.empty, w); return [o]; }],
    goals: [['at', 'unit', 'fmt', 'as'], (b, w) => [{ goals: sum(b.goals, w), at: list(b.at).slice(0, 14).map((x) => number(x, w)), unit: still(b.unit, w), fmt: still(b.fmt, w), as: b.as }]],
    photos: [['empty', 'art'], (b, w) => [{ photos: thing(b.photos, w), empty: still(b.empty, w), art: b.art }]],
  };
  const EVERY = ['title', 'right', 'more', 'moreword', 'wide'];
  const blocks = (v, where) => list(v).slice(0, 20).flatMap((b, i) => each(where, () => {
    if (!isObj(b)) { if (typeof b === 'string') fault('run', where, clip(b)); return out(`${where}, part ${i + 1}, is not a part`); }
    const k = Object.keys(b).find((x) => own(PARTS, x)), w = `${where}, ${k || 'part ' + (i + 1)}`;
    if (!k) { only(b, w, EVERY); return out(`${w} starts with nothing known (${Object.keys(b).slice(0, 3).join(', ').slice(0, 60)})`); }
    const [names, make] = PARTS[k]; only(b, w, [k, ...names, ...EVERY]);
    return make(b, w).map((o, j) => { if (!j) { o.title = words(b.title, w); if (o.right === undefined) o.right = words(b.right, w); if (b.more !== undefined) o.more = name(b.more, w); o.moreword = still(b.moreword, w); if (b.wide === true) o.wide = true; } for (const q of Object.keys(o)) if (o[q] === undefined) delete o[q]; return o; });
  }) || []);

  const pageOf = (c, v) => { here = c; try { return blocks(v, `${c} page`); } finally { here = ''; } };

  /* ---------- drawings: a number in one may follow a share, from here to there */
  const shape = (v, where) => {
    if (typeof v !== 'string') return out(where + ' is not words');
    let k = 0; const said = [], bare = v.replace(/'[^']*'/g, (q) => { said.push(q); return `\u0001${k++}\u0001`; });
    if (/(?:^|\s)if(?:\s|$)/.test(bare)) { fault('if', where, clip(v)); return out(where); }
    const s = bare.replace(/\{([^{}]*)\}/g, (all, inside) => { const m = /^\s*([a-zA-Z]\w{0,23})\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*$/.exec(inside); if (!m) { fault('run', where, clip(all)); return '0'; } const [a, z] = [+m[2], +m[3]].map((x) => number(x, where)); return `{${n2(a)} + ${n2(+(z - a).toFixed(3))} * clamp(${sum(m[1], where)} ?? 0, 0, 1)}`; });
    return s.replace(/\u0001(\d+)\u0001/g, (all, i) => { const q = words(said[+i], where); return q === undefined ? "''" : q; });
  };

  /* ---------- the whole of it */
  only(D, 'the description', ['name', 'short', 'idea', 'look', 'art', 'set', 'ask', 'keep', 'lists', 'nums', 'screens', 'cheer', 'foot']);
  const R = { name: still(D.name, 'the name'), short: still(D.short, '"short"'), idea: still(D.idea, '"idea"'), foot: still(D.foot, '"foot"'), look: isObj(D.look) ? D.look : undefined, nums: sums, set: {}, keep: {}, lists: {}, art: {} };
  for (const id of Object.keys(sets)) { const s = each(id, () => fieldLine(id, sets[id], `the setting ${id.slice(0, 24)}`, true)); if (s !== undefined) R.set[id] = s; }
  for (const c of Object.keys(lists)) {
    const l = isObj(lists[c]) ? lists[c] : { rows: lists[c] }, w = `the list ${c.slice(0, 24)}`; only(l, w, ['cols', 'rows', 'one', 'row', 'mark', 'under', 'page']);
    R.lists[c] = { cols: l.cols, rows: l.rows, one: still(l.one, w), row: rowOf(l.row, w), mark: each(w, () => markOf(l.mark, c, w)), under: words(l.under, w), page: l.page === undefined ? undefined : pageOf(c, l.page) };
    if (CODE.test(JSON.stringify(l.rows) || '')) fault('run', w);
  }
  for (const c of Object.keys(keep)) {
    const K = isObj(keep[c]) ? keep[c] : {}; only(K, c.slice(0, 24), ['one', 'many', 'icon', 'has', 'row', 'mark', 'name', 'day', 'ahead', 'from', 'import', 'under', 'page']);
    const has = {}; for (const f of Object.keys(isObj(K.has) ? K.has : {})) { const s = each(f, () => fieldLine(f, K.has[f], `${c}.${f}`)); if (s !== undefined) has[f] = s; }
    R.keep[c] = { one: still(K.one, c), many: still(K.many, c), icon: K.icon, has, name: K.name, day: K.day, ahead: K.ahead === true, from: K.from, import: still(K.import, c), row: rowOf(K.row, c), mark: each(c, () => markOf(K.mark, c, c)), under: words(K.under, c), page: K.page === undefined ? undefined : pageOf(c, K.page) };
  }
  if (isObj(D.art)) for (const id of Object.keys(D.art).slice(0, 8)) { const a = isObj(D.art[id]) ? D.art[id] : {}, w = `the drawing ${id.slice(0, 16)}`; only(a, w, ['view', 'at', 'draw']); R.art[id] = { view: a.view, at: a.at, draw: list(a.draw).slice(0, 90).map((s, i) => each(w, () => shape(s, `${w}, shape ${i + 1}`))).filter(Boolean) }; }
  R.screens = list(D.screens).filter(isObj).slice(0, 8).map((s, i) => {
    const w = `screen ${good(s.id) ? s.id : i + 1}`; only(s, w, ['id', 'title', 'tab', 'under', 'icon', 'art', 'frame', 'off', 'lead', 'blocks', 'dock', 'add']);
    return { id: s.id, title: words(s.title, w), tab: still(s.tab, w), under: words(s.under, w), icon: s.icon, art: s.art, frame: s.frame, off: s.off, lead: blocks(s.lead, w), blocks: blocks(s.blocks, w), dock: s.dock === undefined ? undefined : blocks(s.dock, w + ' dock'), add: s.add === undefined ? undefined : each(w, () => act(s.add, w + ' add')) };
  });
  if (isObj(D.ask)) { only(D.ask, '"ask"', ['title', 'say', 'button', 'rows']); R.ask = { title: still(D.ask.title, '"ask"'), say: still(D.ask.say, '"ask"'), button: still(D.ask.button, '"ask"'), rows: list(D.ask.rows).slice(0, 6).map((r) => (isObj(r) ? (only(r, '"ask"', ['add', 'label', 'button']), { add: r.add, label: still(r.label, '"ask"'), button: still(r.button, '"ask"') }) : r)) }; }
  if (D.cheer !== undefined) { const c = each('cheer', () => sum(D.cheer, '"cheer"')); if (c !== undefined) R.cheer = c; }
  const tidy = (o) => { for (const k of Object.keys(o)) { if (o[k] === undefined) delete o[k]; else if (isObj(o[k])) tidy(o[k]); } return o; };
  return { d: tidy(R), faults, notes };
}

/** Everything a description says that it may not, in one line for the AI that wrote it, or '' when there is nothing. */
export function refused(src) {
  const { faults } = closed(src);
  return faults.length ? (faults.length > 1 ? faults.slice(0, 5).map((f, i) => `${i + 1}) ${f.say}`).join('; ') : faults[0].say) : '';
}
