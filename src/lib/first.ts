// The door to the two landing screens on trial (22 December 2026, Julian: "shapes coming out and then reforming"; they take the place of
// the three first screens called a, b and c, which he turned down the same day).
//   ?land=1   shape: each app folds into a thing of its own, which twists into the next one's and unfolds
//   ?land=2   liquid: the app breaks into drops that run together and settle as the next
//   ?land=3   shards: its cards and buttons lift off, spin and land as the next one's
//   ?land=0   back to the screen everyone gets.
//   ?from=calories (with one of them)   came from a video about that: the question then opens with the video's own words.
// The first screen (screens/Land.tsx) shows the apps, with one line and one button; the button opens the question (screens/First.tsx).
// Kept for the tab only. Nothing of them is downloaded until one is asked for, so the screen people get today is exactly what it was,
// and the iPhone app has none of this in it: not the switch (LINK is null there, src/config.ts), nor the screens, their words or their
// pictures (python3 tests/first.py iphone). To make one of them the first screen for everybody, have landOn answer its number and load
// Landing always.
import { createElement, lazy, Suspense, type ReactElement } from 'react';
import { LINK, NATIVE } from '../config';
import { feels } from './feel';

export type Style = '1' | '2' | '3';

/** Which way of changing from app to app is on, or '' for the screen everyone gets. */
export const landOn = (): '' | Style => (LINK?.kept('land', 'land', ['1', '2', '3'], '0') || '') as '' | Style;
/** One of the first screens on trial is on: the landing screens, or the question alone with a feel of its own (?feel=first). */
export const firstOn = (): boolean => !NATIVE && (!!landOn() || feels('first'));
/** The kind of app the video that sent them was about ('' if none). */
export const sentBy = (): string => (LINK?.says('from') || '').toLowerCase();

// Written out in full, not as NATIVE or LINK: only then does the iPhone build drop the line and never go looking for the file.
const Landing = import.meta.env.VITE_NATIVE === '1' ? null : lazy(() => import('../screens/Land'));
const Question = import.meta.env.VITE_NATIVE === '1' ? null : lazy(() => import('../screens/First'));
/** The first screen on trial, when a link asks for one; otherwise null, and today's screen is shown. */
export function firstScreen(): ReactElement | null {
  if (!Landing || !Question || !firstOn()) return null;
  const style = landOn();
  // The question with a feel of its own is a page of its own: it is never put behind the landing screen.
  const page = style && !feels('first') ? createElement(Landing, { style, from: sentBy() }) : createElement(Question, { from: sentBy() });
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
