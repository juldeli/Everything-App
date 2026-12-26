// The door to two screens on trial (23 December 2026, Julian: "It was like I'm reading an essay every time a new screen pops up with
// buttons... Visuals do a lot more"): every choice while an app is made is a picture of what it does, under their own app
// (pieces/AskPics.tsx), and Customise the same (pieces/Customise.tsx). They are matched to screens of apps that people already like:
// reports/models-build.md, sections 1 and 3.
//   ?qs=1     their app is one picture above the choices (Photoroom's shadows)
//   ?qs=2     their app fills the top half, the choices on a white sheet under it (Bitmoji)
//   ?qs=3     the first, with a row of finished pictures of their app's screens, as on an app's own page in the App Store (pieces/ShowRow.tsx)
//   ?qs=0     as everybody has it
//   Customise with their app above it is everybody's (Julian's pick, 23 December, 22:49); ?cust=0 shows the old sheets (Canva's Magic Edit)
// Kept for the tab only. Nothing of either is fetched until a link asks, so the screens people get today are what they were, and the
// iPhone app has none of it: not the switch (LINK is null there, src/config.ts), nor the screens, their words or their pictures.
import { createElement, lazy, Suspense, type ComponentProps, type ReactElement } from 'react';
import { LINK, NATIVE } from '../config';

/** Which look of the questions is on, or '' for the one everybody has. */
// VITE_ASK_ROW=1 builds the app as it will be once the row is everybody's (?qs=3 with no link asked), so that every test can meet it first (26 December
// 2026; Julian looks before it ships). `?qs=0` is then the one before.
const USUAL = import.meta.env.VITE_ASK_ROW === '1' ? '3' : '';
const ASKED = LINK?.kept('qs', 'qs', ['0', '1', '2', '3'], USUAL || '0') || USUAL;
export const QS: '' | '1' | '2' | '3' = NATIVE ? USUAL : ((ASKED === '0' ? '' : ASKED) as '' | '1' | '2' | '3');
/** Customise with their app above it. */
export const CUST: boolean = NATIVE || LINK?.kept('cust', 'cust', ['0'], '1') !== '0';

// Written out in full, not as NATIVE or LINK: only then does the iPhone build drop the line and never go looking for the file.
const askFile = import.meta.env.VITE_NATIVE === '1' && import.meta.env.VITE_ASK_ROW !== '1' ? null : () => import('../pieces/AskPics');
const custFile = () => import('../pieces/Customise');
const Ask = askFile && lazy(askFile);
const Cust = lazy(custFile);
if (askFile && QS) void askFile().catch(() => undefined); // there before the first question is
if (CUST) void custFile().catch(() => undefined);

export type AskProps = ComponentProps<typeof import('../pieces/AskPics').default>;
export type CustProps = ComponentProps<typeof import('../pieces/Customise').default>;
/** The question, with a picture for every answer; or null where the build's own screen is shown (the switch is off, or this step is one of
 *  the two that stay as they are: "Which app did you mean?", and the one that says it did not finish). */
export const askPics = (o: Omit<AskProps, 'v'>): ReactElement | null =>
  !Ask || !QS || o.stays ? null : createElement(Suspense, { fallback: createElement('div', { className: 'aq' }) }, createElement(Ask, { ...o, v: QS }));
/** Customise, over the app it is for, while it is open; null when the switch is off. */
export const custom = (o: CustProps): ReactElement | null => (!CUST ? null : createElement(Suspense, { fallback: null }, createElement(Cust, o)));
