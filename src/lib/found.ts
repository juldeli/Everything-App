// "Where did you find us?" (orders C2, 21 December 2026; on the launch list too): the last build question, asked while
// the app is written, so it costs no wait. Never sent to the AI (it is not in the brief's questions); only its option id
// is tracked, as found_us. Behind the pretend plans (?pay=1) or ?found=1 until it goes out with the App Store version.
import type { Q } from './make';
import { payOn } from './plan';

export const FOUND_Q: Q = {
  id: 'found-us',
  when: 'build',
  ask: 'Where did you find us?',
  pick: 'one',
  hint: '',
  none: 'Rather not say',
  opts: [
    { i: 'tiktok', l: 'TikTok', eg: '', sub: [] },
    { i: 'instagram', l: 'Instagram', eg: '', sub: [] },
    { i: 'friend', l: 'A friend', eg: '', sub: [] },
    { i: 'appstore', l: 'The App Store', eg: '', sub: [] },
    { i: 'other', l: 'Somewhere else', eg: '', sub: [] },
  ],
};

export function foundAsk(): boolean {
  try {
    const q = new URLSearchParams(location.search).get('found');
    if (q === '1' || q === '0') sessionStorage.setItem('found', q);
    const f = sessionStorage.getItem('found');
    if (f) return f === '1';
  } catch {
    /* no storage: fall back to the plans switch */
  }
  return payOn();
}
