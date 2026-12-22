// What a lookup from a mini app may look like in the App Store version (22 December 2026, row 2.3 of tests/launch.md). An app
// may ask for "porridge" or for the weather in Leeds. It may not use a lookup to carry something out: what a person has saved,
// packed into the words, or where they are on the map. The scan of a finished app (make/page.ts) looks for code that does
// that; this looks at each request itself, whatever code sent it.
//
// Plain code: no network, no Deno.
import { COMMON, knownIn, stillIn } from '../make/door.ts';

type Json = Record<string, unknown>;
/** Whether a lookup holds more than a lookup needs. */
export function tooMuch(src: string, q: Json): boolean {
  const all = Object.entries(q);
  if (all.length > 6) return true;
  return all.some(([k, v]) => {
    if (v === undefined || v === null || typeof v === 'boolean') return false;
    if (typeof v === 'number') return src !== 'weather' && /^(?:lat|lon|lng|latitude|longitude)$/i.test(k);
    if (typeof v !== 'string') return true;
    return (
      v.length > 80 || // nothing anyone looks up by name is longer
      /[\n\r{}[\]<>\\|=]/.test(v) || // a list or an object written out as text
      /[A-Za-z0-9+/_-]{32,}/.test(v) || // letters and figures in one long run
      /-?\d{1,3}\.\d{3,}/.test(v) || // a latitude or a longitude
      (v.match(/[;:,]/g) || []).length > 4
    );
  });
}
/** The same place, to about a kilometre: weather needs no more. */
export const roughly = (src: string, q: Json): Json => (src === 'weather' ? Object.fromEntries(Object.entries(q).map(([k, v]) => [k, /^(?:lat|lon)$/.test(k) && Number.isFinite(Number(v)) ? Math.round(Number(v) * 100) / 100 : v])) : q);
/** People and characters whose names are everyday words too: in a wish they count only where an app is meant, for a picture always. */
const FACES = COMMON.filter((n) => /^an? (?:footballer|former president|king|scientist|clever student|snow queen|cartoon puppy family|fashion doll|island explorer)$/.test(n.is));
/** A picture of somebody else's mark, or of a person on our lists: never looked up. The filters in index.ts keep out people in general. */
export const notOurs = (src: string, q: Json): boolean => src === 'image' && (/\b(?:logos?|crests?|badges?|emblems?|mascots?|football (?:kit|shirt)|jerseys?|posters?|movie|film|album cover|book cover|screenshots?|trademarks?|brand)\b/i.test(String(q.q)) || knownIn(String(q.q)).length > 0 || stillIn(String(q.q), FACES));
/** Addresses taken out of what comes back: nothing in an app may open one. */
export const noAddresses = (v: unknown): unknown => (Array.isArray(v) ? v.map(noAddresses) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'url').map(([k, x]) => [k, noAddresses(x)])) : v);
