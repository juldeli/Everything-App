// Pounds and feet, or kilos and centimetres: what this phone already uses (26 December 2026). Julian's dad was asked for his weight in kilos and his height in
// centimetres by an app that had the other way four taps down in its settings. So every app that measures starts with the phone's own way, and
// has a switch where it asks. An app saves its measures in kilos, centimetres, kilometres and millilitres whichever is shown.
// The iPhone app knows the setting itself (Settings, General, Language & Region, Measurement System: put on our page by ios/App/App/Bridge.swift); a web page only
// knows the country in the phone's language.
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

/** A phone from the United States itself: Canada shares 911 and 988 with it, and none of its other help lines (30 December 2026). */
export function statesHere(): boolean {
  const code = String((globalThis as unknown as { phoneMoney?: unknown }).phoneMoney || '');
  return code ? code === 'USD' : placeOf() === 'US';
}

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
