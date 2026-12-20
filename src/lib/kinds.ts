// The questions depend on the kind of thing being built (20 Dec 2026, Julian, after "make me Retro Bowl" was asked to
// pick an app look, an art style and a button colour: "You're having a blanket building process applied to all mini
// apps. That's not going to work."). Every wish is sorted into a kind first, and each kind gets its own steps. Nothing
// asked may be something the wish already answered: a wish that names a real thing to copy gets no look questions at
// all, because it looks like the thing named.
//
//   kind       our look cards   font   colour   the AI's own look question
//   game       no               no     no       one at most (how it is drawn)
//   tracker    yes              yes    yes      none (our look cards ask it)
//   list       yes              yes    yes      none
//   tool       yes              yes    yes      none
//   learning   yes              yes    yes      none
//   other      yes              yes    yes      none
//   named copy (any kind): no look cards, font, colour or look question; it takes the first look ("Like …").
//
// The AI's other questions (what it must do) are asked for every kind; the name is asked for every kind.
import { PLAIN } from './features';
import type { Brief, Q } from './make';

export type Sort = 'game' | 'tracker' | 'list' | 'tool' | 'learning' | 'other';
export const SORTS: Sort[] = ['game', 'tracker', 'list', 'tool', 'learning', 'other'];
export const KINDS: Record<Sort, { look: boolean; font: boolean; colour: boolean; lookQs: number }> = {
  game: { look: false, font: false, colour: false, lookQs: 1 },
  tracker: { look: true, font: true, colour: true, lookQs: 0 },
  list: { look: true, font: true, colour: true, lookQs: 0 },
  tool: { look: true, font: true, colour: true, lookQs: 0 },
  learning: { look: true, font: true, colour: true, lookQs: 0 },
  other: { look: true, font: true, colour: true, lookQs: 0 },
};

const GAME = /\b(game|games|play|player|players|arcade|clone of|level|levels|score|highscore|retro bowl|flappy|wordle|tetris|snake|pong|puzzle|platformer|shooter|racing|runner|dunk|dunk shot|chess|sudoku|crossword|trivia game|quiz game)\b/i;
const TRACK = /\b(tracker|track|log|logger|counter|streak|diary|journal|habit|habits|calorie|calories|weight|sleep|period|mood|water)\b/i;
const LIST = /\b(list|lists|to[- ]?do|todo|planner|plan|schedule|calendar|shopping|groceries|checklist|tasks?)\b/i;
const TOOL = /\b(calculator|converter|timer|stopwatch|tool|generator|splitter|split|budget|countdown)\b/i;
const LEARN = /\b(flashcards?|learn|learning|study|revision|revise|tutor|quiz|lessons?|vocab|language)\b/i;

/** Which kind a wish is: the AI's word when it gave one, else read from its kind line and the wish. */
export function sortOf(b: Pick<Brief, 'kind' | 'sort'>, wish: string): Sort {
  if (b.sort && SORTS.includes(b.sort as Sort)) return b.sort as Sort;
  const t = `${b.kind} ${wish}`;
  if (GAME.test(t)) return 'game';
  if (LEARN.test(t)) return 'learning';
  if (TRACK.test(t)) return 'tracker';
  if (LIST.test(t)) return 'list';
  if (TOOL.test(t)) return 'tool';
  return 'other';
}

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** The real thing the wish names to copy ("make me Retro Bowl", "like Dunk Shot", "a Wordle clone"), or ''. Taken from the
 *  AI's copy line or its list of leaders, and only when the name is really in the person's own words. */
export function copyOf(b: Pick<Brief, 'like' | 'copy'>, wish: string): string {
  const w = ' ' + words(wish).join(' ') + ' ';
  for (const raw of [b.copy || '', ...(b.like || '').split(/,|\band\b/)]) {
    const name = raw.trim();
    const ws = words(name);
    if (!ws.length || ws.every((x) => PLAIN.has(x))) continue;
    if (w.includes(' ' + ws.join(' ') + ' ') || w.includes(' ' + ws.join('') + ' ')) return name.slice(0, 40);
  }
  return '';
}

/** A question about how it looks (its look, style, art, how it is drawn). */
export const isLookQ = (q: Pick<Q, 'ask'>): boolean => /\b(look|looks|style|styled|drawn|draw|art|graphics|visuals?|colou?rs?|theme|aesthetic)\b/i.test(q.ask);

/** What this build asks, by kind. */
export function stepsFor(b: Brief, wish: string) {
  const sort = sortOf(b, wish);
  const copy = copyOf(b, wish);
  const k = KINDS[sort];
  if (copy) return { sort, copy, look: false, font: false, colour: false, lookQs: 0 };
  return { sort, copy, ...k };
}

/** The AI's design questions this kind keeps: look questions only as many as the kind allows (and never twice). */
export function keepQs(qs: Q[], lookQs: number): Q[] {
  let n = 0;
  return qs.filter((q) => (isLookQ(q) ? n++ < lookQs : true));
}
