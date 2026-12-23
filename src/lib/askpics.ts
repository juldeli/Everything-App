// The door to two screens on trial (23 December 2026, Julian: "It was like I'm reading an essay every time a new screen pops up with
// buttons... Visuals do a lot more"): every choice while an app is made is a picture of what it does, under their own app
// (pieces/AskPics.tsx), and Customise the same (pieces/Customise.tsx). They are matched to screens of apps that people already like:
// reports/models-build.md, sections 1 and 3.
//   ?qs=1     their app is one picture above the choices (Photoroom's shadows)
//   ?qs=2     their app fills the top half, the choices on a white sheet under it (Bitmoji)
//   ?qs=0     as everybody has it
//   ?cust=1   Customise with their app above it, and ?cust=0 as everybody has it (Canva's Magic Edit)
// Kept for the tab only. Nothing of either is fetched until a link asks, so the screens people get today are what they were, and the
// iPhone app has none of it: not the switch (LINK is null there, src/config.ts), nor the screens, their words or their pictures.
import { createElement, lazy, Suspense, type ComponentProps, type ReactElement } from 'react';
import { LINK, NATIVE } from '../config';

/** Which look of the questions is on, or '' for the one everybody has. */
export const QS: '' | '1' | '2' = NATIVE ? '' : ((LINK?.kept('qs', 'qs', ['1', '2'], '0') || '') as '' | '1' | '2');
/** Customise with their app above it. */
export const CUST: boolean = !NATIVE && LINK?.kept('cust', 'cust', ['1'], '0') === '1';

// Written out in full, not as NATIVE or LINK: only then does the iPhone build drop the line and never go looking for the file.
const askFile = import.meta.env.VITE_NATIVE === '1' ? null : () => import('../pieces/AskPics');
const custFile = import.meta.env.VITE_NATIVE === '1' ? null : () => import('../pieces/Customise');
const Ask = askFile && lazy(askFile);
const Cust = custFile && lazy(custFile);
if (askFile && QS) void askFile().catch(() => undefined); // there before the first question is
if (custFile && CUST) void custFile().catch(() => undefined);

export type AskProps = ComponentProps<typeof import('../pieces/AskPics').default>;
export type CustProps = ComponentProps<typeof import('../pieces/Customise').default>;
/** The question, with a picture for every answer; or null where the build's own screen is shown (the switch is off, or this step is one of
 *  the two that stay as they are: "Which app did you mean?", and the one that says it did not finish). */
export const askPics = (o: Omit<AskProps, 'v'>): ReactElement | null =>
  !Ask || !QS || o.stays ? null : createElement(Suspense, { fallback: createElement('div', { className: 'aq' }) }, createElement(Ask, { ...o, v: QS }));
/** Customise, over the app it is for, while it is open; null when the switch is off. */
export const custom = (o: CustProps): ReactElement | null => (!Cust || !CUST ? null : createElement(Suspense, { fallback: null }, createElement(Cust, o)));
