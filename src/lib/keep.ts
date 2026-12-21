// For people who said yes to helping test Everything (src/screens/Help.tsx): what they ask for, the journey's questions
// with their answers in words, every version of the apps made for them, the changes and ideas they asked for, and how
// they use their apps go to Julian's own server (supabase/functions/keep), for his private page (public/looks.html).
//
// Never what they save inside their apps: entries, notes, numbers, rows brought in or typed in while an app is
// written. Of those only counts and sizes are sent. Never a wish the AI turned down. Nothing at all for anyone who said
// no, anyone under 13, or the private preview. Sending never gets in the way: it is fire and forget.
import { KEEP_URL, LOOK, PREVIEW } from '../config';
import { deviceId } from './ai';
import { getSettings } from './track';
import { read, remove, write } from './store';
import { withKit } from './kit';

export type KeepKind = 'wish' | 'journey' | 'app' | 'change' | 'idea' | 'usage' | 'stop';

export const helping = (): boolean => {
  const s = getSettings();
  return !PREVIEW && !LOOK && s.help === 'yes' && s.age !== 'u13';
};

function post(body: Record<string, unknown>): Promise<boolean> {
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
  return !PREVIEW && !LOOK && !s.help && s.age !== 'u13';
};

function send(x: KeepItem): Promise<boolean> {
  try {
    return post({ op: 'put', kind: x.kind, tool: x.tool || '', words: (x.words || '').slice(0, 4000), data: x.data || null, html: x.html ? withKit(x.html) : '' }); // a page built on the kit goes whole, so Julian's page can show it
  } catch {
    return Promise.resolve(false); // offline or blocked: the app works the same without it
  }
}

/** Whether anything from before the helping question is held on this phone. */
export const heldCount = (): number => read<KeepItem[]>(HELD, []).length;

/** Sends one thing to keep, if this person is helping test it; holds it on the phone while they have not been asked. */
export function keep(kind: KeepKind, p: { tool?: string; words?: string; data?: Record<string, unknown>; html?: string } = {}): void {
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
  const all = read<KeepItem[]>(HELD, []);
  if (!all.length) return;
  remove(HELD);
  if (!yes || !helping()) return;
  void all.reduce<Promise<unknown>>((p, x) => p.then(() => send(x.kind === 'app' && x.tool && !x.html ? { ...x, html: read<string>('app:' + x.tool, '') } : x)), Promise.resolve());
}

/** Deletes everything this phone has sent. Works whatever the answer now is. */
export function forgetKept(): Promise<boolean> {
  return post({ op: 'forget' });
}
