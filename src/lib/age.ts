// The age answer (22 December 2026, row 2.4 of tests/launch.md): what they said on our own screen (screens/Age.tsx), and what Apple's own
// question says, where the phone has one (Declared Age Range, iOS 26 and later). Its sheet is Apple's, and a parent may have answered it.
//
// - The stricter of the two counts, so nobody is given more than either answer allows.
// - "Don't share", an older phone, no Apple Account, an error: then ours stands alone. Apple's is never put twice, and nobody is told off.
// - Nothing is sent to anyone while Apple's sheet is up: there is no age answer until both are in (silent() in track.ts).
// The range stays on this phone. The native half is EverythingAge in ios/App/App/Feel.swift.
import { APPLE_AGE } from '../config';
import { read, write } from './store';

export type Ages = 'u13' | 'teen' | 'adult';
const LEAST: readonly Ages[] = ['u13', 'teen', 'adult'];

/** The one that allows less. */
export const stricter = (ours: Ages, apples: Ages | ''): Ages => (apples && LEAST.indexOf(apples) < LEAST.indexOf(ours) ? apples : ours);

/** What the phone passes on: the least and the most years, each left out when Apple leaves it out. */
export type Range = { from?: unknown; to?: unknown };
/**
 * Apple's range as one of our three. We ask at 13 and 18, but where a law sets its own ages Apple answers with those, so this goes by
 * the least age the range allows: from 16 is 13 to 17; from 12 is under 13. With no least age it is below the lowest line there is.
 * Nothing at either end says nothing.
 */
export function bandOf(r: Range | null | undefined): Ages | '' {
  const years = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
  const from = years(r?.from);
  if (from === null) return years(r?.to) === null ? '' : 'u13';
  return from >= 18 ? 'adult' : from >= 13 ? 'teen' : 'u13';
}

const ASKED = 'age-apple'; // that Apple's question has had its answer, whatever it was
/** Apple's question, once on this phone: its sheet comes up over ours. '' when it said nothing we can go by. Never throws. */
export async function askApple(): Promise<Ages | ''> {
  if (!APPLE_AGE) return ''; // not in the app until it holds the right to ask (2.5.19: nothing that can never run; 23 December 2026)
  if (read<boolean>(ASKED, false)) return '';
  let said: Ages | '' = '';
  try {
    const { registerPlugin } = await import('@capacitor/core');
    said = bandOf(await registerPlugin<{ range(): Promise<Range> }>('EverythingAge').range());
  } catch {
    /* an older shell, or none */
  }
  write(ASKED, true);
  return said;
}
