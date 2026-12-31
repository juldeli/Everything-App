// An app made from a description, on this phone (design b, 22 December 2026; rows 7.4 and 7.5 of tests/launch.md, DESIGN in config.ts).
//
// The AI writes data and no code (kit/plan/FORMAT.md). It is kept as that data under app-plan:<id>, and its page is made from it each
// time it opens (lib/planapp.ts), so a better engine reaches every app already made. What stands for an app is therefore one of two
// things, both plain text: a description, which begins with a brace, or the page an app was written as. keptAs() gives whichever it is,
// drawn() makes the page of it, and everything that shows an app or sends it somewhere goes through those two.
//
// Everything a person picks for their app (its name, its colours, its font, what they bring in) is put in here, with no AI, and so is
// everything that decides whether what the AI sent may be used: one try more with the reason, and never two.
import { CODE_WAY, DESIGN, PLAN_WAY, STORE } from '../config';
import { BRINGS, bringsLine } from './brings';
import { type Answer, type Brief, type Brought, type Look, type Made, type Seen, answersText, appLine, contrast, declinedOf, impText, mustText, seeApp, send, tidy } from './make';
import type { PlanMade } from './planapp';
import type { Sort } from './kinds';
import { ours } from './host';
import { heardNo } from './no';
import { read, useStore, write } from './store';
import type { Field } from './table';
import { getTools } from './tools';
import { dayKey } from './util';

type Json = Record<string, unknown>;
type Plan = Extract<PlanMade, { ok: true }>['plan'];
type Part = Plan['keep'][string]['fields'][number];
const isObj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v);

/* ------------------------------------------------------------------ the part that draws them */

// What reads a description and draws it is as heavy as a third of everything else on the web link (103 KB, packed), and most phones hold
// no app made this way. So it is fetched as Everything starts, before anything is drawn, only on a phone that has one or makes one
// (22 December 2026). Until it is there nothing is made of a description, and nothing is written over one.
let engine: typeof import('./planapp') | null = null;
let coming: Promise<void> | null = null;
export function needPlans(): Promise<void> {
  if (!PLAN_WAY || engine) return Promise.resolve();
  coming ||= import('./planapp').then(
    (m) => void (engine = m),
    () => void (coming = null), // no signal: asked for again the next time
  );
  return coming;
}
/** As Everything starts (main.tsx). */
export const bootPlans = (): Promise<void> => (DESIGN === 'plan' || getTools().some((t) => read<string>('app-plan:' + t.id, '')) ? needPlans() : Promise.resolve());
const planApp = (text: string): PlanMade => (engine ? engine.planApp(text) : { ok: false, why: '', notes: [] });
/** The fonts a description may ask for, by their ids. */
export const planFonts = (): readonly string[] => engine?.PLAN_FONTS || [];

/* ------------------------------------------------------------------ keeping and opening */

/** Whether what stands for an app is a description rather than a page. (Where the answer decides whether something of theirs is in the
 *  iPhone app at all, PLAN_WAY stands beside it: a function that always says no is still called.) */
export const isPlan = (kept: string): boolean => PLAN_WAY && kept.charCodeAt(0) === 123;

// The page of a description is made once for each text of it and kept: the library reads twenty of them on every scroll, and a change of
// the text is a new one. The forty used last, because each page is a quarter of a megabyte.
const pages = new Map<string, PlanMade>();
export function planMade(text: string): PlanMade {
  if (!engine) return planApp(text);
  const made = pages.get(text) || planApp(text);
  pages.delete(text);
  pages.set(text, made);
  if (pages.size > 40) pages.delete(pages.keys().next().value as string);
  return made;
}

/**
 * What an app is kept as, drawn: a description is made into its page, and a page is one already. '' when it cannot be drawn.
 *
 * In an app that makes no app as a page (CODE_WAY is off: the iPhone app built with VITE_DESIGN=plan) only a page that came in the build opens
 * (22 December 2026, row 7.4 of tests/launch.md): one of our 32, known by all of its text but the name, the colours and the parts somebody
 * picked for it (ours in host.ts). One letter more or less, wherever it was changed, on this phone or on its way to it, and it is
 * nothing. Everything that shows an app reads it through here, its frame included. Proof: node tests/onlyours.mjs.
 */
export function drawn(kept: string): string {
  if (!isPlan(kept)) return CODE_WAY || ours(kept) ? kept : '';
  const made = planMade(kept);
  return made.ok ? made.html : '';
}
/** What an app is kept as. It is also what goes when an app is sent anywhere (a report, the check before it opens, lib/keep.ts). */
export const keptAs = (id: string): string => (PLAN_WAY && read<string>('app-plan:' + id, '')) || read<string>('app:' + id, '');
/** An app's page, however it is kept: the one way to read it. */
export const pageFor = (id: string): string => drawn(keptAs(id));
export function useKept(id: string): string {
  const page = useStore<string>('app:' + id, '');
  const plan = PLAN_WAY ? useStore<string>('app-plan:' + id, '') : ''; // fixed when the app is built, so the hooks never change places
  return plan || page;
}
export const useAppPage = (id: string): string => drawn(useKept(id));

/** What the AI sent, or what is kept, as an object. Words before and after the braces are left behind, as planapp.ts does. */
function opened(text: string): Json | null {
  try {
    const o: unknown = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    return isObj(o) ? o : null;
  } catch {
    return null;
  }
}
function put(id: string, text: string): void {
  const made = planMade(text);
  if (engine) write('app-font:' + id, (made.ok && made.font?.id) || null); // our page lays the font over an app, so it has to know which
  write('app-plan:' + id, text);
}
/** The name a description has now: the AI's own, until dressPlan or namePlan gives it another. */
export const planName = (text: string): string => {
  const made = planMade(text);
  return made.ok ? made.plan.name : '';
};
/** Saves a new version of a described app and keeps the one before it, so a change can be undone. */
export function savePlan(id: string, text: string): void {
  const was = read<string>('app-plan:' + id, '');
  if (was && was !== text) write('app-plan-prev:' + id, was);
  put(id, text);
}
/** The description before the last change, or ''. */
export const prevPlan = (id: string): string => (PLAN_WAY ? read<string>('app-plan-prev:' + id, '') : '');
/** Puts it back, and keeps the one it replaces in its place. The app keeps the name it has now: a name is changed by renaming it. */
export function undoPlan(id: string): boolean {
  const prev = prevPlan(id);
  if (!prev) return false;
  write('app-plan-prev:' + id, read<string>('app-plan:' + id, ''));
  put(id, namePlan(prev, getTools().find((t) => t.id === id)?.name || ''));
  return true;
}
/** A colour, a font or a name for a described app there is already. Nothing to undo: it is changed again the same way. */
export function setPlan(id: string, want: Dress): void {
  const text = read<string>('app-plan:' + id, '');
  if (text) put(id, dressPlan(text, want));
}

/* ------------------------------------------------------------------ its name, its colours, its font */

const NAME = 28; // letters, as planapp.ts allows
const reEsc = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * A description under another name. Its title follows, and so does the name in the lines it says about itself when it is two words or
 * more. A name of one plain word ("Dinners") is also a word of the app's own, on a tab or a list, and there it stays.
 */
export function namePlan(text: string, to: string): string {
  const o = opened(text);
  const name = to.replace(/\s+/g, ' ').trim().slice(0, NAME).trim();
  const was = o && typeof o.name === 'string' ? o.name.replace(/\s+/g, ' ').trim() : '';
  if (!o || !name || was === name) return text;
  const about = (v: unknown): unknown => (typeof v === 'string' && /\s/.test(was) ? v.replace(new RegExp('(?<![\\p{L}\\p{N}])' + reEsc(was) + '(?![\\p{L}\\p{N}])', 'giu'), () => name) : v);
  for (const k of ['short', 'idea', 'foot']) if (o[k] !== undefined) o[k] = about(o[k]);
  if (isObj(o.ask)) o.ask = { ...o.ask, ...(o.ask.title === undefined ? {} : { title: about(o.ask.title) }), ...(o.ask.say === undefined ? {} : { say: about(o.ask.say) }) };
  const first = Array.isArray(o.screens) ? (o.screens as unknown[])[0] : null;
  if (was && isObj(first) && typeof first.title === 'string' && first.title.trim().toLowerCase() === was.toLowerCase()) first.title = name;
  return JSON.stringify({ ...o, name });
}

export type Dress = {
  /** The look they picked: its colours are the app's, whatever the AI wrote. */
  look?: Look | null;
  /** The colour they picked in place of the look's own. */
  accent?: string | null;
  /** The font they picked, by its id. */
  font?: string | null;
  name?: string | null;
};
const HEX = /^#[0-9a-f]{6}$/i;
const isDark = (page: string): boolean => contrast(page, '#ffffff') > contrast(page, '#000000');
// The four sorts of type a look comes in, as the fonts a description knows.
const TYPE: Record<Look['font'], string> = { round: 'nunito', serif: 'newsreader', mono: 'plexmono', grotesk: 'onest' };
/** Puts what they picked into a description, with no AI. */
export function dressPlan(text: string, want: Dress): string {
  const o = opened(text);
  if (!o) return text;
  const look: Json = isObj(o.look) ? { ...o.look } : {};
  const was = typeof look.seed === 'string' ? look.seed.trim().toLowerCase() : '';
  const l = want.look;
  if (l) {
    Object.assign(look, { seed: l.acc, page: l.bg, ink: l.ink, mood: isDark(l.bg) ? 'dark' : 'light', font: TYPE[l.font] });
    if (contrast(l.ink, l.card) >= 7) look.card = l.card;
    if (!look.second) look.second = l.acc2;
  }
  if (want.accent && HEX.test(want.accent)) look.seed = want.accent;
  if (want.font && planFonts().includes(want.font)) look.font = want.font;
  o.look = look;
  const seed = String(look.seed || '').toLowerCase();
  // The AI may have written its main colour out by its number, in a drawing or for one of the answers. Those follow it.
  let out = JSON.stringify(o);
  if (HEX.test(was) && HEX.test(seed) && was !== seed) {
    const follow = (v: unknown): unknown => (typeof v === 'string' ? v.replace(new RegExp(was + '(?![0-9a-f])', 'gi'), seed) : Array.isArray(v) ? v.map(follow) : isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, follow(x)])) : v);
    out = JSON.stringify({ ...o, look: { ...look, band: follow(look.band), colors: follow(look.colors) }, ...(o.art === undefined ? {} : { art: follow(o.art) }) });
  }
  return want.name ? namePlan(out, want.name) : out;
}

/* ------------------------------------------------------------------ what the AI is asked with */

/** What may bring people back to it: one table decides, and nothing else does (lib/brings.ts). Its row is that of the nearest of our own 32
 *  kinds, `near`, and when none is near enough to be sure of ('') that of its general sort. */
const rowOf = (near: string, sort: Sort): string => (BRINGS[near] ? near : sort);
/** May the phone offer a daily reminder for a described app? Its row says. */
export const planRemind = (near: string, sort: Sort): boolean => BRINGS[rowOf(near, sort)].remind;
const LOOKS = ['frame', 'nav', 'rows', 'heads', 'charts', 'corners', 'edge', 'pattern', 'align', 'weight', 'density'];
/** The look words of the last three described apps on this phone, so that the next is not the same again. Our own fixed words only. */
function lastLooks(): string[] {
  const all = getTools()
    .slice()
    .sort((a, b) => b.made - a.made)
    .map((t) => keptAs(t.id))
    .filter(isPlan)
    .slice(0, 3);
  return all.flatMap((text) => {
    const made = planMade(text);
    return made.ok ? [LOOKS.map((k) => `${k} ${String(made.plan.look[k])}`).join(', ')] : [];
  });
}
/**
 * What the AI is sent for a new app: the same texts as the step that writes a page, and the look they picked as colours and a font.
 */
export function planBody(b: Brief, look: Look | string | null, ans: Record<string, Answer>, near: string, sort: Sort): Json {
  const all: Brief = { ...b, qs: b.qs.map((q) => ({ ...q, when: 'design' })) }; // every answer goes into the description
  const own = look && typeof look !== 'string' ? look : null;
  return {
    app: appLine(b),
    answers: answersText(all, ans),
    must: mustText(b),
    // An app they named keeps the colours of its own screens, which the server knows: so only the look's name goes (lib/kinds.ts).
    look: !own ? { name: look ? `In their own words: ${String(look)}` : '' } : { name: own.name, ...(b.named ? {} : { seed: own.acc, page: own.bg, ink: own.ink, mood: isDark(own.bg) ? 'dark' : 'light', font: TYPE[own.font] }) },
    row: bringsLine(rowOf(near, sort)),
    last: lastLooks(),
    imp: impText(b) || undefined,
    named: b.named || undefined,
    // Its money and its shops. The phone never asks where it is (row 10.3 of tests/launch.md), so it is the one we are made in.
    country: 'GB',
    today: dayKey(),
  };
}

/* ------------------------------------------------------------------ what they typed in or pasted while it was made */

const TAKES: Record<Field['type'], string[]> = { text: ['text', 'note', 'pick'], number: ['num', 'money', 'mins', 'rate', 'text'], date: ['date', 'at', 'text'] };
const plainly = (t: string): string => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
/**
 * Which one thing an app keeps has room for their rows, and which of its fields each column is: by its name first (the AI is given the
 * names), then by its label, then by its kind when only one is left that could be it. Kind alone is not enough to begin with: a child's
 * name is not the note on a night's sleep. So the first column has to be found by name or by label, or be what the thing itself is
 * called. null when there is no such thing, or a column that is always there has no place in it.
 */
export function homeFor(plan: Plan, cols: Field[]): { to: string; as: Record<string, string> } | null {
  let best: { to: string; as: Record<string, string>; score: number } | null = null;
  for (const [to, K] of Object.entries(plan.keep)) {
    const as: Record<string, string> = {};
    const taken = new Set<string>();
    let score = K.import ? 1 : 0;
    const take = (c: Field, f: Part | undefined, n: number): void => {
      if (!f) return;
      as[c.id] = f.id;
      taken.add(f.id);
      score += n;
    };
    const free = (c: Field): Part[] => K.fields.filter((f) => !taken.has(f.id) && TAKES[c.type].includes(f.k));
    for (const c of cols) take(c, free(c).find((f) => f.id === c.id), 9);
    for (const c of cols) if (!as[c.id]) take(c, free(c).find((f) => plainly(f.label) === plainly(c.label) || plainly(f.id) === plainly(c.label)), 6);
    if (!as[cols[0].id] && cols[0].type === 'text') take(cols[0], free(cols[0]).find((f) => f.id === K.name && f.k === 'text' && !f.opt), 2);
    if (!as[cols[0].id]) continue;
    for (const c of cols) {
      const left = as[c.id] ? [] : free(c).filter((f) => f.k !== 'text' || c.type === 'text');
      if (left.length === 1) take(c, left[0], 1);
    }
    if (cols.some((c) => c.need && !as[c.id])) continue;
    if (!best || score > best.score) best = { to, as, score };
  }
  return best && { to: best.to, as: best.as };
}
/** Their rows under the names of the app they go into, with where they go (the engine puts them there as it opens for the first time). */
export function placeRows(text: string, cols: Field[], brought: Brought[]): (Brought & { to: string })[] | null {
  const made = planMade(text);
  const home = made.ok && cols.length ? homeFor(made.plan, cols) : null;
  if (!home) return null;
  const into = Object.entries(home.as);
  return brought.map((b) => ({ name: b.name, to: home.to, rows: b.rows.map((r) => Object.fromEntries(into.map(([from, to]) => [to, r[from] ?? null]))) }));
}

/* ------------------------------------------------------------------ whether what came back may be used */

const REASON = 1200; // letters, as the server takes them
/**
 * One answer of the AI's, read: `text` is the description, ready to be kept, or '' when it cannot be opened; `why` is what to say to the
 * AI about it, '' when nothing. Parts that were left out are said too, and what they bring in has to have a place.
 */
function judge(answer: string, cols: Field[]): { text: string; why: string; notes: number } {
  const made = planApp(answer);
  if (!made.ok) return { text: '', why: made.why.slice(0, REASON), notes: 99 };
  const notes = made.notes.slice();
  if (cols.length && !homeFor(made.plan, cols)) notes.unshift(`nothing under "keep" can hold what they bring in: one thing there needs fields called ${cols.map((c) => c.id).join(', ')}`);
  return { text: made.json, why: notes.slice(0, 10).join('; ').slice(0, REASON), notes: notes.length };
}
const over = (why: string): boolean => why !== 'ai' && why !== 'network' && why !== 'cut' && why !== 'lost' && why !== 'busy' && why !== 'server';

export type Planned = { ok: true; text: string; left?: string } | { ok: false; why: string };
/**
 * A new app: the AI's description, asked for once, and sent back once when it could not be opened or a part of it had to be left out.
 * Never twice: whatever is wrong after that, the best of the two is used, or none ('ai'). `tell` gets what has arrived, and whether this
 * is the second try.
 */
export async function writePlan(body: Json, cols: Field[], tell: (soFar: string, again: boolean) => void, signal?: AbortSignal): Promise<Planned> {
  const a = await send({ kind: 'plan', ...body }, (t) => tell(t, false), signal);
  if (!a.ok) return a;
  const no = declinedOf(tidy(a.text));
  if (no) return { ok: false, why: no };
  const x = judge(a.text, cols);
  if (!x.why) return { ok: true, text: x.text, left: a.left };
  tell('', true);
  const b = await send({ kind: 'plan', ...body, back: { text: a.text.slice(0, 40000), why: x.why } }, (t) => tell(t, true), signal);
  if (signal?.aborted) return { ok: false, why: 'stopped' };
  const first: Planned | null = x.text ? { ok: true, text: x.text, left: a.left } : null;
  if (!b.ok) return first || (over(b.why) || b.why === 'network' ? b : { ok: false, why: 'ai' });
  const turned = declinedOf(tidy(b.text));
  if (turned) return first || { ok: false, why: turned };
  const y = judge(b.text, cols);
  if (y.text && (!first || y.notes <= x.notes)) return { ok: true, text: y.text, left: b.left || a.left };
  return first || { ok: false, why: 'ai' };
}

/** What one thing is called, in every way a person might say it: its name in the app, one of it, many of it, its label. */
const callings = (...names: (string | undefined)[]): string[] => [
  ...new Set(
    names
      .flatMap((n) => String(n || '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[^\p{L}\p{N}]+/u))
      .filter((w) => w.length > 2)
      .map((w) => w.replace(/(?:ies|es|s|y)$/, '')),
  ),
];
const GOING = /\b(?:remove|delete|drop|lose|scrap|ditch|bin|hide|without|replace|swap|instead of|rather than|get rid|take (?:\w+ ){0,3}(?:out|off|away)|cut (?:\w+ ){0,3}out|no longer|no more|do(?:n.?t| not) (?:need|want|use|like)|stop (?:asking|tracking|logging|keeping|showing|counting))\b/i;
/** Whether they asked for this very thing to go: a word for going, and the thing by one of its names. */
const askedAway = (ask: string, names: string[]): boolean => GOING.test(ask) && names.some((n) => new RegExp('(?<![\\p{L}])' + reEsc(n), 'iu').test(ask));
const SAME: Record<string, string> = { money: 'num', note: 'text' }; // saved in the same shape, so nothing is lost between the two
const kindOf = (f: Part): string => `${SAME[f.k] || f.k} ${f.k === 'of' || f.k === 'many' ? f.to : ''}`;
const filled = (v: unknown): boolean => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length);
/**
 * Whether a change may take an app's place: everything with something saved in it still has its name, its kind and the answers that were
 * given, unless they asked for that very thing to go. '' when all is well, else one line for the AI that names parts of the app and never
 * what was saved in them, nor which of a list or of the answers they had used.
 */
export function lostNames(was: Plan, now: Plan, saved: unknown, ask: string): string {
  const s = isObj(saved) ? saved : {};
  const e = isObj(s.e) ? s.e : {};
  const lost: string[] = [];
  const look = (path: string, f: Part, g: Part | undefined, vals: unknown[], names: string[]): void => {
    if (!vals.length) return;
    if (!g) return void (askedAway(ask, names) || lost.push(`"${path}" is gone`));
    if (kindOf(f) !== kindOf(g) && !(f.k === 'pick' && kindOf(g).startsWith('text'))) return void lost.push(`"${path}" was a ${f.k} and is now a ${g.k}`);
    const given = new Set(vals.flatMap((v) => (Array.isArray(v) ? v : [v])).map(String));
    if (f.opts && g.opts && f.opts.some((o) => given.has(o) && !g.opts?.includes(o))) lost.push(`"${path}" has lost answers it had`);
    const list = f.to && was.lists[f.to];
    if (!list || !now.lists[f.to as string]) return;
    const rows = new Set(now.lists[f.to as string].rows.map((r) => r.id));
    const used = vals.flatMap((v) => (Array.isArray(v) ? v.map((q) => (isObj(q) ? q.id : q)) : [v]));
    if (used.some((id) => list.rows.some((r) => r.id === id) && !rows.has(id as string))) lost.push(`the list "${f.to}" has lost rows it had`);
  };
  for (const [c, K] of Object.entries(was.keep)) {
    const rows = (Array.isArray(e[c]) ? (e[c] as unknown[]) : []).filter(isObj);
    if (!rows.length) continue;
    const N = now.keep[c];
    const names = callings(c, K.one, K.many);
    if (!N) {
      if (!askedAway(ask, names)) lost.push(`"${c}" is gone`);
      continue;
    }
    for (const f of K.fields) if (f.k !== 'calc') look(`${c}.${f.id}`, f, N.map[f.id], rows.map((r) => r[f.id]).filter(filled), callings(f.id, f.label));
  }
  const set = isObj(s.set) ? s.set : {};
  for (const f of was.set) look(`set.${f.id}`, f, now.setMap[f.id], [set[f.id]].filter(filled), callings(f.id, f.label));
  if (!lost.length) return '';
  return `${[...new Set(lost)].slice(0, 8).join('; ')}. What they have written down is kept under those names, so keep each of them exactly as it was, and make the change they asked for beside them`.slice(0, REASON);
}

/** What an app saves: the engine keeps all of it under one name. */
const savedIn = (id: string): unknown => read<Json>('d:' + id, {}).plan;

/**
 * A change to a described app. `plan` is the description as it may leave the phone (withoutName in keep.ts), and what comes back is one
 * again. It is asked for once more, with the reason, when it could not be opened, had lost a part, had lost something they have written
 * in, or changed nothing. After that the app stays as it is ('edits').
 */
export async function changePlan(id: string, wish: string, plan: string, ask: string, tell: (soFar: string, again: boolean) => void, signal?: AbortSignal): Promise<Made> {
  const old = planApp(plan);
  if (!old.ok) return { ok: false, why: 'edits' };
  let why = '';
  for (const again of [false, true]) {
    if (again) tell('', true);
    const r = await send({ kind: 'replan', wish, plan, ask, ...(why ? { why } : {}) }, (t) => tell(t, again), signal);
    if (!r.ok) return again && !over(r.why) && r.why !== 'network' ? { ok: false, why: 'edits' } : r;
    const no = declinedOf(tidy(r.text));
    if (no) return { ok: false, why: no };
    const made = planApp(r.text);
    if (!made.ok) {
      why = made.why.slice(0, REASON);
      continue;
    }
    const gone = lostNames(old.plan, made.plan, savedIn(id), ask);
    const news = made.notes.filter((n) => !old.notes.includes(n));
    why = gone || (made.json === old.json ? 'nothing in it was changed. Make the change they asked for' : again ? '' : news.slice(0, 10).join('; ').slice(0, REASON));
    if (!why) return { ok: true, html: made.json, how: 'plan', left: r.left };
  }
  return { ok: false, why: 'edits' };
}

/**
 * The last step before a described app opens or takes an old one's place, in the App Store version (clearApp in make.ts does it for a
 * page): what comes out has been passed, as it stands. One that was stopped for something a change can take out gets that one change, in
 * the words our server signed, and is read again; then it is a no. `first` is the answer about this very description, when it was asked
 * for already, and `ask` is what they wanted, for an app that has things saved in it.
 */
export async function clearPlan(wish: string, text: string, signal?: AbortSignal, first?: Promise<Seen>, held?: { id: string; ask: string }): Promise<{ ok: true; text: string } | { ok: false; why: string }> {
  const a = await (first || seeApp(wish, text, signal));
  if (!a.no) return { ok: true, text };
  const no = (s: Seen): { ok: false; why: string } => {
    if (s.said) heardNo(s.said); // only now: a reason that was put right is nobody's
    return { ok: false, why: s.no };
  };
  if (!STORE || !a.fix || !a.pass) return no(a);
  const r = await send({ kind: 'replan', wish, plan: text, ask: a.fix, pass: a.pass }, () => undefined, signal);
  if (!r.ok) return ['stopped', 'consent', 'blocked', 'network', 'budget', 'address'].includes(r.why) ? { ok: false, why: r.why } : no(a);
  const was = planApp(text);
  const made = planApp(r.text);
  if (!was.ok || !made.ok || (held && lostNames(was.plan, made.plan, savedIn(held.id), held.ask))) return no(a);
  const b = await seeApp(wish, made.json, signal);
  return b.no ? no(b) : { ok: true, text: made.json };
}

/* ------------------------------------------------------------------ the wait */

/** About how many letters a description has (kit/plan/FORMAT.md: most are 5,000 to 8,000), for the time left. */
const USUAL = 7000;
/** How much of it has come, from 0 to 1. The second try is the last stretch, so a bar never goes back. */
export const planShare = (chars: number, again: boolean, usual = USUAL): number => (again ? 0.85 + 0.12 * Math.min(1, chars / usual) : 0.85 * Math.min(1, chars / usual));
/** The time left, from how fast it is coming: ten to twenty seconds in all. */
export function planLeft(chars: number, t0: number): string {
  const t = Math.max(0.5, (Date.now() - t0) / 1000);
  const rate = chars < 700 ? 420 : chars / t; // letters a second
  const left = (Math.max(USUAL, chars * 1.05) - chars) / Math.max(120, rate);
  return left <= 6 ? 'A few seconds left' : `About ${Math.max(10, Math.round(left / 5) * 5)} seconds left`;
}
/**
 * What has been settled so far, read from a description while it arrives: its parts in the order they are written, then the name of each
 * screen and list. Only what is really there by now, so nothing is said that is not in the app.
 */
export function planSteps(soFar: string): string[] {
  const out: string[] = [];
  const has = (key: string): boolean => new RegExp('"' + key + '"\\s*:').test(soFar);
  // A part is settled when the next one has begun.
  const order: [string, string][] = [['look', 'Its look'], ['art', 'Its drawing'], ['keep', 'What it keeps'], ['nums', 'How it adds up'], ['screens', '']];
  const begun = order.map(([k]) => has(k));
  order.forEach(([, say], i) => {
    if (say && begun[i] && begun.slice(i + 1).some(Boolean)) out.push(say);
  });
  const at = soFar.search(/"screens"\s*:/);
  if (at >= 0)
    for (const m of soFar.slice(at).matchAll(/"title"\s*:\s*"((?:[^"\\{}]|\\.){2,40})"/g)) {
      const t = m[1].replace(/\\(.)/g, '$1').trim();
      if (/\p{L}/u.test(t) && !out.includes(t)) out.push(t);
    }
  return out;
}
