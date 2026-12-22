// For people who said yes to helping test Everything (src/screens/Help.tsx): what they ask for, the journey's questions
// with their answers in words, every version of the apps made for them, the changes and ideas they asked for, and how
// they use their apps go to Julian's own server (supabase/functions/keep), for his private page (public/looks.html).
//
// Never what they save inside their apps: entries, notes, numbers, rows brought in or typed in while an app is
// written. Of those only counts and sizes are sent. Never a wish the AI turned down. Nothing at all for anyone who said
// no, anyone under 13, or the private preview. Sending never gets in the way: it is fire and forget.
// Since 22 December 2026 everything goes through plain() below, which takes out what the screens say never leaves: the
// words on a button tapped inside an app, and a name typed for an app.
import { KEEP_URL, LOOK, PLAN_WAY, PREVIEW, STORE } from '../config';
import { deviceId } from './ai';
import { getSettings, ownName, plainError, silent, sourceName } from './track';
import { read, remove, write } from './store';
import { aiKitOf, kitOf, withKit } from './kit';
import { type Brought, renameApp, scriptsParse } from './make';
import { isPlan, keptAs, namePlan, pageFor } from './plans';
import { retitle } from './models';
import { getTools } from './tools';
import { addDays, dayKey } from './util';
import type { Tool } from '../recipe/types';

export type KeepKind = 'wish' | 'journey' | 'app' | 'change' | 'idea' | 'usage' | 'stop';

// The App Store version never asks the helping question and has none of this, so there it neither sends nor holds anything
// (22 December 2026: the last twelve wishes were kept on the phone, waiting for a question that never comes).
export const helping = (): boolean => !STORE && !PREVIEW && !LOOK && getSettings().help === 'yes' && !silent();

function post(body: Record<string, unknown>): Promise<boolean> {
  if (STORE || silent()) return Promise.resolve(false); // the App Store version, under 13, or the age question not answered yet
  const text = JSON.stringify({ ...body, code: getSettings().invite, device: deviceId() });
  // keepalive lets a small one finish while the page is closing (browsers cap those at 64KB); a page goes the usual way.
  return fetch(KEEP_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: text, keepalive: text.length < 60000 })
    .then((r) => r.ok)
    .catch(() => false);
}

type KeepItem = { kind: KeepKind; tool?: string; words?: string; data?: Record<string, unknown> | null; html?: string };

// The helping question comes after their first app opens (retention, 21 December 2026: never a question before they
// have anything). Until it is answered, what would be kept from the build stays on this phone only (key keep-held),
// never sent: a yes sends it then, one after another, and a no throws it away (settleHeld, also run by App.tsx whenever
// the answer is set some other way). Only the build's own record (the wish, the journey, the app, where they stopped),
// at most 12 things. An app is held by its id and read from the phone when sent, so its page is never stored twice; any
// other page held is capped at about 600 KB in all. A wish turned down while held is dropped there and then, never sent.
const HELD = 'keep-held';
const HOLD: KeepKind[] = ['wish', 'journey', 'app', 'stop'];
const undecided = (): boolean => {
  const s = getSettings();
  return !STORE && !PREVIEW && !LOOK && !s.help && !silent();
};

/** A page ready to be sent, or a description (lib/plans.ts): the name in it now, a way to put the person's own back, and whether theirs could be taken out. */
export type Unnamed = { html: string; name: string; back: (x: string) => string; clean: boolean };
/**
 * An app's page as it may leave the phone: without a name the person typed for it, because the box they typed it in says
 * "It stays on this phone". The name the AI gave the app goes back in its place, and back() puts theirs in again (a page
 * the AI has changed comes home that way). A name of one word is sent as "Cards App", so that when the AI writes the word
 * "Cards" somewhere new, it is not taken for the app's name on the way home. A name that is also a word the app's own code
 * uses cannot be swapped ("Map"), and an app made before 22 December has no record of whose name it is: both go as they are.
 */
export function withoutName(t: Tool | undefined, html: string): Unnamed {
  const as = (x: string, clean: boolean): Unnamed => ({ html: x, name: t?.name || '', back: (y) => y, clean });
  const given = t?.o.given || '';
  if (!t || !given) return as(html, !t);
  // A described app has its name in one place, and its few lines about itself follow it (22 December 2026).
  if (PLAN_WAY && isPlan(html)) return ownName(t) ? { html: namePlan(html, given), name: given, back: (x) => namePlan(x, t.name), clean: true } : as(html, true);
  // A ready-made app carries its name in its title and opening note only.
  if (kitOf(html) && !aiKitOf(html)) return ownName(t) ? { html: retitle(html, given), name: given, back: (x) => retitle(x, t.name), clean: true } : as(html, true);
  // Typed while it was made, then changed in the library: the first one can still be inside.
  const page = t.o.named && t.o.named !== t.name ? renameApp(html, t.o.named, t.name) : html;
  if (!ownName(t)) return as(page, true);
  const name = /\s/.test(given) ? given : given + ' App';
  const bare = renameApp(page, t.name, name);
  return scriptsParse(bare) === false ? as(page, false) : { html: bare, name, back: (x) => renameApp(x, name, t.name), clean: true };
}

/**
 * Words of the same shape with nothing in them: letters become x, and numbers keep their length only. The unseen look check
 * (lint.ts) reports what it finds by quoting the words on the screen, and that report goes to the AI. So it is shown the
 * app with these where the person's rows, set-up answers and typed name would be, each of which a screen says stays on
 * the phone (22 December 2026).
 */
export function standIn(text: string): string {
  let run = 0;
  return text.replace(/\p{L}/gu, (c) => (c === c.toLowerCase() ? 'x' : 'X')).replace(/\d|\D/g, (c) => (/\d/.test(c) ? (run++ ? '0' : '1') : ((run = 0), c)));
}
/** Rows for that check: as many (up to 2,000 a list, far more than a first screen shows), as long, with their days still to
 *  come or gone by as they were, and none of the person's words, numbers or dates in them. */
export function standInRows(all: Brought[]): Brought[] {
  const today = dayKey();
  const cell = (v: string | number | null, i: number): string | number | null => {
    if (typeof v === 'number') return Number(standIn(String(v))) || 1;
    if (typeof v !== 'string') return v;
    const d = /^(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2})?$/.exec(v);
    if (!d) return standIn(v);
    return (d[1] === today ? today : addDays(today, (d[1] > today ? 1 : -1) * (7 + (i % 21)))) + (d[2] ? 'T10:00' : '');
  };
  return all.map((x) => ({ name: standIn(x.name), rows: x.rows.slice(0, 2000).map((r, i) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, cell(v, i)]))) }));
}
/** Set-up answers for that check: one the app's own page spells out is an option the AI wrote, and stays; the rest are typed. */
export function standInSetup(setup: Record<string, unknown>, page: string): Record<string, unknown> {
  const spelt = (v: string): boolean => /\p{L}{2}/u.test(v) && ['"', "'", '`', '>'].some((q) => page.includes(q + v));
  const one = (v: unknown): unknown => (typeof v === 'string' ? (spelt(v) ? v : standIn(v)) : Array.isArray(v) ? v.map(one) : v);
  return Object.fromEntries(Object.entries(setup).map(([k, v]) => [k, one(v)]));
}

/**
 * How an app is used, as it may be sent: which controls, never what is in them. The words on a tapped button are taken out,
 * because in a diary or a habit app they are what the person wrote, or an entry of its own (a task, a mood, a symptom). Only
 * the name of one of the app's own tabs stays. That, a control's name in the code, its style and the key something is saved
 * under are sent only when the app's own page spells them out: an app can build one from something that was typed.
 */
function plainUse(tool: string, ev: unknown): unknown[] {
  if (!Array.isArray(ev)) return [];
  const html = pageFor(tool);
  const page = new Set(html.match(/[A-Za-z][\w-]*/g) || []);
  const tab = (e: Record<string, unknown>): string => ((e.r === 'tab' || /\btab/i.test(String(e.c || ''))) && typeof e.l === 'string' && html.includes(e.l) ? e.l : '');
  const spelt = (x: unknown): string =>
    String(x || '')
      .split(/\s+/)
      .filter((w) => page.has(w) || /^ui-[a-z-]+$/.test(w)) // ui-: the kit's own, which is not in the page
      .join(' ');
  return (ev as Record<string, unknown>[]).map((e) => {
    if (e.t === 'tap') return { t: 'tap', s: e.s, tag: e.tag, r: e.r, id: spelt(e.id), c: spelt(e.c), l: tab(e) };
    if (e.t === 'save') return { ...e, k: spelt(e.k) };
    if (e.t === 'web') return { ...e, src: sourceName(e.src) };
    if (e.t === 'err') return { ...e, m: plainError(String(e.m || '')) };
    return e;
  });
}

/** One thing to keep, with everything the screens say never leaves the phone taken out of it. */
function plain(x: KeepItem): { data: Record<string, unknown> | null; html: string } {
  const t = x.tool ? getTools().find((y) => y.id === x.tool) : undefined;
  const data = x.data ? { ...x.data } : null;
  if (data && x.kind === 'usage') data.ev = plainUse(x.tool || '', data.ev);
  if (data && typeof data.err === 'string') data.err = plainError(data.err);
  if (data && t && typeof data.name === 'string' && ownName(t)) data.name = t.o.given || '';
  if (!x.html) return { data, html: '' };
  const page = withoutName(t, x.html);
  // Where the name could not be taken out cleanly, it still goes from the title and the opening note, which nothing runs.
  return { data, html: withKit(page.clean || !t || !ownName(t) ? page.html : retitle(page.html, t.o.given || 'My app')) }; // a page built on the kit goes whole, so Julian's page can show it
}

function send(x: KeepItem): Promise<boolean> {
  try {
    return post({ op: 'put', kind: x.kind, tool: x.tool || '', words: (x.words || '').slice(0, 4000), ...plain(x) });
  } catch {
    return Promise.resolve(false); // offline or blocked: the app works the same without it
  }
}

/** Whether anything from before the helping question is held on this phone. */
export const heldCount = (): number => read<KeepItem[]>(HELD, []).length;

/** Sends one thing to keep, if this person is helping test it; holds it on the phone while they have not been asked. */
export function keep(kind: KeepKind, p: { tool?: string; words?: string; data?: Record<string, unknown>; html?: string } = {}): void {
  if (STORE) return;
  if (helping()) return void send({ kind, ...p });
  if (!undecided() || !HOLD.includes(kind)) return;
  let all = read<KeepItem[]>(HELD, []);
  if (kind === 'stop' && p.data && p.data.declined) {
    // Turned down after it was taken on: the latest held wish and journey go, and nothing is held in their place.
    const at = all.map((x) => x.kind).lastIndexOf('wish');
    if (at >= 0) all = all.slice(0, at).concat(all.slice(at + 1).filter((x) => x.kind !== 'journey'));
    return write(HELD, all);
  }
  const html = kind === 'app' && p.tool ? '' : p.html || '';
  all = [...all, { kind, tool: p.tool, words: (p.words || '').slice(0, 4000), data: p.data || null, html }].slice(-12);
  let size = all.reduce((n, x) => n + (x.html || '').length, 0);
  while (all.length > 1 && size > 600_000) size -= (all.shift()?.html || '').length;
  write(HELD, all);
}

/** After a yes: sends what was held from before they were asked, one after another. After a no: throws it away. */
export function settleHeld(yes: boolean): void {
  if (STORE) return;
  const all = read<KeepItem[]>(HELD, []);
  if (!all.length) return;
  remove(HELD);
  if (!yes || !helping()) return;
  void all.reduce<Promise<unknown>>((p, x) => p.then(() => send(x.kind === 'app' && x.tool && !x.html ? { ...x, html: keptAs(x.tool) } : x)), Promise.resolve());
}

/** Deletes everything this phone has sent. Works whatever the answer now is. */
export function forgetKept(): Promise<boolean> {
  return post({ op: 'forget' });
}
