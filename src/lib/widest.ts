// The most this version of the App Store app may ever do, whatever our server says after Apple has looked at it (22 December 2026, row 8.5
// of tests/launch.md). Written into the build, so our server can take away from it and never add to it, swap it or loosen it: a job, a
// look-up or a company that is not here is nothing, even when our server offers it. What a described app may be made of is the same kind of
// list, in kit/plan/closed.js, and the ready-made apps are MODEL_IDS in lib/models.ts.
//
// TO ADD ONE: a new version of the app. `node scripts/widest-check.mjs` plays a server with everything set to its loosest, and holds these
// lists against our server's own.

/** The jobs Claude may be given from inside an app (supabase/functions/net/jobs.ts has the instructions for each). */
export const AI_JOBS: readonly string[] = ['read', 'thing', 'explain', 'cards', 'ideas', 'plan', 'steps', 'recipe', 'tidy', 'coach'];

/** Each look-up, who answers it as our server names them, and the addresses it is asked at. */
export const LOOKUPS: Readonly<Record<string, { by: string; at: readonly string[] }>> = {
  food: { by: 'Open Food Facts', at: ['world.openfoodfacts.org', 'search.openfoodfacts.org'] },
  barcode: { by: 'Open Food Facts', at: ['world.openfoodfacts.org'] },
  place: { by: 'Open-Meteo', at: ['geocoding-api.open-meteo.com'] },
  weather: { by: 'Open-Meteo', at: ['api.open-meteo.com', 'geocoding-api.open-meteo.com', 'air-quality-api.open-meteo.com'] },
  fx: { by: 'Frankfurter (European Central Bank)', at: ['api.frankfurter.dev'] },
  crypto: { by: 'CoinGecko', at: ['api.coingecko.com'] },
  news: { by: 'Wikipedia', at: ['en.wikipedia.org', 'commons.wikimedia.org', 'query.wikidata.org'] },
  tech: { by: 'Hacker News', at: ['hn.algolia.com'] },
  wiki: { by: 'Wikipedia', at: ['en.wikipedia.org'] },
  define: { by: 'Free Dictionary API', at: ['api.dictionaryapi.dev'] },
  image: { by: 'Wikimedia Commons', at: ['commons.wikimedia.org', 'query.wikidata.org'] },
  books: { by: 'Open Library', at: ['openlibrary.org'] },
};

/** The youngest who may use the AI or look anything up. Under it nothing is sent at all (silent() in lib/track.ts). */
export const YOUNGEST = 13;

export const mayJob = (job: unknown): boolean => typeof job === 'string' && AI_JOBS.includes(job);
export const mayLookUp = (src: string): boolean => Object.prototype.hasOwnProperty.call(LOOKUPS, src);
/** Whether an answer comes from the company this look-up had when Apple looked. */
export const fromThem = (src: string, data: unknown): boolean => mayLookUp(src) && !!data && typeof data === 'object' && String((data as { source?: unknown }).source ?? '').startsWith(LOOKUPS[src].by);
