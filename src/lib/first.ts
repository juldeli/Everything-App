// The door to three first screens on trial (orders F, 22 December 2026, Julian: "we need more context from them originally").
//   ?first=a   Say it, then tap: one open question, then three apps fitted to the answer.
//   ?first=b   Finish the sentence: "I want an app that…", six endings, room to add something about yourself.
//   ?first=c   The control: the promise, the box and four starts with a picture of what each makes.
//   ?first=0   back to the screen everyone gets.
//   ?from=calories (with one of the three)   came from a video about that: its app is shown first, in the video's own words.
// Kept for the tab only. Nothing of them is downloaded until one is asked for, so the screen people get today is exactly
// what it was, and the iPhone app has none of this in it: not the switch (LINK is null there, src/config.ts), nor the
// screens, their words or their films (python3 tests/first.py iphone). To make one of them the first screen for everybody,
// have firstOn answer its letter and load Screen always.
import { createElement, lazy, Suspense, type ReactElement } from 'react';
import { LINK } from '../config';
import { feels } from './feel';

export type Version = 'a' | 'b' | 'c';

/** Which of the three is on, or '' for the screen everyone gets. */
export const firstOn = (): '' | Version => (LINK?.kept('first', 'first', ['a', 'b', 'c'], '0') || (feels('first') ? 'a' : '')) as '' | Version;
/** The kind of app the video that sent them was about ('' if none). */
export const sentBy = (): string => (LINK?.says('from') || '').toLowerCase();

// Written out in full, not as NATIVE or LINK: only then does the iPhone build drop the line and never go looking for the file.
const Screen = import.meta.env.VITE_NATIVE === '1' ? null : lazy(() => import('../screens/First'));
/** One of the three, when a link asks for it; otherwise null, and today's screen is shown. */
export function firstScreen(): ReactElement | null {
  const v = firstOn();
  return v && Screen ? createElement(Suspense, { fallback: createElement('div', { className: 'scr' }) }, createElement(Screen, { v, from: sentBy() })) : null;
}

// ---------- What they say travels to the build ----------
// The app they picked and what they said about themselves go on as one wish, because the wish is what every step of the
// build is given: the looks and questions, the design, the code and any edit. The words between the two let the AI, and
// the phone, tell one from the other.
const MINE = '\nIn my own words: ';
/** The app they picked and everything they said, as the one wish the whole build reads. */
export const wishOf = (app: string, said: string): string => {
  const a = app.trim().slice(0, 300);
  const s = said.trim().replace(/\s*\n+\s*/g, ' ');
  return !s ? a : !a ? s : `${a}${MINE}${s}`;
};
/** The two halves of such a wish again: the app ('A calorie tracker.'), and what they said ('' when it is just a wish). */
export const appOf = (wish: string): string => wish.split(MINE)[0];
export const aboutOf = (wish: string): string => wish.split(MINE).slice(1).join(' ').trim();

// The parts of a ready-made app they have asked for already, so "What should it do?" can open with those ticked and never
// ask twice. A part counts when they said its name ("I scan the barcode": "Scan barcodes") or one of the things its name
// lists ("more protein": "Protein, carbs and fat"), or when both are about photos. Words that say nothing on their own, and
// the app's own word (a shopping list is not "A list for each shop"), do not count.
const DULL = new Set('the and for with your you its each own all one what when while have got day days week weeks month months year today time done over goal progress list lists ready made from into about app'.split(' '));
const roots = (t: string): string[] =>
  (t.toLowerCase().match(/[a-z]{3,}/g) || [])
    .filter((w) => !DULL.has(w))
    .map((w) => w.replace(w.length > 4 ? /(ies|ing|ed|es|s|e)$/ : /s$/, '').replace(/([b-df-hj-np-tv-z])\1$/, '$1'));
const PHOTO = /\b(photos?|pictures?|snap)\b/i;
export function askedParts(said: string, parts: { label: string; say: string }[], model: string): string[] {
  const mine = new Set(roots(said));
  const own = roots(model);
  const named = (label: string) => {
    const w = roots(label).filter((x) => !own.includes(x));
    return w.length > 0 && w.every((x) => mine.has(x));
  };
  return parts.filter((p) => p.label.split(/,|\band\b/).some(named) || (PHOTO.test(said) && PHOTO.test(p.label + ' ' + p.say))).map((p) => p.label);
}
