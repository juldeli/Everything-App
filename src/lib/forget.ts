// "Delete my data" (22 December 2026, row 5.6 of tests/launch.md): our server's rows for this phone, then the phone. One tap,
// confirmed once (screens/YouStore.tsx), no email. The server goes first: if it cannot be reached, nothing is deleted anywhere,
// so nobody is left believing that it all went.
import { KEEP_URL } from '../config';
import { clearReminders } from './native';
import { toast } from '../ui/kit';
import { go } from './router';
import { read, wipe } from './store';
import { TERMS_KEY } from './terms';
import { SETTINGS0, getSettings, patchSettings } from './track';

/**
 * Empties the phone and starts the app again from its first screen. What stays is what the link gave this device (its code, and
 * whether it is the maker's), the phone's random name, the age answer with the yes to the terms that came with it, the choice
 * not to share, which must never be undone quietly (a yes to it goes: counting began again by itself, 30 December 2026), and the plan Apple says they have, which deleting does not end (PAY).
 */
export async function emptyPhone(): Promise<void> {
  const s = getSettings();
  patchSettings({ ...SETTINGS0, track: s.track, invite: s.invite, owner: s.owner, age: s.age, help: s.help, share: s.share === 'no' ? 'no' : '' });
  await clearReminders();
  await wipe(['settings', 'device', TERMS_KEY, 'plan']);
  go('');
  location.reload();
}

/** Asks our server to delete every row it has under this phone's random name. True once it says that it has. */
async function deleteRows(device: string): Promise<boolean> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  try {
    // Sent as plain text, so the browser does not ask the server's permission first: one trip, not two.
    const r = await fetch(KEEP_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ kind: 'forget-all', code: getSettings().invite, device }), signal: ctl.signal });
    const j = (await r.json()) as { ok?: unknown } | null;
    return r.ok && j?.ok === true;
  } catch {
    return false; // no signal, too slow, or not an answer
  } finally {
    clearTimeout(timer);
  }
}

/** The usage library keeps a random name of its own on the phone. It goes as well, so what it counts next has no link to before. */
function dropUsageName(): void {
  try {
    for (const k of Object.keys(localStorage)) if (/^(?:ph|__ph)_/.test(k)) localStorage.removeItem(k);
  } catch {
    /* storage blocked: nothing was kept */
  }
}

const SAY = 'ev-deleted'; // straight in localStorage, as in guard.ts: it has to outlast the wiping and the loading, and be there at once
/** The page has loaded afresh after a deletion: said once, on the first screen (22 December 2026). Until then nothing said that it was done. */
function sayDeleted(): void {
  try {
    if (!localStorage.getItem(SAY)) return;
    localStorage.removeItem(SAY);
    setTimeout(() => toast('Your data is deleted'), 600);
  } catch {
    /* storage blocked: it is deleted all the same */
  }
}
if (typeof window !== 'undefined') sayDeleted();

/** False when our server could not be reached: then everything is as it was. When it works the page loads afresh. */
export async function deleteMyData(): Promise<boolean> {
  const device = read<string>('device', '');
  // A phone with no name yet has never sent our server anything under one, so there is nothing there, and nothing is asked.
  if (device && !(await deleteRows(device))) return false;
  window.addEventListener('pagehide', dropUsageName);
  dropUsageName();
  try {
    localStorage.setItem(SAY, '1');
  } catch {
    /* storage blocked: then it is not said */
  }
  await emptyPhone();
  return true;
}
