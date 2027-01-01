// "Where did you find us?" (orders C2, 21 December 2026; on the launch list too): the last build question, asked while
// the app is written, so it costs no wait. Never sent to the AI (it is not in the brief's questions); only its option id
// is tracked, as found_us. Behind the pretend plans (?pay=1) or ?found=1 until it goes out with the App Store version.
import { LINK } from '../config';
import type { Q } from './make';
import { PAYS, payOn } from './plan';
import { read, write } from './store';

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

// In the App Store version (1 January 2027) it is the second half of "Can we see which screens you use?" (ShareAsk in ui/consent.tsx), and only
// after a yes: no sheet of its own, and never asked of somebody whose answer could not be counted. Apple shows "search" for a person who saw
// a video and typed our name, so this is the only way to know which video works. Once on a phone, whatever they say.
const SAID = 'found-said';
export const foundDue = (): boolean => !read<boolean>(SAID, false);
export const foundDone = (): void => write(SAID, true);

export function foundAsk(): boolean {
  if (!PAYS) return false; // the iPhone app until plans are on: the question is not in it at all
  const said = LINK?.kept('found', 'found', ['1', '0']);
  return said ? said === '1' : payOn(); // nothing said: the plans switch decides
}
