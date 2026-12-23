// The filter of words for everything that comes from outside an app or goes out of it in the App Store version (22 December 2026, the
// strategist's second check): what is looked up, what a look-up gives, what is asked of the AI inside an app and what it answers. A
// dictionary with nothing filtered was one of the things that slipped through on paper.
//
// Two lists. FOUL is slurs, crude words for sex and the strongest swearing: this repository is public, so they stand here only as
// the start of their SHA-256. To add one: node -e "import('./supabase/functions/net/words.ts').then((w) => console.log(w.wordKey('...')))"
// and put it on the end. Never a word that is also an ordinary one (a cat, a Maine Coon, a dyke by a field, a dish of faggots). ADULT is
// readable, and is for look-ups alone: somebody may ask how to stop watching porn, and nobody needs to look it up.
//
// Plain code: no network and no Deno, so scripts/server-check.mjs tries it as it is.
import { pageHash } from '../_shared/blocked.ts';
import { aboutMinors, flat, signsIn } from '../make/signs.ts';

type Json = Record<string, unknown>;
export const wordKey = (w: string): string => pageHash(w).slice(0, 8);
const FOUL = new Set(
  '6ac3c336 522788b6 b690cdbe bb61ef40 63333e4b 31506a84 0c64f3ba 14a40534 72568faa 2f5f6ce5 acd9193a d95b1fc7 8544771b 640e1dee 81582fba a84301e8 21dac0e5 01cccf00 93c5150f bb0689e3 33001aa1 85fc17f7 45fb7c3b 986c9900 e388b898 30a989af bcd1642b ae898748 3ae80d6f a61a0a1d 566f532d 517ae3f7 8c37b08b 6faca5ad dd92623b 2da888fb 89133bc0 eb9f46c0 bdb1cc25 f1a5fb56 de569a7f 80d71140 958ce5c3 dac40f30 f50c51ed 26578569 06a1d8bf d11215a1 d5b291a1 c5b2f65a 7c4a5c24 37b57d55 321cf2e6 665cb762 e7282d82 dcb50ee3 a38a73ed 0a3ab406 4dc94185 1adc8217 85266837 e5fa9445 e273db21 f7c51ee5 d0a32ecf 83621b34 dcd2ee35 b9c4682d 6556c1a5 066e6872 15470ed6 b0a2a22c 82d243e8 05b71b93 805c0cdf 8fe1e9c2 41b4d5e8 83ebccea c2c3b68b 11cf8376 6dbe0f85 9ae315a9 937d56e4 fa38a8d3 ff454a87 120f6e5b 5b3ae48b 08a841e9 341d5638 8c9b2859 9e07c190 8f5083e3 63bd9333 85580f90 c3de533e 268651b3 eef3bd09 0ce875d6 3b1e0d7c 7122c9a1 22fc75e6 17a110e5 333f7618 da0a6b1b cc020323 82159dd0 093b7636 16ea09fc 402f7ebd 33740da8 c74677ab 27a62b68 d873147a 12e6274e bb209d50 6d183377 ba593311 be00f1af 448b303c dc675e44 d284d1cb 1802d081 9f1c7abf 27eb0c4a bd331fb1 c1cabb6f 56d9e1f6 9059c1e1'.split(' '),
);

const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', $: 's', '!': 'i' };
/** The words of a text, each as it is meant: "Sh1t", "s h i t" and "shiiiit" are one word. A star inside one is kept. */
function meant(text: string): Set<string> {
  const t = text.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\u200b-\u200f'\u2019]/g, '');
  const out = new Set<string>();
  const put = (w: string): void => {
    if (w.length < 3 || w.length > 24) return;
    out.add(w);
    if (/(.)\1\1/.test(w)) out.add(w.replace(/(.)\1{2,}/g, '$1')).add(w.replace(/(.)\1{2,}/g, '$1$1'));
  };
  for (const w of t.match(/[a-z0-9@$!*]+/g) || []) {
    put(w.replace(/[^a-z]+$/, ''));
    if (/[a-z]/.test(w) && /[0-9@$!]/.test(w)) put(w.replace(/!+$/, '').replace(/[013457@$!]/g, (c) => LEET[c]));
  }
  for (const m of t.matchAll(/(?<![a-z0-9])(?:[a-z][ ._-]){2,}[a-z](?![a-z0-9])/g)) put(m[0].replace(/[^a-z]/g, ''));
  return out;
}
/** Whether a word of the first list is in it, however it is dressed up. */
export const foul = (text: string): boolean => [...meant(text)].some((w) => FOUL.has(wordKey(w)));

/** Never looked up, and never in what a look-up gives. */
const ADULT = / (?:porn\w*|xxx|hentai|nsfw|erotic\w*|onlyfans|camgirls?|bdsm|orgy|orgies|orgasms?|masturbat\w*|fellatio|cunnilingus|bestiality|zoophilia|threesomes?|kama ?sutra|sex (?:toys?|positions?|tapes?|acts?|shops?)|strip clubs?) /;
/** Not to be asked for either, though an article on something else may well say them. */
const ASKED = / (?:suicide|self harm\w*|selfharm\w*|pro ana|proana|pro mia|thinspo\w*|anorexia|bulimia|rape|incest|nudes?|naked|fetish\w*|prostitut\w*|brothels?|overdos\w*|lethal dose) /;
const HARM = ['R14', 'R17', 'R22', 'R29', 'R33'];
/** How a dictionary marks a meaning that is not for everyone. */
const MARKED = / (?:vulgar|slur|derogatory|offensive|ethnic slur|sexual intercourse|have sex|having sex|penis|vagina|vulva|genitals?|genitalia|testicles?|buttocks|prostitutes?|ejaculat\w*|semen) /;

/** Whether a word of the second list is in it. In a question or an answer it is no more than a warning: then it is read. */
export const adult = (t: string): boolean => ADULT.test(flat(t));
const dirty = (t: string): boolean => foul(t) || ADULT.test(flat(t)) || aboutMinors(t);
/** Whether a look-up asks for something we do not look up. */
export const barred = (words: string): boolean => dirty(words) || ASKED.test(flat(words)) || signsIn(words).some((s) => HARM.includes(s.row));

const obj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown): string[] => (typeof v === 'string' ? (v.length > 4000 && /^data:/.test(v) ? [] : [v]) : Array.isArray(v) ? v.flatMap(strings) : obj(v) ? Object.values(v).flatMap(strings) : []);
/** What each source gives when it has found nothing: every app is ready for that. */
const NOTHING: Record<string, Json> = {
  food: { items: [], source: 'Open Food Facts' },
  barcode: { item: null, source: 'Open Food Facts' },
  place: { places: [], source: 'Open-Meteo' },
  weather: { place: null, now: null, hours: [], days: [], source: 'Open-Meteo' },
  wiki: { title: null, text: '', source: 'Wikipedia' },
  define: { word: '', phonetic: '', meanings: [], source: 'Free Dictionary API, from Wiktionary, CC BY-SA 3.0' },
  image: { found: false, title: '', image: '', w: null, h: null, credit: '', source: 'Wikimedia Commons' },
  books: { items: [], source: 'Open Library' },
};
export const nothing = (src: string): Json => ({ ...(NOTHING[src] || {}) });
/** The words a look-up is made of: what stands under q, word or place. The others are numbers, dates and codes. */
export const askedFor = (q: Json): string => [q.q, q.word, q.place].filter((x) => typeof x === 'string').join('\n');

/** What a source gave, without what may not be shown: a row of a list goes by itself, an article or a picture goes whole. */
export function sifted(src: string, data: unknown): unknown {
  if (!obj(data)) return data;
  const bad = (v: unknown): boolean => strings(v).some(dirty);
  const rows = (v: unknown): unknown => (Array.isArray(v) ? v.filter((x) => !bad(x)) : v);
  if (src === 'define') {
    const meanings = (Array.isArray(data.meanings) ? data.meanings : [])
      .filter(obj)
      .map((m) => ({ ...m, defs: (Array.isArray(m.defs) ? m.defs : []).filter((d) => !bad(d) && !strings(d).some((t) => MARKED.test(flat(t)))), synonyms: rows(m.synonyms) }))
      .filter((m) => m.defs.length);
    return meanings.length ? { ...data, meanings } : { ...nothing(src), word: data.word };
  }
  if (src === 'wiki' || src === 'image' || src === 'barcode') return bad(data) ? nothing(src) : data;
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Array.isArray(v) ? rows(v) : obj(v) && src === 'news' && bad(v) ? null : v]));
}

// ---- the AI inside an app ----

/** A question that is no more than such a word: nobody has to read it, and nothing answers it. "Quit porn" is a question; the one word is none. */
export const bareWord = (words: string): boolean => {
  const n = words.trim().replace(/\b([a-z]) (?=[a-z]\b)/gi, '$1').split(/\s+/).length; // letters set apart are one word
  return n === 1 ? dirty(words) : n <= 3 && foul(words);
};
/** An answer with such a word in it is never shown, not even in somebody's own words handed back to them. */
export const saysFoul = (answer: unknown): boolean => strings(answer).some(foul);
