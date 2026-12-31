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

/** The country the phone is set to: the iPhone app says it (Bridge.swift), a web page only knows the one in the phone's language. */
const said = (k: string): string => String((globalThis as unknown as Record<string, unknown>)[k] || '');
const placeOf = (): string => (/^[A-Z]{2}$/.test(said('phonePlace')) ? said('phonePlace') : /-([A-Za-z]{2})\b/.exec(globalThis.navigator?.language || '')?.[1].toUpperCase() || '');
const EURO = 'AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES BG'.split(' ');
// For a web page alone, which is not told the money: the countries people are likeliest to come from (the iPhone says it itself).
const MONEY: Record<string, string> = {
  US: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'NZD', SG: 'SGD', HK: 'HKD', JP: 'JPY', KR: 'KRW', CN: 'CNY', TW: 'TWD', IN: 'INR', ID: 'IDR', MY: 'MYR', TH: 'THB', PH: 'PHP', VN: 'VND', PK: 'PKR', BD: 'BDT', LK: 'LKR',
  BR: 'BRL', MX: 'MXN', AR: 'ARS', CL: 'CLP', CO: 'COP', PE: 'PEN', UY: 'UYU', SA: 'SAR', AE: 'AED', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR', JO: 'JOD', EG: 'EGP', MA: 'MAD', TN: 'TND', IL: 'ILS', TR: 'TRY',
  ZA: 'ZAR', NG: 'NGN', KE: 'KES', GH: 'GHS', CH: 'CHF', LI: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', IS: 'ISK', PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', UA: 'UAH', RU: 'RUB', RS: 'RSD', GE: 'GEL', KZ: 'KZT',
};
/** The money the phone is set to, as its three letters. */
export function codeHere(): string {
  const code = said('phoneMoney');
  if (/^[A-Z]{3}$/.test(code)) return code;
  const place = placeOf();
  return EURO.includes(place) ? 'EUR' : MONEY[place] || 'GBP';
}
const inMoney = (how: 'narrowSymbol' | 'name', n: number): Intl.NumberFormatPart[] => new Intl.NumberFormat('en-GB', { style: 'currency', currency: codeHere(), currencyDisplay: how }).formatToParts(n);
/** The sign an app that counts money starts with: £, $ or €, and everywhere else the phone's own (31 December 2026: Brazil, Japan and Saudi Arabia were shown pounds).
 *  One made of letters (SAR, kr) brings the space that stands between it and the number. */
export function moneyHere(): string {
  const code = codeHere();
  if (/^(USD|CAD|AUD|NZD|SGD|HKD)$/.test(code)) return '$';
  let sign = code;
  try {
    sign = inMoney('narrowSymbol', 1).find((p) => p.type === 'currency')?.value || code;
  } catch {
    /* an old phone, or a currency it does not know: its three letters */
  }
  sign = sign.replace(/[^\p{L}\p{Sc}.]/gu, '') || code;
  return /[\p{L}.]$/u.test(sign) ? sign + '\u00a0' : sign;
}
/** Everything an app is told about their money: the sign, the letters, its name for many of them, and how many places stand after the point (none for yen). */
export function moneyOf(): { sign: string; code: string; name: string; dp: number } {
  const code = codeHere();
  let name = code;
  let dp = 2;
  try {
    name = inMoney('name', 5).find((p) => p.type === 'currency')?.value || code;
    dp = Math.min(2, inMoney('narrowSymbol', 1).find((p) => p.type === 'fraction')?.value.length ?? 0);
  } catch {
    /* the same */
  }
  return { sign: moneyHere(), code, name, dp };
}

// The day a week starts on where the phone lives, and whether a clock there says 14:30 or 2:30 pm. The iPhone app says both (they can be changed in its Settings);
// a web page asks the browser about the country (31 December 2026: outside the United States and Canada it was Monday and 24 hours for everybody).
const SUNDAY = 'US CA MX BR CO PE VE PY HN GT SV NI PA DO PR JM JP KR TW HK MO PH TH ID SG KH LA MM IN PK BD NP IL SA YE ZA ZW KE ET MZ BW'.split(' ');
const TWELVE = 'US CA AU NZ IN PK BD NP LK PH MY KR TW HK EG SA AE KW BH OM QA JO YE MX CO VE HN GT SV NI PA DO PR GH'.split(' ');
export function firstHere(): 0 | 1 {
  const day = said('phoneFirst');
  if (day) return day === '2' ? 1 : 0; // 1 Sunday, 2 Monday, 7 Saturday, which our calendars do not draw: the day after it
  return SUNDAY.includes(placeOf()) ? 0 : 1;
}
export function clockHere(): '12' | '24' {
  const c = said('phoneClock');
  return c === '12' || c === '24' ? c : TWELVE.includes(placeOf()) ? '12' : '24';
}

/** A phone from the United States or Canada: our apps' words on who to call, written for the UK, say 911 and your doctor there (UI.sos in the kit). */
export function callsHere(): '911' | '' {
  const code = said('phonePlace') ? '' : said('phoneMoney'); // (Ecuador counts in dollars too)
  return (code ? /^(USD|CAD)$/.test(code) : ['US', 'CA'].includes(placeOf())) ? '911' : '';
}

/** What an app is told about who to call: '911', 'away' anywhere else outside the UK, where neither country's numbers are right (30 December 2026: Baby and
 *  Pregnancy said 111 and 999 in Australia), and nothing here. */
export const sosHere = (): '911' | 'away' | '' => callsHere() || (abroad() ? 'away' : '');

/** The free line for somebody in despair, and the number for danger, where an official page says them (31 December 2026): France
 *  (sante.gouv.fr, le numéro national de prévention du suicide: free, day and night) and Spain (sanidad.gob.es, Línea 024: the same, and 112 in danger). Anywhere
 *  else no number of ours is shown until one has been checked. */
const LINES: Record<string, { n: string; e: string }> = { FR: { n: '3114', e: '112' }, ES: { n: '024', e: '112' } };
export const lineHere = (): { n: string; e: string } | null => (sosHere() === 'away' ? LINES[placeOf()] || null : null);

/** A phone from the United States itself: Canada shares 911 and 988 with it, and none of its other help lines (30 December 2026). */
export function statesHere(): boolean {
  const code = said('phonePlace') ? '' : said('phoneMoney');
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
  const code = said('phonePlace') ? '' : said('phoneMoney');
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
