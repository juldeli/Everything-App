// The door to the build's questions (pieces/AskPics.tsx: one iPhone over a tray, or a plain page while there is no app to show) and to Customise
// (pieces/Customise.tsx).
//   ?qs=0     the questions as they were until 26 December 2026 (Journey.tsx draws them itself)
//   ?cust=0   Customise as the old sheets (his pick for the new one: 23 December, 22:49)
// Kept for the tab only. The iPhone app has no switch (LINK is null there, src/config.ts).
import { createElement, lazy, Suspense, type ComponentProps, type ReactElement } from 'react';
import { LINK, NATIVE } from '../config';

/** The questions with their app on a phone. */
export const QS: boolean = NATIVE || LINK?.kept('qs', 'qs', ['0'], '1') !== '0';
/** Customise with their app above it. */
export const CUST: boolean = NATIVE || LINK?.kept('cust', 'cust', ['0'], '1') !== '0';

const askFile = () => import('../pieces/AskPics');
const custFile = () => import('../pieces/Customise');
const Ask = lazy(askFile);
const Cust = lazy(custFile);
if (QS) void askFile().catch(() => undefined); // there before the first question is
if (CUST) void custFile().catch(() => undefined);

export type AskProps = ComponentProps<typeof import('../pieces/AskPics').default>;
export type CustProps = ComponentProps<typeof import('../pieces/Customise').default>;
/** The question; or null where the build's own screen is shown (the switch is off, or this step is one of the two that stay as they are: "Which
 *  app did you mean?", and the one that says it did not finish). */
export const askPics = (o: AskProps): ReactElement | null => (!QS || o.stays ? null : createElement(Suspense, { fallback: createElement('div', { className: 'aq' }) }, createElement(Ask, o)));
/** Customise, over the app it is for, while it is open; null when the switch is off. */
export const custom = (o: CustProps): ReactElement | null => (!CUST ? null : createElement(Suspense, { fallback: null }, createElement(Cust, o)));
