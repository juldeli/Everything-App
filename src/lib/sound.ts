// What a tap feels like. There is no sound in it (25 December 2026; Julian of the three kits he heard: "do some research and see whether thats
// actually necessary". Apple's own page on audio calls such sounds nonessential, and they are silent on a phone set to silent). Until then the
// seven moments below were short tones of ours as well; sounds that are the point of something (a timer that ends, a game, rain to sleep to)
// belong to the app they are in. To have them back: git show 0e39130:src/lib/sound.ts, and public/snd beside it.
import { NATIVE } from '../config';
import { haptic } from './native';
import { buzzOn } from './track';

const buzz = (ms: number | number[]) => {
  // The iPhone app has a real buzz (a web page on an iPhone has none): light for a tap, firmer for a step done.
  if (NATIVE) return void haptic(Array.isArray(ms) ? (ms[0] === 10 ? 'error' : 'success') : ms >= 12 ? 'medium' : 'light');
  if (!buzzOn()) return;
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* not supported */
  }
};

export type Sfx = 'tap' | 'pick' | 'back' | 'good' | 'bad' | 'done' | 'win';
/** A plain tap and a step back are felt by nobody: a buzz for each would wear out the ones that say something. */
const FEEL: Partial<Record<Sfx, number | number[]>> = { pick: 8, good: 12, bad: [10, 40, 10], done: 15, win: [15, 50, 25] };

export function sfx(kind: Sfx): void {
  const b = FEEL[kind];
  if (b) buzz(b);
}
