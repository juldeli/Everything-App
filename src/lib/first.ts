// The door to the first screen with the twelve apps and the question behind its button (22 December 2026, Julian: "shapes coming out and then
// reforming"; on 23 December he picked the way its cards and buttons lift off, spin and land as the next app's).
//   ?land=1 or 3   shows it on the web link while LANDING (src/config.ts) is off
//   ?land=0        back to the screen everyone gets, also once LANDING is on
//   ?from=meals (with one of them)   came from a video about that: that app is first, and the question opens with the video's own words.
// The first screen (screens/Land.tsx) shows the apps, with one line and one button; the button opens the question (screens/First.tsx).
// Kept for the tab only. Nothing of them is downloaded until one is asked for, so the screen people get today is exactly what it was, and
// while LANDING is off the iPhone app has none of this in it: not the switch (LINK is null there), nor the screens, their words or their
// pictures (python3 tests/first.py iphone, scripts/ios-check.mjs). Turning LANDING on makes it everybody's, there too.
import { createElement, lazy, Suspense, type ReactElement } from 'react';
import { LANDING, LINK, NATIVE } from '../config';
import { feels } from './feel';
import type { ModelId } from './models';
import { featureFor, partsAfter } from './wants';

/** Whether the first screen with the twelve apps is on. */
export const landOn = (): boolean => (LANDING ? LINK?.kept('land', 'land', ['0'], '1') !== '0' : ['1', '3'].includes(LINK?.kept('land', 'land', ['1', '3'], '0') || ''));
/** That, or the question alone with a feel of its own (?feel=first). */
export const firstOn = (): boolean => landOn() || (!NATIVE && feels('first'));
/** The kind of app the video that sent them was about ('' if none). */
export const sentBy = (): string => (LINK?.says('from') || '').toLowerCase();

// Written out in full, not as NATIVE, LINK or LANDING: only then does the iPhone build drop the line and never go looking for the file.
const Landing = import.meta.env.VITE_NATIVE === '1' && import.meta.env.VITE_LANDING !== '1' ? null : lazy(() => import('../screens/Land'));
const Question = import.meta.env.VITE_NATIVE === '1' && import.meta.env.VITE_LANDING !== '1' ? null : lazy(() => import('../screens/First'));
/** The first screen, when it is on; otherwise null, and today's screen is shown. */
export function firstScreen(): ReactElement | null {
  if (!Landing || !Question || !firstOn()) return null;
  // The question with a feel of its own is a page of its own: it is never put behind the landing screen.
  const page = landOn() && !feels('first') ? createElement(Landing, { from: sentBy() }) : createElement(Question, { from: sentBy() });
  return createElement(Suspense, { fallback: createElement('div', { className: 'scr' }) }, page);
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

// The parts of a ready-made app they have asked for already, so "Want any extras?" can open with those ticked and never
// ask twice. A part counts when they said its name ("I scan the barcode": "Scan barcodes") or one of the things its name
// lists ("more protein": "Protein, carbs and fat"), or when both are about photos. Words that say nothing on their own, and
// the app's own word (a shopping list is not "A list for each shop"), do not count.
const DULL = new Set('the and for with your you its each own all one what when while have got day days week weeks month months year today time done over goal progress list lists ready made from into about app'.split(' '));
const roots = (t: string): string[] =>
  (t.toLowerCase().match(/[a-z]{3,}/g) || [])
    .filter((w) => !DULL.has(w))
    .map((w) => w.replace(w.length > 4 ? /(ies|ing|ed|es|s|e)$/ : /s$/, '').replace(/([b-df-hj-np-tv-z])\1$/, '$1'));
const PHOTO = /\b(photos?|pictures?|snap)\b/i;
export function askedParts(said: string, parts: { id?: string; label: string; say: string }[], model: string): string[] {
  // A part tapped under the box of a plain wish for ours is known by its own name (HAS in lib/wants.ts).
  const tapped = partsAfter(said)[1].map((p) => featureFor(model as ModelId, p));
  const mine = new Set(roots(said));
  const own = roots(model);
  const named = (label: string) => {
    const w = roots(label).filter((x) => !own.includes(x));
    return w.length > 0 && w.every((x) => mine.has(x));
  };
  return parts.filter((p) => (!!p.id && tapped.includes(p.id)) || p.label.split(/,|\band\b/).some(named) || (PHOTO.test(said) && PHOTO.test(p.label + ' ' + p.say))).map((p) => p.label);
}
