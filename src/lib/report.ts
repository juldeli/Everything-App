// The Report button: anything the AI made can be reported, and Julian reads every report.
//
// Apple asks for this in apps where an AI makes things (App Review Guidelines 1.2, which since October 2026 names "AI
// content creation apps"), and Anthropic asks for a way to report problems in apps young people use. A report goes to
// the app's own server (supabase/functions/report), not to the usage tracking, so it still arrives when someone has
// switched sharing off. It carries what was made (the app's page, or the plan of a tool), the reason they picked and
// any words they added, and never what they saved inside it.
import { REPORT_URL, STORE } from '../config';
import type { Tool } from '../recipe/types';
import { deviceId } from './ai';
import { withoutName } from './keep';
import { withKit } from './kit';
import { keptAs } from './plans';
import { read, useStore, write } from './store';
import { getTools } from './tools';
import { getSettings, ownName, silent, track } from './track';

/** Our email, as text on the report and on every screen that says no (row 3.4 of tests/launch.md), and where "Tell us" writes to.
 *  The address on public/support.html: npm run check compares them. */
export { EMAIL as OUR_EMAIL } from './contact';

export type Reason = 'harm' | 'broken' | 'other' | 'medical' | 'copied';
// The last two are newer than the server's list (22 December 2026), and it turns away a reason it does not know. So they go as
// "other", with the reason itself in the words that come with it, and `kind` for a server that has learnt them.
const NEWER: Partial<Record<Reason, string>> = { medical: 'Gives medical advice', copied: 'Copies someone’s work' };

/** `id`: the app it is about, so that the App Store version can say what became of the report (reportState, below). */
export async function sendReport(r: { what: 'app' | 'tool'; reason: Reason; name: string; body: string; note?: string }, id = ''): Promise<boolean> {
  const newer = NEWER[r.reason];
  const ctl = new AbortController();
  const late = setTimeout(() => ctl.abort(), 20000); // a server that says nothing is a report that did not go, and they are told so
  try {
    const res = await fetch(REPORT_URL, {
      method: 'POST',
      // Plain text, so the browser does not ask the server's permission first: one trip, not two.
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ ...r, ...(newer ? { reason: 'other', kind: r.reason } : {}), note: [newer, r.note].filter(Boolean).join('. '), code: getSettings().invite, device: deviceId() }),
      signal: ctl.signal,
    });
    const ok = res.ok;
    if (STORE && ok && id) {
      const n = ((await res.json().catch(() => null)) as { id?: unknown } | null)?.id;
      if (typeof n === 'number') write('app-reported:' + id, n);
    }
    track('report_sent', { what: r.what, reason: r.reason, ok });
    return ok;
  } catch {
    track('report_sent', { what: r.what, reason: r.reason, ok: false });
    return false;
  } finally {
    clearTimeout(late);
  }
}

/**
 * What a report of an app holds: its page, as the AI or we wrote it, its description when it was made from one, or a tapped tool's plan. A name they typed "stays on this
 * phone" (Journey.tsx), so the name the AI gave goes in its place, and what they saved in it is kept somewhere else altogether
 * ("d:<id>") and is never read here.
 */
export function reportOf(tool: Tool): { what: 'app' | 'tool'; name: string; body: string } {
  const name = ownName(tool) ? tool.o.given || '' : tool.name;
  if (tool.cfg.kind !== 'app') return { what: 'tool', name, body: JSON.stringify(tool.plan || tool.cfg) };
  return { what: 'app', name, body: withKit(withoutName(tool, keptAs(tool.id)).html) };
}

/**
 * What became of the last report about an app: our server's row for it is asked for by its number, and answers its own phone only.
 * '' when there is none, or nobody can say now.
 */
export async function reportState(id: string): Promise<'' | 'sent' | 'seen' | 'answered'> {
  const n = read<number>('app-reported:' + id, 0);
  if (!STORE || !n || silent()) return '';
  const ctl = new AbortController();
  const late = setTimeout(() => ctl.abort(), 10000);
  try {
    const res = await fetch(REPORT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ op: 'state', ids: [n], device: deviceId() }), signal: ctl.signal });
    const j = (await res.json()) as { reports?: { state?: unknown }[] };
    const s = j.reports?.[0]?.state;
    return s === 'seen' || s === 'answered' || s === 'sent' ? s : '';
  } catch {
    return '';
  } finally {
    clearTimeout(late);
  }
}

/* ---------- out of sight ----------
   An app somebody reported (22 December 2026, row 3.2): a line stands in its place and its card in the library is a still picture,
   until they show it again. Only that. Its page and everything saved in it stay where they are, and nothing is ever deleted
   by it. Kept under one key, so an app that is removed leaves nothing behind. */
type Hidden = Record<string, number>; // an app's id, and when it was hidden
const HIDDEN = 'hidden-apps';
const NONE: Hidden = {};
/** Only in the App Store version: the web link has no such line, so an app hidden while looking at it there is not lost. */
export const useHidden = (id: string): boolean => !!useStore<Hidden>(HIDDEN, NONE)[id] && STORE;

export function hideApp(id: string, on: boolean): void {
  const here = new Set(getTools().map((t) => t.id));
  const all: Hidden = Object.fromEntries(Object.entries(read<Hidden>(HIDDEN, NONE)).filter(([k]) => k !== id && here.has(k)));
  if (on) all[id] = Date.now();
  write(HIDDEN, all);
}
