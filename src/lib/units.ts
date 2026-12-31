// Pounds and feet, or kilos and centimetres: what this phone already uses (26 December 2026). Julian's dad was asked for his weight in kilos and his height in
// centimetres by an app that had the other way four taps down in its settings. So every app that measures starts with the phone's own way, and
// has a switch where it asks. An app saves its measures in kilos, centimetres, kilometres and millilitres whichever is shown.
// The iPhone app knows the setting itself (Settings, General, Language & Region, Measurement System: put on our page by ios/App/App/Bridge.swift); a web page only
// knows the country in the phone's language.
import { AMERICAN } from './american-pages';
import { read, write } from './store';

export type Units = 'metric' | 'us' | 'uk';

const isUnits = (v: unknown): v is Units => v === 'metric' || v === 'us' || v === 'uk';

/** Picked in any app of theirs, so the next one starts the same way. Not on a phone set to the UK's mix, where one pick says nothing about the others. */
const PICKED = 'units-picked';
export function keepUnits(v: unknown): void {
  if (isUnits(v) && unitsHere() !== 'uk') write(PICKED, v);
}

const placeOf = (): string => /-([A-Za-z]{2})\b/.exec(globalThis.navigator?.language || '')?.[1].toUpperCase() || '';
const EURO = 'AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES BG'.split(' ');
const DOLLAR = 'US CA AU NZ SG HK'.split(' ');
/** £, $ or €, as the phone is set: what an app that counts money starts with. */
export function moneyHere(): '£' | '$' | '€' {
  const code = String((globalThis as unknown as { phoneMoney?: unknown }).phoneMoney || '');
  const place = code ? '' : placeOf();
  if (/^(USD|CAD|AUD|NZD|SGD|HKD)$/.test(code) || DOLLAR.includes(place)) return '$';
  return code === 'EUR' || EURO.includes(place) ? '€' : '£';
}

/** A phone from the United States or Canada: our apps' words on who to call, written for the UK, say 911 and your doctor there (UI.sos in the kit). */
export function callsHere(): '911' | '' {
  const code = String((globalThis as unknown as { phoneMoney?: unknown }).phoneMoney || '');
  return (code ? /^(USD|CAD)$/.test(code) : ['US', 'CA'].includes(placeOf())) ? '911' : '';
}

/** What an app is told about who to call: '911', 'away' anywhere else outside the UK, where neither country's numbers are right (30 December 2026: Baby and
 *  Pregnancy said 111 and 999 in Australia), and nothing here. */
export const sosHere = (): '911' | 'away' | '' => callsHere() || (abroad() ? 'away' : '');

/** A phone from the United States itself: Canada shares 911 and 988 with it, and none of its other help lines (30 December 2026). */
export function statesHere(): boolean {
  const code = String((globalThis as unknown as { phoneMoney?: unknown }).phoneMoney || '');
  return code ? code === 'USD' : placeOf() === 'US';
}

/** How a day is written: 12 January, or January 12. Numbers are the same in both. */
export const dayWay = (): 'en-US' | 'en-GB' => (statesHere() ? 'en-US' : 'en-GB');
/** Our own word for changing an app, as their phone spells it. */
export const customise = (): string => (statesHere() ? 'Customize' : 'Customise');

/** One of our own apps in American words, on a phone from the United States (scripts/american-pages.mjs). */
export function asSaid(id: string | null, html: string): string {
  const list = id && statesHere() ? AMERICAN[id] : null;
  return list ? list.reduce((s, [a, b]) => s.split(a).join(b), html) : html;
}
/** And every day an app writes, ours or not, the way round it is there: apps ask for it the British way. A day of the month beside a weekday alone comes out
 *  back to front in American ("12 Tue"), so that stays. */
export const DAYS_JS =
  "(function(P){var f=P.toLocaleDateString;P.toLocaleDateString=function(l,o){return f.call(this,l==='en-GB'&&!(o&&o.weekday&&o.day&&!o.month)?'en-US':l,o)}})(Date.prototype);";

/** A phone that is set to somewhere outside the UK. One that does not say where it is counts as here. */
export function abroad(): boolean {
  const code = String((globalThis as unknown as { phoneMoney?: unknown }).phoneMoney || '');
  return code ? code !== 'GBP' : !['', 'GB'].includes(placeOf());
}

export function unitsHere(): Units {
  const picked = read<unknown>(PICKED, null);
  if (isUnits(picked)) return picked;
  const phone = (globalThis as unknown as { phoneUnits?: unknown }).phoneUnits;
  if (isUnits(phone)) return phone;
  const place = placeOf();
  return ['US', 'LR', 'MM'].includes(place) ? 'us' : place === 'GB' ? 'uk' : 'metric';
}

/** For one app: what was picked in it (UI.units.pick in the kit keeps it under this key), else the phone's way. */
export const UNITS_KEY = 'ui:units';
export const unitsOf = (kv: Record<string, unknown>): Units => (isUnits(kv[UNITS_KEY]) ? (kv[UNITS_KEY] as Units) : unitsHere());

/** The picture of one of our own apps (public/posters): Budget's is a pound note, and a dollar on a phone from the United States or Canada. */
export const posterOf = (kind: string): string => `${import.meta.env.BASE_URL}posters/kit-${kind}${kind === 'budget' && callsHere() ? '-us' : ''}.webp`;
