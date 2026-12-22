// What this phone knows about the person, in the shape the ranker takes (22 December 2026). rank.ts itself knows nothing of the
// store, so that it can be held to made-up people (scripts/rank-check.mjs). None of this leaves the phone.
import type { Tool } from '../recipe/types';
import { appHtml } from './make';
import { type Made, type Seen, type Who, fromSeen, noteShown, noteTapped } from './rank';
import { read, write } from './store';
import { modelIdOf } from './tour';
import { getSettings } from './track';

/** What they asked for when an app was made. */
export const wishOf = (t: Tool): string => String((t.cfg as { wish?: string }).wish || '');
/** Their apps. Which ready-made app one came from is read off its own page, so it is known for every app already on a phone,
 *  whatever it is called now. */
export const madeOf = (tools: readonly Tool[]): Made[] => tools.map((t) => ({ name: t.name, wish: wishOf(t), model: modelIdOf(appHtml(t.id)) }));

const SEEN = 'ideas-seen';
const seen = (): Seen => read<Seen>(SEEN, {});
const today = (): string => new Date().toISOString().slice(0, 10);
export const whoIs = (tools: readonly Tool[]): Who => ({ made: madeOf(tools), age: getSettings().age, ...fromSeen(seen()) });
/** Ideas that were on the screen, counted once a day, and one that was opened. */
export function sawIdeas(keys: readonly string[]): void {
  const was = seen();
  const now = noteShown(was, keys, today());
  if (now !== was) write(SEEN, now);
}
export const tookIdea = (key: string): void => write(SEEN, noteTapped(seen(), key, today()));
