// When Apple's own star box may be asked for (25 December 2026; Julian: "ok yes build the star review like that"). Two things have to be true: this app
// has been used on three different days, and a goal in it has just been met. Then the win takes the whole screen (pieces/Win.tsx), settles, and two
// seconds later Apple's box is asked for, by itself. Once for each version at most; Apple shows it three times a year at most, and may show nothing.
//
// Never a screen, a word or a button of ours about stars, ratings or reviews before it: Apple turns custom review prompts away (guideline 5.6.1), and
// its own guide says not to ask because somebody pressed something. docs/notes/app-store.md, "The star review".
import { NATIVE, VERSION } from '../config';
import { read, write } from './store';
import { getSettings } from './track';

type Stars = { days: Record<string, string[]>; asked: string; look: number };
const KEY = 'stars';
const DAYS = 3;
const kept = (): Stars => ({ days: {}, asked: '', look: 0, ...read<Partial<Stars>>(KEY, {}) });
const today = (): string => new Date().toDateString();

/** An app of theirs was used today: something in it was tapped. Three days are enough to know, so no more than three are kept. */
export function usedToday(id: string): void {
  if (!NATIVE) return;
  const s = kept();
  const had = s.days[id] || [];
  if (had.length >= DAYS || had.includes(today())) return;
  write(KEY, { ...s, days: { ...s.days, [id]: [...had, today()] } });
}

/** Whether a goal met in this app just now may lead to Apple's box. Only for adults: a child is never asked, nor anyone whose age we do not know. */
export function starsDue(id: string): boolean {
  const s = kept();
  return NATIVE && getSettings().age === 'adult' && s.asked !== VERSION && (s.days[id] || []).length >= DAYS;
}

/** The win looks different each time, so nobody learns to look past it. */
export function nextLook(of: number): number {
  const s = kept();
  write(KEY, { ...s, look: s.look + 1 });
  return s.look % of;
}

export function askStars(): void {
  write(KEY, { ...kept(), asked: VERSION });
  void import('@capacitor/core')
    .then(({ registerPlugin }) => registerPlugin<{ stars(): Promise<void> }>('EverythingShell').stars())
    .catch(() => {});
}
