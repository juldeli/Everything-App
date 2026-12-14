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

/** Sends one thing to keep, if this person is helping test it. */
export function keep(kind: KeepKind, p: { tool?: string; words?: string; data?: Record<string, unknown>; html?: string } = {}): void {
  if (!helping()) return;
  try {
    void post({ op: 'put', kind, tool: p.tool || '', words: (p.words || '').slice(0, 4000), data: p.data || null, html: p.html ? withKit(p.html) : '' }); // a page built on the kit goes whole, so Julian's page can show it
  } catch {
    /* offline or blocked: the app works the same without it */
  }
}

/** Deletes everything this phone has sent. Works whatever the answer now is. */
export function forgetKept(): Promise<boolean> {
  return post({ op: 'forget' });
}
