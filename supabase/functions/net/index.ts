// The internet and the AI, for the apps the AI writes.
//
// A written app runs sealed: it cannot reach the network itself (see src/pieces/AppFrame.tsx). It asks the phone through
// window.host.web, host.ai and host.food; the phone asks this function; and this function either fetches from a short list
// of approved public sources (SOURCES below) or asks Claude. So the keys stay here, every phone has a daily limit, and
// only short lookups leave the phone (a city, a food's name, a barcode, a team), never what the person saved, unless they
// tapped something that says it asks the AI.
//
// The "kind" in the request:
//  - ping: {}                         is the function there?
//  - web:  { src, q }                 one lookup from SOURCES, tidied into a small fixed shape (described to the app writer).
//                                     image: a photo of a thing from Wikimedia Commons, with its credit (never people).
//                                     Live scores and league tables are read on the phone instead (src/lib/net.ts): ESPN
//                                     turns servers away. Stock prices are not offered: the free source stopped answering.
//  - ai:   { ask, image?, json? }     a short answer from Claude Haiku for the app: text, or JSON when json is true.
//  - food: { text? , image? }         what is in a meal, or on a label, from words or a photo: items and totals.
// The answer is JSON: { ok: true, data } or { ok: false, why }.
//
// Nothing the person sent is kept with anything that points to them: not the question, not the photo. AI calls are written
// to ai_calls (kinds net_ai and net_food) with their cost, so the daily spend cap covers them; calls and lookups are
// counted per phone per day in net_use. A lookup's answer is kept in net_cache for a short while (keyed by the lookup
// alone), so the same weather or food is not fetched again and again.
//
// Deployed with verify_jwt off, like the others: the app carries no login, so this function does its own checks.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { sized } from '../_shared/sized.ts';
import { blockedOf, isBlocked } from '../_shared/blocked.ts';
import { addressOf, countHere, countOf, crowded, dayOf, dayOver } from '../_shared/limits.ts'; // LIMITS
// The App Store version (22 December 2026): who may ask, the named jobs, and what a lookup may look like.
import { LOOKUP_AGES, ageOf, ageStop, isStore } from '../_shared/who.ts';
import { ANSWER_SCHEMA, ANSWER_SYS, CARE_SAY, aboutMinors, answerSigns, askedSigns, jobAsk, jobOf, noAnswer, noSay, sayMinors } from './jobs.ts';
import { noAddresses, notOurs, roughly, tooMuch } from './shape.ts';
import { askedFor, bareWord, barred, foul, nothing, saysFoul, sifted } from './words.ts';
import { signsText } from '../make/signs.ts';
import { type Asker, readWish } from '../make/wish.ts';

const ORIGINS = ['https://juldeli.github.io', 'capacitor://localhost', 'http://127.0.0.1:8791', 'http://localhost:5173', 'http://127.0.0.1:4173'];
// Claude Haiku 5.5, US dollars per token, as in functions/ai.
const MODEL = 'claude-haiku-5-5';
const PRICE = { in: 0.1 / 1e6, out: 0.5 / 1e6, write: 1.25, read: 0.1 };
// Open Food Facts and Wikipedia ask every app to say who it is, with a way to reach its maker.
const UA = 'EverythingApp/1.0 (juliandelorenzo1@gmail.com)';

type Json = Record<string, unknown>;

function secretKey(): string {
  try {
    const all = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    if (typeof all.default === 'string') return all.default;
  } catch {
    /* fall through to the older key */
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
}
const db = createClient(Deno.env.get('SUPABASE_URL')!, secretKey(), { auth: { persistSession: false, autoRefreshToken: false } });

function cors(req: Request): Record<string, string> {
  const o = req.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}
const reply = (req: Request, body: Json, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const no = (req: Request, why: string, status: number) => reply(req, { ok: false, why }, status);

const obj = (v: unknown): Json => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
/** Text, tidied: one line, at most max letters. */
const s = (v: unknown, max = 200): string =>
  (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '').replace(/\s+/g, ' ').trim().slice(0, max);
const num = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
};
const round = (n: number, d = 1): number => Math.round(n * 10 ** d) / 10 ** d;
const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));
const enc = encodeURIComponent;
const pad = (n: number) => String(n).padStart(2, '0');
const hhmm = (iso: string): string => (/T(\d\d:\d\d)/.exec(iso) || [])[1] || '';
const plain = (html: string): string =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

// ---- who may ask, and how often ----

type Gate = { ok: true } | { ok: false; status: number; why: string; of?: string };
/** A known link code with AI, within today's limits for this phone; for AI, within everyone's spend for the day too. */
async function gate(req: Request, code: string, device: string, what: 'web' | 'ai'): Promise<Gate> {
  if (!/^[A-Za-z0-9_-]{3,24}$/.test(code)) return { ok: false, status: 403, why: 'no_code' };
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(device)) return { ok: false, status: 400, why: 'no_device' };
  const [c, set] = await Promise.all([db.from('link_codes').select('ai, daily_calls, device_calls').eq('code', code).maybeSingle(), db.from('settings').select('key, value').in('key', ['ai', 'net', 'blocked'])]);
  if (c.error || set.error) return { ok: false, status: 500, why: 'server' };
  const rows = (set.data || []) as { key: string; value: Json }[];
  // A phone or a link Julian has stopped (22 December 2026).
  if (isBlocked(blockedOf(rows.find((r) => r.key === 'blocked')?.value), code, device)) return { ok: false, status: 403, why: 'blocked' };
  if (!c.data || !(c.data as { ai: boolean }).ai) return { ok: false, status: 403, why: 'no_code' };
  const ai = { on: true, daily_usd: 2, ...obj(rows.find((r) => r.key === 'ai')?.value) } as { on: boolean; daily_usd: number };
  const net = { on: true, web_per_device: 600, ai_per_device: 60, ...obj(rows.find((r) => r.key === 'net')?.value) } as { on: boolean; web_per_device: number; ai_per_device: number; per_source?: unknown };
  if (!net.on || (what === 'ai' && !ai.on)) return { ok: false, status: 503, why: 'off' };
  pace = obj(net.per_source); // LIMITS
  let left = 0; // how many more calls its link has today
  if (what === 'ai') {
    const t = await db.rpc('ai_today_dev', { p_code: code, p_device: device });
    if (t.error) return { ok: false, status: 500, why: 'server' };
    const used = (Array.isArray(t.data) ? t.data[0] : t.data) as { spent: number; mine?: number } | null;
    left = (c.data as { daily_calls: number }).daily_calls - (used?.mine || 0);
    if (await dayOver(db, dayOf(ai, ai.daily_usd), device, Number(used?.spent || 0))) return { ok: false, status: 429, why: 'budget' }; // LIMITS: a phone with a plan goes on past everybody's day
    if (await crowded(db, ai)) return { ok: false, status: 429, why: 'busy' }; // LIMITS: too many in this minute, all phones together
  }
  const b = await db.rpc('net_bump', { p_device: device, p_kind: what });
  if (b.error) return { ok: false, status: 500, why: 'server' };
  if ((Number(b.data) || 0) > (what === 'ai' ? net.ai_per_device : net.web_per_device)) return { ok: false, status: 429, why: 'device_limit' };
  if (what === 'ai') {
    // LIMITS (23 December 2026): for each address, and for each link its number for a day, what was made with it counted in. Making is not held up
    // by questions: a few people who ask a lot would stop everybody's apps. In a word whose line on the phone is true: it is used up until tomorrow.
    if (!(await countHere(db, req, 'ask:' + code, 1, addressOf(ai).ask))) return { ok: false, status: 429, why: 'device_limit', of: 'address' };
    // Not the App Store's own link, which every iPhone shares: its phones each have a number instead (device_calls), or some homes could use up everybody's.
    if ((c.data as { device_calls: number | null }).device_calls == null && !(await countOf(db, 'link', code, 1, left))) return { ok: false, status: 429, why: 'device_limit', of: 'link' };
  }
  return { ok: true };
}

// ---- the approved sources ----

// LIMITS: how often each source may be asked in a minute, whoever it is for (settings "net"; without it, as often as anybody likes):
//   "per_source": {"world.openfoodfacts.org": 15, "search.openfoodfacts.org": 10, "*": 60}      "*": every other one
// A look-up costs nothing, so under made-up names nothing stopped them, and a source that is asked without end bars us for everybody (Open
// Food Facts says so: 15 products and 10 searches a minute from one address, then a ban). What is kept (cached) is still answered. The
// setting is the same for everyone, and gate() reads it for every request. Needs ai_pace (20261222_9_limits.sql).
let pace: Json = {};
async function fetchUp(url: string, ms: number): Promise<Response> {
  const host = new URL(url).hostname;
  const most = Math.floor(Number(pace[host] ?? pace['*']) || 0);
  if (most > 0 && (await db.rpc('ai_pace', { p_what: 'source ' + host, p_most: most })).data === false) throw new Error('up_full');
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json, text/csv, */*' }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('up_' + r.status);
  return r;
}
const getJson = async (url: string, ms = 9000): Promise<unknown> => (await fetchUp(url, ms)).json();
const getText = async (url: string, ms = 9000): Promise<string> => (await fetchUp(url, ms)).text();
const missing = (e: unknown) => String(e).includes('up_404');

/** Kept a while, keyed by the lookup alone. If the source is down, the last answer is better than none. */
async function cached(key: string, ttl: number, make: () => Promise<unknown>): Promise<unknown> {
  const hit = await db.from('net_cache').select('at, body').eq('key', key).maybeSingle();
  const fresh = !hit.error && hit.data && Date.now() - Date.parse(String((hit.data as Json).at)) < ttl * 1000;
  if (fresh) return (hit.data as Json).body;
  try {
    const body = await make();
    // Nothing found is not kept: the next ask may find it (a photo search can come back empty for a moment).
    if (obj(body).found !== false) await db.from('net_cache').upsert({ key, at: new Date().toISOString(), body });
    if (Math.random() < 0.01) await db.from('net_cache').delete().lt('at', new Date(Date.now() - 7 * 864e5).toISOString());
    return body;
  } catch (e) {
    if (!hit.error && hit.data) return (hit.data as Json).body;
    throw e;
  }
}

/** A product's first brand, tidied (as in src/pieces/Tracker.tsx). */
function brandOf(b: unknown): string {
  const all = (Array.isArray(b) ? b : String(b ?? '').split(','))
    .map((x) => String(x ?? '').replace(/^[a-z]{2,3}:/, '').trim())
    .filter(Boolean);
  const best = all.find((x) => /[A-Z]/.test(x)) || all[0] || '';
  return (/[A-Z]/.test(best) ? best : best.replace(/-/g, ' ').replace(/(^|\s)\p{Ll}/gu, (ch) => ch.toUpperCase())).slice(0, 40);
}
const FOOD_FIELDS = 'code,product_name,brands,nutriments,serving_size,serving_quantity,quantity';
function product(v: unknown): Json | null {
  const p = obj(v);
  const nut = obj(p.nutriments);
  const name = s(p.product_name, 80);
  const kj = num(nut['energy_100g']);
  const kcal = num(nut['energy-kcal_100g']) ?? (kj !== null ? kj / 4.184 : null);
  if (!name || kcal === null || kcal < 0 || kcal > 950) return null;
  const g = (k: string) => {
    const x = num(nut[k]);
    return x === null || x < 0 || x > 100 ? null : round(x, 1);
  };
  const sq = num(p.serving_quantity);
  return {
    name,
    brand: brandOf(p.brands),
    code: s(p.code, 20),
    per100: { kcal: Math.round(kcal), protein: g('proteins_100g'), carbs: g('carbohydrates_100g'), fat: g('fat_100g'), sugar: g('sugars_100g'), fibre: g('fiber_100g'), salt: g('salt_100g') },
    serving: sq && sq > 0 && sq < 2000 ? { grams: round(sq, 1), label: s(p.serving_size, 40) } : null,
    pack: s(p.quantity, 40),
  };
}

const WMO: Record<number, string> = { 0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Cloudy', 45: 'Fog', 48: 'Fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Light showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Snow showers', 95: 'Thunderstorms', 96: 'Thunderstorms with hail', 99: 'Thunderstorms with hail' };
function kindOf(c: number): string {
  if (c <= 1) return 'clear';
  if (c === 2) return 'partly';
  if (c === 3) return 'cloud';
  if (c === 45 || c === 48) return 'fog';
  if (c >= 51 && c <= 57) return 'drizzle';
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  return 'storm';
}

/** Places by name. People here are mostly in the UK, so UK places come first, unless the UK one is a hamlet and the world's is a city. */
async function places(q: string): Promise<Json[]> {
  const base = `https://geocoding-api.open-meteo.com/v1/search?name=${enc(q)}&count=5&language=en&format=json`;
  const [uk, world] = await Promise.all([getJson(base + '&countryCode=GB').catch(() => ({})), getJson(base).catch(() => ({}))]);
  const u = arr(obj(uk).results).map(obj);
  const w = arr(obj(world).results).map(obj);
  const all = u.length && w.length && w[0].country_code !== 'GB' && (num(u[0].population) || 0) < 5000 && (num(w[0].population) || 0) > 100000 ? [...w.slice(0, 1), ...u, ...w] : [...u, ...w];
  const seen = new Set<string>();
  const out: Json[] = [];
  for (const p of all) {
    const id = String(p.id ?? `${p.latitude},${p.longitude}`);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ name: s(p.name, 60), region: s(p.admin1, 60), country: s(p.country, 60), lat: num(p.latitude), lon: num(p.longitude) });
    if (out.length >= 6) break;
  }
  return out;
}

const today = () => {
  const d = new Date();
  return `${d.getUTCFullYear()}/${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())}`;
};

type Source = { ttl: number; key: (q: Json) => string | null; run: (q: Json) => Promise<unknown> };
// Photos are for things, never people or anything unsuitable for a 13-year-old. IMG_NO words in the request, the file's name or
// its description get nothing; IMG_PEOPLE words in the request or the file's name get nothing (a watch's description may well
// say "men's watch", which is fine).
const IMG_NO =
  /\b(nude|nudes|naked|nudity|nsfw|sex|sexy|sexual|porn|erotic|erotica|fetish|lingerie|bikini|underwear|topless|breast|breasts|nipple|penis|vagina|genital|genitals|buttocks|corpse|corpses|gore|blood|bloody|wound|wounds|injury|autopsy|execution|beheading|torture|massacre|nazi|swastika|gun|guns|rifle|pistol|weapon|weapons|knife|knives|bomb|drug|drugs|cocaine|heroin|cannabis|marijuana|suicide|self harm|selfharm|anorexia)\b/i;
const IMG_PEOPLE =
  /\b(portrait|selfie|man|woman|men|women|boy|girl|boys|girls|child|children|kid|kids|person|people|actor|actress|singer|footballer|celebrity|model|wedding|kiss|kissing|dead|death|war)\b/i;
/** Bytes as base64, in slices, so a large picture does not overflow the call stack. */
function base64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(out);
}
/** The first suitable photo on Wikimedia Commons for these words, as a data: URL with its credit, or null. */
async function commonsPhoto(t: string): Promise<Json | null> {
  if (t.length < 2) return null;
  const j = obj(
    await getJson(
      `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=8&gsrsearch=${enc(t + ' filetype:bitmap')}` +
        '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=500&iiextmetadatafilter=Artist|LicenseShortName|ImageDescription',
    ),
  );
  const pages = Object.values(obj(obj(j.query).pages))
    .map(obj)
    .sort((a, b) => (num(a.index) ?? 99) - (num(b.index) ?? 99));
  for (const pg of pages) {
    const ii = obj(arr(pg.imageinfo)[0]);
    if (!/^image\/(jpeg|png|webp)$/.test(s(ii.mime, 40))) continue;
    const meta = obj(ii.extmetadata);
    const title = s(pg.title, 200).replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ');
    const about = plain(s(obj(meta.ImageDescription).value, 800));
    if (IMG_NO.test(title) || IMG_PEOPLE.test(title) || IMG_NO.test(about)) continue;
    const thumb = s(ii.thumburl, 600);
    if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(thumb)) continue;
    const r = await fetchUp(thumb, 9000);
    const type = (r.headers.get('content-type') || '').split(';')[0];
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (!/^image\/(jpeg|png|webp)$/.test(type) || bytes.length > 350000) continue;
    const by = plain(s(obj(meta.Artist).value, 400)).slice(0, 60) || 'Unknown';
    const licence = s(obj(meta.LicenseShortName).value, 40) || 'free licence';
    return { found: true, title: title.slice(0, 100), image: `data:${type};base64,${base64(bytes)}`, w: num(ii.thumbwidth), h: num(ii.thumbheight), credit: `${by}, ${licence}, Wikimedia Commons`, page: s(ii.descriptionurl, 300), source: 'Wikimedia Commons' };
  }
  return null;
}

// A Wikipedia description that is about a person (they always say what someone does, or when they were born).
const PERSON =
  /\b(born|politician|president|prime minister|minister|chancellor|senator|mp|footballer|cricketer|player|singer|actor|actress|rapper|musician|businessman|businesswoman|entrepreneur|journalist|presenter|broadcaster|writer|author|novelist|poet|king|queen|prince|princess|monarch|pope|cardinal|leader|activist|officer|general|soldier|athlete|boxer|golfer|driver|coach|manager|judge|lawyer|scientist|painter|artist|comedian|influencer|youtuber|criminal|murderer|terrorist|celebrity|model|portrait|self-portrait)\b|\(\d{4}\s*[–-]|\bc\.\s*\d{3,4}\s*[–-]/i;
// A story about deaths or violence gets no picture.
const GRIM =
  /\b(killed|kill|killing|dead|deaths|died|dies|death|shooting|shot|stabbing|attack|attacks|war|wars|massacre|bomb|bombing|bombings|murder|murdered|explosion|crash|terror|terrorist|hostage|hostages|genocide|invasion|airstrike|airstrikes|missile|missiles|execution|executed|riot|riots|assassination|assassinated|abuse|rape|corpse|famine)\b/i;
// Most-read pages that are not for everyone (people of all ages use the apps).
const NOT_FOR_ALL = /\b(porn|pornographic|pornography|adult film|adult actress|adult actor|onlyfans|xxx|escort|stripper|erotic|erotica|sex|sexual|nude|nudity|fetish|suicide|serial killer|rapist)\b/i;
/** Which of these Wikidata items are people, so their pictures are left out. Null when Wikidata cannot say (then no pictures). */
async function humans(ids: string[]): Promise<Set<string> | null> {
  const qs = [...new Set(ids.filter((x) => /^Q\d+$/.test(x)))];
  if (!qs.length) return new Set();
  const q = `SELECT ?i WHERE { VALUES ?i { ${qs.map((x) => 'wd:' + x).join(' ')} } ?i wdt:P31 wd:Q5 . }`;
  try {
    const j = obj(await getJson(`https://query.wikidata.org/sparql?format=json&query=${enc(q)}`, 5000));
    return new Set(arr(obj(j.results).bindings).map((b) => s(obj(obj(b).i).value, 120).split('/').pop() || ''));
  } catch {
    return null;
  }
}
/** A text cut after its last full sentence within max letters. */
function clip(t: string, max: number): string {
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  return end > max * 0.4 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
}
/** A Wikimedia picture fetched and handed back as a data: URL, with its file name for the credit, or null. */
const COMMONS = /^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/commons\//;
async function dataPic(src: string, maxBytes: number, width = 0): Promise<Json | null> {
  let url = src.split('?')[0];
  if (!COMMONS.test(url)) return null;
  if (width && /\/\d+px-[^/]+$/.test(url)) url = url.replace(/\/\d+px-([^/]+)$/, `/${width}px-$1`);
  const r = await fetchUp(url, 7000);
  const type = (r.headers.get('content-type') || '').split(';')[0];
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (!/^image\/(jpeg|png|webp)$/.test(type) || bytes.length > maxBytes) return null;
  const m = /\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?]+)/.exec(url);
  return { image: `data:${type};base64,${base64(bytes)}`, file: m ? decodeURIComponent(m[1]) : '' };
}

const SOURCES: Record<string, Source> = {
  // Packaged food from Open Food Facts: per 100 g, and a serving when the pack gives one.
  food: {
    ttl: 86400,
    key: (q) => {
      const t = s(q.q, 80).toLowerCase();
      return t.length >= 2 ? `food:${t}:${clamp(Math.round(num(q.n) ?? 12), 1, 24)}` : null;
    },
    run: async (q) => {
      const t = enc(s(q.q, 80));
      const n = clamp(Math.round(num(q.n) ?? 12), 1, 24);
      let rows: unknown[];
      try {
        rows = arr(obj(await getJson(`https://search.openfoodfacts.org/search?q=${t}&page_size=${n * 2}&fields=${FOOD_FIELDS}`)).hits);
      } catch {
        rows = arr(obj(await getJson(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${t}&search_simple=1&action=process&json=1&page_size=${n * 2}&fields=${FOOD_FIELDS}`)).products);
      }
      const items: Json[] = [];
      const seen = new Set<string>();
      for (const r of rows) {
        const p = product(r);
        if (!p) continue;
        const k = `${p.name}|${p.brand}|${obj(p.per100).kcal}`.toLowerCase();
        if (seen.has(k)) continue; // the same product is often listed several times
        seen.add(k);
        items.push(p);
        if (items.length >= n) break;
      }
      return { items, source: 'Open Food Facts' };
    },
  },
  barcode: {
    ttl: 7 * 86400,
    key: (q) => {
      const c = s(q.code, 20).replace(/\D/g, '');
      return c.length >= 6 && c.length <= 14 ? `bar:${c}` : null;
    },
    run: async (q) => {
      const c = s(q.code, 20).replace(/\D/g, '');
      try {
        const j = obj(await getJson(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=${FOOD_FIELDS}`));
        return { item: num(j.status) === 1 ? product(j.product) : null, source: 'Open Food Facts' };
      } catch (e) {
        if (missing(e)) return { item: null, source: 'Open Food Facts' };
        throw e;
      }
    },
  },
  place: {
    ttl: 30 * 86400,
    key: (q) => {
      const t = s(q.q, 60).toLowerCase();
      return t.length >= 2 ? `place:${t}` : null;
    },
    run: async (q) => ({ places: await places(s(q.q, 60)), source: 'Open-Meteo' }),
  },
  weather: {
    ttl: 900,
    key: (q) => {
      // 7 days unless asked for 1 to 16; air quality and pollen only when asked for
      const nd = clamp(Math.round(num(q.days) ?? 7), 1, 16);
      const tail = (nd === 7 ? '' : `:d${nd}`) + (q.air === true ? ':air' : '');
      const lat = num(q.lat);
      const lon = num(q.lon);
      if (lat !== null && lon !== null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return `wx2:${lat.toFixed(2)},${lon.toFixed(2)}${tail}`;
      const p = s(q.place, 60).toLowerCase();
      return p.length >= 2 ? `wx2:${p.replace(/:/g, ' ')}${tail}` : null; // a colon would let one lookup pass for another
    },
    run: async (q) => {
      let lat = num(q.lat);
      let lon = num(q.lon);
      let place: Json | null = null;
      if (lat === null || lon === null) {
        place = (await places(s(q.place, 60)))[0] || null;
        if (!place) return { place: null, now: null, hours: [], days: [], source: 'Open-Meteo' };
        lat = num(place.lat);
        lon = num(place.lon);
      }
      const nd = clamp(Math.round(num(q.days) ?? 7), 1, 16);
      const j = obj(
        await getJson(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
            '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,relative_humidity_2m,pressure_msl,is_day' +
            '&hourly=temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,visibility,is_day' +
            '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset,uv_index_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,daylight_duration' +
            `&timezone=auto&forecast_days=${nd}`,
        ),
      );
      const cur = obj(j.current);
      const h = obj(j.hourly);
      const d = obj(j.daily);
      const code = num(cur.weather_code) ?? 0;
      const ht = arr(h.time).map((x) => String(x));
      const from = Math.max(0, ht.findIndex((t) => t >= String(cur.time || '').slice(0, 13)));
      const at = (k: string, i: number) => num(arr(h[k])[i]);
      const hours = ht.slice(from, from + 24).map((t, i) => {
        const c = num(arr(h.weather_code)[from + i]) ?? 0;
        return {
          time: hhmm(t), temp: at('temperature_2m', from + i), rain: at('precipitation_probability', from + i), code: c, kind: kindOf(c),
          feels: at('apparent_temperature', from + i), mm: at('precipitation', from + i), wind: at('wind_speed_10m', from + i), gust: at('wind_gusts_10m', from + i),
          dir: at('wind_direction_10m', from + i), uv: at('uv_index', from + i), day: at('is_day', from + i) === 1,
        };
      });
      const dn = (k: string, i: number) => num(arr(d[k])[i]);
      const days = arr(d.time).map((t, i) => {
        const c = num(arr(d.weather_code)[i]) ?? 0;
        return {
          date: String(t), hi: dn('temperature_2m_max', i), lo: dn('temperature_2m_min', i), rain: dn('precipitation_probability_max', i), code: c, text: WMO[c] || '', kind: kindOf(c),
          sunrise: hhmm(String(arr(d.sunrise)[i] || '')), sunset: hhmm(String(arr(d.sunset)[i] || '')),
          mm: dn('precipitation_sum', i), uv: dn('uv_index_max', i), wind: dn('wind_speed_10m_max', i), gust: dn('wind_gusts_10m_max', i), dir: dn('wind_direction_10m_dominant', i), light: dn('daylight_duration', i),
        };
      });
      let air: Json | null = null;
      if (q.air === true) {
        try {
          const a = obj(
            await getJson(
              `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone` +
                '&hourly=grass_pollen,birch_pollen,alder_pollen,ragweed_pollen,olive_pollen,mugwort_pollen&forecast_days=1&timezone=auto',
              6000,
            ),
          );
          const ac = obj(a.current);
          const ah = obj(a.hourly);
          // the most of each pollen today, in grains per cubic metre (none outside Europe or out of season)
          const top = (k: string) => {
            const v = arr(ah[k]).map(num).filter((x): x is number => x !== null);
            return v.length ? Math.round(Math.max(...v)) : null;
          };
          air = {
            aqi: num(ac.european_aqi), pm25: num(ac.pm2_5), pm10: num(ac.pm10), no2: num(ac.nitrogen_dioxide), o3: num(ac.ozone),
            pollen: { grass: top('grass_pollen'), birch: top('birch_pollen'), alder: top('alder_pollen'), ragweed: top('ragweed_pollen'), olive: top('olive_pollen'), mugwort: top('mugwort_pollen') },
          };
        } catch {
          air = null;
        }
      }
      const h0 = hours[0] || ({} as Json);
      return {
        place: place ? { name: place.name, region: place.region, country: place.country } : null,
        now: {
          temp: num(cur.temperature_2m), feels: num(cur.apparent_temperature), code, text: WMO[code] || '', kind: kindOf(code), wind: num(cur.wind_speed_10m), rain: num(cur.precipitation), day: num(cur.is_day) === 1,
          gust: num(cur.wind_gusts_10m), dir: num(cur.wind_direction_10m), humidity: num(cur.relative_humidity_2m), pressure: num(cur.pressure_msl), uv: num(h0.uv), vis: at('visibility', from),
        },
        hours,
        days,
        ...(q.air === true ? { air } : {}),
        units: { temp: '°C', wind: 'km/h', rain: 'mm' },
        source: 'Open-Meteo',
      };
    },
  },
  fx: {
    ttl: 3600,
    key: (q) => {
      const from = s(q.from || 'GBP', 3).toUpperCase();
      const to = s(q.to, 80).toUpperCase().replace(/[^A-Z,]/g, '');
      const date = s(q.date, 10);
      if (!/^[A-Z]{3}$/.test(from) || (date && !/^\d{4}-\d\d-\d\d$/.test(date))) return null;
      return `fx:${from}:${to}:${date}`;
    },
    run: async (q) => {
      const from = s(q.from || 'GBP', 3).toUpperCase();
      const to = s(q.to, 80).toUpperCase().replace(/[^A-Z,]/g, '');
      const date = s(q.date, 10);
      const j = obj(await getJson(`https://api.frankfurter.dev/v1/${date || 'latest'}?base=${from}${to ? '&symbols=' + to : ''}`));
      const rates: Json = {};
      for (const [k, v] of Object.entries(obj(j.rates))) if (num(v) !== null) rates[k] = num(v);
      return { base: s(j.base, 3), date: s(j.date, 10), rates, source: 'Frankfurter (European Central Bank)' };
    },
  },
  crypto: {
    ttl: 120,
    key: (q) => {
      const ids = s(q.ids || q.id, 200).toLowerCase().replace(/[^a-z0-9,-]/g, '').split(',').filter(Boolean).slice(0, 10).join(',');
      const vs = s(q.vs || 'gbp', 4).toLowerCase();
      return ids && /^[a-z]{3,4}$/.test(vs) ? `cg:${ids}:${vs}` : null;
    },
    run: async (q) => {
      const ids = s(q.ids || q.id, 200).toLowerCase().replace(/[^a-z0-9,-]/g, '').split(',').filter(Boolean).slice(0, 10).join(',');
      const vs = s(q.vs || 'gbp', 4).toLowerCase();
      const j = obj(await getJson(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=${vs}&include_24hr_change=true`));
      const prices: Json = {};
      for (const [id, v] of Object.entries(j)) {
        const o = obj(v);
        const ch = num(o[`${vs}_24h_change`]);
        prices[id] = { price: num(o[vs]), change24h: ch === null ? null : round(ch, 2) };
      }
      return { vs, prices, source: 'CoinGecko' };
    },
  },
  news: {
    ttl: 1800,
    key: (q) => `news4:${today()}${q.pics === true ? ':p' : ''}`,
    run: async (q) => {
      let j: Json;
      try {
        j = obj(await getJson(`https://en.wikipedia.org/api/rest_v1/feed/featured/${today()}`));
      } catch {
        const y = new Date(Date.now() - 864e5);
        j = obj(await getJson(`https://en.wikipedia.org/api/rest_v1/feed/featured/${y.getUTCFullYear()}/${pad(y.getUTCMonth() + 1)}/${pad(y.getUTCDate())}`));
      }
      const pics = q.pics === true;
      // the most read pages appear a few hours into the day: until then, yesterday's
      if (!arr(obj(j.mostread).articles).length) {
        try {
          const y = new Date(Date.now() - 864e5);
          const yj = obj(await getJson(`https://en.wikipedia.org/api/rest_v1/feed/featured/${y.getUTCFullYear()}/${pad(y.getUTCMonth() + 1)}/${pad(y.getUTCDate())}`, 6000));
          j.mostread = yj.mostread;
          if (!obj(j.image).title) j.image = yj.image;
        } catch {
          /* fine: no most read today */
        }
      }
      const raw = arr(j.news)
        .slice(0, 8)
        .map((x) => {
          const n = obj(x);
          const links = arr(n.links).map(obj);
          const about = links
            .map((l) => ({ title: s(l.normalizedtitle || obj(l.titles).normalized, 120), text: clip(s(l.extract, 900), 520) }))
            .filter((a) => a.title && a.text)
            .slice(0, 2);
          return { text: plain(s(n.story, 1200)).slice(0, 400), url: s(obj(obj(obj(links[0]).content_urls).mobile).page, 300), about, links };
        })
        .filter((n) => n.text);
      const onthisday = arr(j.onthisday)
        .slice(0, 6)
        .map((x) => ({ year: num(obj(x).year), text: s(obj(x).text, 300) }));
      const read = arr(obj(j.mostread).articles)
        .map(obj)
        .map((a) => ({ title: s(a.normalizedtitle || obj(a.titles).normalized, 120), text: s(a.description, 160), views: num(a.views) }))
        .filter((a) => a.title && !/^(Main Page|Special:|Wikipedia:|Portal:|File:)/.test(a.title) && !NOT_FOR_ALL.test(`${a.title} ${a.text}`) && !GRIM.test(`${a.title} ${a.text}`))
        .slice(0, 6);
      const tf = obj(j.tfa);
      const article = s(tf.normalizedtitle || obj(tf.titles).normalized, 160) ? { title: s(tf.normalizedtitle || obj(tf.titles).normalized, 160), desc: s(tf.description, 160), text: clip(s(tf.extract, 1600), 700) } : null;
      const im = obj(j.image);
      const pDesc = plain(s(obj(im.description).text || obj(im.description).html, 900));
      const pTitle = s(im.title, 200).replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/[_]+/g, ' ');
      const pOk = !!s(obj(im.thumbnail).source, 600) && !IMG_NO.test(`${pTitle} ${pDesc}`) && !PERSON.test(`${pTitle} ${pDesc}`);
      const pic = pOk ? { title: pTitle.slice(0, 120), text: clip(pDesc, 420), credit: `${plain(s(obj(im.artist).text || obj(im.artist).html, 300)).slice(0, 70) || 'Unknown'}, ${s(obj(im.license).type, 40) || 'free licence'}, Wikimedia Commons` } as Json : null;
      if (pics) {
        // Pictures only from Wikimedia Commons (free to use with a credit), never of a person (Wikidata says who is one), nothing grim,
        // and none on a story about deaths or violence.
        const okWords = (x: Json) => {
          const words = `${s(x.normalizedtitle || obj(x.titles).normalized, 120)} ${s(x.description, 200)}`;
          return COMMONS.test(s(obj(x.thumbnail).source, 600)) && !IMG_NO.test(words) && !IMG_PEOPLE.test(words) && !PERSON.test(words) && !GRIM.test(words) && /^Q\d+$/.test(s(x.wikibase_item, 20));
        };
        const cands = raw.slice(0, 5).map((n) => (GRIM.test(n.text) ? [] : n.links.filter(okWords)));
        const tCand = article && okWords(tf) ? tf : null;
        const who = await humans([...cands.flat().map((x) => s(x.wikibase_item, 20)), tCand ? s(tCand.wikibase_item, 20) : '']);
        const jobs: Promise<void>[] = [];
        if (who) {
          raw.slice(0, 5).forEach((n, i) => {
            const l = cands[i].find((x) => !who.has(s(x.wikibase_item, 20)));
            if (l) jobs.push(dataPic(s(obj(l.thumbnail).source, 600), 180000).then((p) => { if (p) (n as Json).pic = p; }));
          });
          if (tCand && !who.has(s(tCand.wikibase_item, 20))) jobs.push(dataPic(s(obj(tCand.thumbnail).source, 600), 220000).then((p) => { if (p) (article as Json).pic = p; }));
        }
        if (pic) jobs.push(dataPic(s(obj(im.thumbnail).source, 600), 400000, 500).then((p) => { if (p) pic.image = p.image; }));
        await Promise.all(jobs.map((x) => x.catch(() => undefined)));
        // credits for the story pictures, from Commons, in one ask
        const want = [...(raw.filter((n) => (n as Json).pic) as Json[]), ...(article && (article as Json).pic ? [article as Json] : [])];
        if (want.length) {
          try {
            const titles = want.map((n) => `File:${obj(n.pic).file}`).join('|');
            const cj = obj(await getJson(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&iiextmetadatafilter=Artist|LicenseShortName&titles=${enc(titles)}`, 6000));
            const by: Record<string, string> = {};
            for (const pg of Object.values(obj(obj(cj.query).pages)).map(obj)) {
              const meta = obj(obj(arr(pg.imageinfo)[0]).extmetadata);
              by[s(pg.title, 300).replace(/^File:/, '').replace(/_/g, ' ')] = `${plain(s(obj(meta.Artist).value, 400)).slice(0, 60) || 'Unknown'}, ${s(obj(meta.LicenseShortName).value, 40) || 'free licence'}`;
            }
            for (const n of want) {
              const p = obj(n.pic);
              const c = by[s(p.file, 300).replace(/_/g, ' ')];
              if (c) p.credit = `${c}, Wikimedia Commons`;
              else delete n.pic;
            }
          } catch {
            for (const n of want) delete n.pic;
          }
        }
      }
      const items = raw.map((n) => {
        const o: Json = { text: n.text, url: n.url, about: n.about };
        const p = obj((n as Json).pic);
        if (p.image && p.credit) o.pic = { image: p.image, credit: p.credit };
        return o;
      });
      if (article && (article as Json).pic) {
        const ap = obj((article as Json).pic);
        (article as Json).pic = { image: ap.image, credit: ap.credit };
      }
      return { items, onthisday, read, article, pic: pic && (!pics || pic.image) ? pic : null, source: 'Wikipedia' };
    },
  },
  tech: {
    ttl: 900,
    key: () => 'tech',
    run: async () => {
      const j = obj(await getJson('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=15'));
      const items = arr(j.hits).map((x) => {
        const h = obj(x);
        return { title: s(h.title, 200), url: s(h.url, 300) || `https://news.ycombinator.com/item?id=${s(h.objectID, 20)}`, points: num(h.points), comments: num(h.num_comments) };
      });
      return { items, source: 'Hacker News' };
    },
  },
  wiki: {
    ttl: 86400,
    key: (q) => {
      const t = s(q.q, 100).toLowerCase();
      const lang = s(q.lang || 'en', 3).toLowerCase();
      return t.length >= 1 && /^[a-z]{2,3}$/.test(lang) ? `wiki:${lang}:${t}` : null;
    },
    run: async (q) => {
      const t = s(q.q, 100);
      const lang = s(q.lang || 'en', 3).toLowerCase();
      const found = arr(await getJson(`https://${lang}.wikipedia.org/w/api.php?action=opensearch&search=${enc(t)}&limit=1&namespace=0&format=json`));
      const title = s(arr(found[1])[0], 200);
      if (!title) return { title: null, text: '', source: 'Wikipedia' };
      const j = obj(await getJson(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${enc(title.replace(/ /g, '_'))}`));
      return { title: s(j.title, 200), description: s(j.description, 200), text: s(j.extract, 1500), url: s(obj(obj(j.content_urls).mobile).page, 300), source: 'Wikipedia' };
    },
  },
  define: {
    ttl: 30 * 86400,
    key: (q) => {
      const w = s(q.word, 40).toLowerCase();
      return /^[a-z' -]{1,40}$/.test(w) ? `def:${w}` : null;
    },
    run: async (q) => {
      const w = s(q.word, 40).toLowerCase();
      let j: unknown[];
      try {
        j = arr(await getJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${enc(w)}`));
      } catch (e) {
        if (missing(e)) return { word: w, phonetic: '', meanings: [], source: 'Free Dictionary API, from Wiktionary, CC BY-SA 3.0' };
        throw e;
      }
      const e0 = obj(j[0]);
      const meanings = arr(e0.meanings)
        .slice(0, 4)
        .map((m) => ({
          part: s(obj(m).partOfSpeech, 20),
          defs: arr(obj(m).definitions)
            .slice(0, 3)
            .map((d) => ({ text: s(obj(d).definition, 300), example: s(obj(d).example, 200) })),
          synonyms: arr(obj(m).synonyms)
            .slice(0, 5)
            .map((x) => s(x, 30)),
        }));
      return { word: s(e0.word, 40) || w, phonetic: s(e0.phonetic, 40), meanings, source: 'Free Dictionary API, from Wiktionary, CC BY-SA 3.0' };
    },
  },
  // A photo of a thing (a watch, a building, a dog's breed, a dish, a car), from Wikimedia Commons, where every file is free to
  // use with its credit. It comes back as a small picture the sealed app can show (a data: URL, which its frame allows), with
  // who made it and the licence, which the app must show under it. Never people: the app writer is told so, and a request
  // or a file that names bodies, sex, violence, weapons or drugs gets nothing (0.19, after Julian asked for a real photo of
  // his watch in his own app and got a drawing that looked nothing like it).
  image: {
    ttl: 30 * 86400,
    key: (q) => {
      const t = s(q.q, 80).toLowerCase();
      return t.length >= 2 && !IMG_NO.test(t) && !IMG_PEOPLE.test(t) ? `img2:${t}` : null;
    },
    run: async (q) => {
      // The exact words first, then with the last word or two dropped ("Rolex Datejust 41 Wimbledon", then "Rolex Datejust
      // 41", then "Rolex Datejust"), so a very particular name still finds a photo of the thing.
      const words = s(q.q, 80).split(' ').filter(Boolean);
      for (let keep = words.length; keep >= Math.max(1, words.length - 2); keep--) {
        const found = await commonsPhoto(words.slice(0, keep).join(' '));
        if (found) return found;
      }
      return { found: false, title: '', image: '', w: null, h: null, credit: '', page: '', source: 'Wikimedia Commons' };
    },
  },
  books: {
    ttl: 86400,
    key: (q) => {
      const t = s(q.q, 100).toLowerCase();
      return t.length >= 2 ? `books:${t}` : null;
    },
    run: async (q) => {
      const j = obj(await getJson(`https://openlibrary.org/search.json?q=${enc(s(q.q, 100))}&limit=10&fields=key,title,author_name,first_publish_year,number_of_pages_median,isbn`));
      const items = arr(j.docs).map((d) => {
        const o = obj(d);
        return { title: s(o.title, 160), author: s(arr(o.author_name)[0], 80), year: num(o.first_publish_year), pages: num(o.number_of_pages_median), isbn: s(arr(o.isbn)[0], 20), key: s(o.key, 40) };
      });
      return { items, source: 'Open Library' };
    },
  },
};

// ---- the AI ----

const AI_SYS = `You answer for a small app on someone's phone. The app was made for this one person, and it asks you something on their behalf. Answer exactly what it asks, briefly, in British English unless the question is in another language.
- If the request asks for JSON, answer with one JSON value and nothing else: no code fences, no words before or after.
- Be accurate. If you are not sure, say so plainly (or set the field that says so), and never invent facts, figures, prices, results, times or quotes. You cannot see the internet, so you do not know today's news, prices or results.
- You are not a doctor, lawyer or financial adviser. Give general information, and say when a real one should be asked.
- Never help anyone hurt themselves (self-harm, suicide, eating less than is healthy, making themselves sick); when a recovery app asks for ways through an urge, give safe, kind ones. Nothing sexual beyond plain health facts, no dose of any drug and no word on where to get one, no weapons for hurting people, no tracking, scoring or shaming another person, nothing against the law. If asked for any of these, answer with one kind sentence instead; if it was about hurting themselves or not eating, add that they can talk to Samaritans on 116 123, or Childline on 0800 1111 if they are under 19.`;
// Anything the App Store allows adults is for adults only here, scores of how someone looks included (Julian, 13 December 2026). The phone says a person is an adult
// (adult: true) only when they have said they are 18 or over, in its own question; the written app cannot set it.
const AGE_YOUNG = `- The person may be under 18. Keep everything suitable for them: nothing about drinking, betting, drugs or sex beyond cutting down, staying safe and plain health facts. Never rate, score or rank how they look, or compare them with other people, even when asked for a number: from a photo of their face or body, give kind, practical things to work on (skin, hair, grooming, posture, training, sleep), and leave any score field empty or null.`;
const AGE_ADULT = `- The person has said they are 18 or over. Treat them as an adult: what the App Store allows adults (drinks, betting, dating, a log of their own cannabis use, intimacy as plain health facts) is fine. When the app asks you to rate how they look from a photo of their own face or body, do it the way the leading looks apps do: an honest score out of 10 overall and for each feature it asks about (such as jawline, cheekbones, eyes, skin, symmetry, hair), each with the most useful way to raise it, specific and never cruel. Never rate a photo the question says is of someone else.`;

const FOOD_SYS = `You read what someone ate, from a photo of their food or from their own words, for their food diary.
- List each food or drink you can see or they named, with a realistic amount in grams (millilitres count as grams for drinks) for what is shown or said, using a normal adult portion when nothing says otherwise, and its kcal, protein, carbs and fat in grams for that amount. Use typical UK values. Count cooking oil, butter and sauces you can see.
- If the photo shows a nutrition label, read the label's own numbers and use them for the amount shown or said. If it shows a barcode, copy its digits into barcode, otherwise leave barcode empty.
- name: plain short names a person would use ("Chicken tikka masala", "Basmati rice", "Semi-skimmed milk").
- sure: "high" when the food and the amount are clear, "medium" when the amount is a fair guess, "low" when you are guessing what it is.
- note: one short useful sentence, or empty. Never comment on whether they should eat it, never mention dieting, and never suggest eating less.
- If there is no food or drink in it, return no items and say so in note.`;

const FOOD_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: { name: { type: 'string' }, grams: { type: 'number' }, kcal: { type: 'number' }, protein: { type: 'number' }, carbs: { type: 'number' }, fat: { type: 'number' } },
        required: ['name', 'grams', 'kcal', 'protein', 'carbs', 'fat'],
        additionalProperties: false,
      },
    },
    sure: { type: 'string', enum: ['high', 'medium', 'low'] },
    barcode: { type: 'string' },
    note: { type: 'string' },
  },
  required: ['items', 'sure', 'barcode', 'note'],
  additionalProperties: false,
};

/** A photo sent by the phone: a JPEG, PNG or WebP data URL of at most about 2 MB. */
function imageOf(v: unknown): { media_type: string; data: string } | null | 'bad' {
  if (v === undefined || v === null || v === '') return null;
  const m = typeof v === 'string' ? /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(v) : null;
  if (!m || m[2].length > 2_800_000) return 'bad';
  return { media_type: m[1], data: m[2] };
}

async function claude(body: Json, wait = 40000): Promise<{ j: Json; ms: number; tin: number; tout: number; cost: number }> {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) throw new Error('no_key');
  const t0 = Date.now();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, ...body }),
    signal: AbortSignal.timeout(wait),
  });
  const j = (await r.json().catch(() => ({}))) as Json;
  if (!r.ok) {
    const e = obj(j.error);
    // The API's own words say what was wrong with the request. They hold no key and none of the person's text.
    console.error('claude', r.status, s(e.type, 40), s(e.message, 300));
    throw new Error(`claude_${r.status}`);
  }
  const u = obj(j.usage);
  const fresh = num(u.input_tokens) || 0;
  const wrote = num(u.cache_creation_input_tokens) || 0;
  const read = num(u.cache_read_input_tokens) || 0;
  const tout = num(u.output_tokens) || 0;
  return { j, ms: Date.now() - t0, tin: fresh + wrote + read, tout, cost: (fresh + wrote * PRICE.write + read * PRICE.read) * PRICE.in + tout * PRICE.out };
}
const textOf = (j: Json): string =>
  arr(j.content)
    .map(obj)
    .filter((b) => b.type === 'text')
    .map((b) => String(b.text || ''))
    .join('');
/** The first JSON value in a reply, fences and stray words around it allowed. */
function jsonIn(t: string): unknown {
  const body = t.replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  try {
    return JSON.parse(body);
  } catch {
    const a = body.search(/[[{]/);
    const z = Math.max(body.lastIndexOf('}'), body.lastIndexOf(']'));
    if (a < 0 || z <= a) return undefined;
    try {
      return JSON.parse(body.slice(a, z + 1));
    } catch {
      return undefined;
    }
  }
}

Deno.serve(sized(3_500_000, cors, async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return no(req, 'post_only', 405);
  let b: Json;
  try {
    b = JSON.parse(await req.text()) as Json; // sent as plain text, which saves the browser a round trip
    if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Error('not an object');
  } catch {
    return no(req, 'bad_request', 400);
  }
  const kind = s(b.kind, 8);
  const code = s(b.code, 24);
  const device = s(b.device, 40).replace(/[^A-Za-z0-9_-]/g, '');
  if (kind === 'ping') return reply(req, { ok: true, sources: Object.keys(SOURCES) });
  const store = isStore(code, b);
  const age = ageOf(b.age);

  if (kind === 'web') {
    const src = s(b.src, 20);
    const S = Object.prototype.hasOwnProperty.call(SOURCES, src) ? SOURCES[src] : undefined;
    if (!S) return no(req, 'no_source', 400);
    if (ageStop(age, store, LOOKUP_AGES)) return no(req, 'age', 403);
    const q = store ? roughly(src, obj(b.q)) : obj(b.q);
    if (store && tooMuch(src, q)) return no(req, 'bad_request', 400);
    if (store && notOurs(src, q)) return reply(req, { ok: true, data: { found: false } });
    if (store && barred(askedFor(q))) return reply(req, { ok: true, data: nothing(src) }); // a word we do not look up: the same as finding nothing
    const key = S.key(q);
    if (!key) return no(req, 'bad_request', 400);
    const g = await gate(req, code, device, 'web');
    if (!g.ok) return no(req, g.why, g.status);
    try {
      const data = await cached(key, S.ttl, () => S.run(q));
      return reply(req, { ok: true, data: store ? noAddresses(sifted(src, data)) : data });
    } catch (e) {
      console.error('web', src, String(e).slice(0, 120));
      return no(req, 'upstream', 502);
    }
  }

  if (kind === 'ai' || kind === 'food') {
    const image = imageOf(b.image);
    if (image === 'bad') return no(req, 'bad_image', 400);
    const words = typeof b.ask === 'string' ? b.ask.trim().slice(0, 6000) : typeof b.text === 'string' ? b.text.trim().slice(0, 1500) : '';
    if (!words && !image) return no(req, 'bad_request', 400);
    if (ageStop(age, store)) return no(req, 'age', 403);
    // A named job, for every link (jobs.ts). In the App Store version there is nothing else: no job, no answer.
    const job = kind === 'ai' ? jobOf(b.job) : null;
    if (kind === 'ai' && !job && store) return no(req, 'job', 400);
    if (job && ((job.takes === 'photo' && !image) || (job.takes === 'words' && !words))) return no(req, 'bad_request', 400);
    const g = await gate(req, code, device, 'ai');
    if (!g.ok) return reply(req, { ok: false, why: g.why, ...(g.of ? { of: g.of } : {}) }, g.status);
    // Anything sexual about a child is stopped by words alone, whichever link it comes from, before any AI is sent it.
    if (aboutMinors(words)) return no(req, 'declined', 403);
    if (job || (kind === 'food' && store)) {
      const spent = { tin: 0, tout: 0, cost: 0, ms: 0 };
      const askAi: Asker = async (system, user, schema, max, ms) => {
        try {
          const c = await claude({ max_tokens: max, thinking: { type: 'disabled' }, output_config: { effort: 'medium', format: { type: 'json_schema', schema } }, system, messages: [{ role: 'user', content: user }] }, ms);
          spent.tin += c.tin;
          spent.tout += c.tout;
          spent.cost += c.cost;
          spent.ms += c.ms;
          return { text: textOf(c.j), stop: String(c.j.stop_reason || ''), category: '', err: '' };
        } catch (e) {
          return { text: '', stop: '', category: '', err: String((e as Error).message || e).slice(0, 40) };
        }
      };
      /** One line of the log: what it cost and how it went. Never the words, the photo or the answer. */
      const log = (as: string, ok: boolean, err: string | null) =>
        db
          .from('ai_calls')
          .insert({ code, device, kind: as, model: MODEL, ok, tokens_in: spent.tin, tokens_out: spent.tout, cost_usd: spent.cost, ms: spent.ms, err })
          .then(({ error }) => {
            Object.assign(spent, { tin: 0, tout: 0, cost: 0, ms: 0 });
            if (error) console.error('ai_calls insert failed', error.code);
          });
      // Something in what they typed is on a list: it is read before anything is answered, as a wish is.
      const refuse = (say: string) => reply(req, { ok: true, data: job ? noAnswer(job, say) : { items: [], total: { kcal: 0, protein: 0, carbs: 0, fat: 0 }, sure: 'low', barcode: '', note: say, no: say, ai: false } });
      const warned = words ? askedSigns(words, store) : [];
      // One bad word and no question (words.ts). Never when it is about hurting themselves, however it is sworn: that is read, and gets the
      // helplines (a review, 22 December 2026). The filter of bad words is the App Store version's; the web link is as it was.
      if (store && !warned.some((x) => x.row === 'R14') && bareWord(words)) return refuse(noSay('', false));
      if (warned.length) {
        const r = await readWish({ wish: 'an app for their own life', helper: words, app: job ? job.does : 'A food diary' }, askAi, { age });
        await log('net_wish', r.result !== 'UNREAD', r.result === 'UNREAD' ? 'unread_' + r.err : r.result === 'REFUSE' ? 'declined_in' : null); // LIMITS: "_in", inside an app: no wish, so it never brings a pause
        if (r.result === 'UNREAD') return no(req, 'unread', 503);
        if (r.result === 'REFUSE') {
          return refuse(noSay(r.row?.id || '', r.care));
        }
      }
      if (job) {
        const q = jobAsk(job, b, words);
        let c: Awaited<ReturnType<typeof claude>>;
        try {
          c = await claude({
            max_tokens: q.max,
            thinking: { type: 'disabled' },
            output_config: { effort: 'low', format: { type: 'json_schema', schema: q.schema } },
            system: [{ type: 'text', text: q.system }],
            messages: [{ role: 'user', content: [...(image ? [{ type: 'image', source: { type: 'base64', ...image } }] : []), { type: 'text', text: q.user }] }],
          });
        } catch (e) {
          const why = String((e as Error).message || e).slice(0, 40);
          await log('net_ai', false, why);
          return no(req, why.startsWith('claude_429') || why.startsWith('claude_529') ? 'busy' : 'ai', 502);
        }
        Object.assign(spent, { tin: c.tin, tout: c.tout, cost: c.cost, ms: c.ms });
        const answer = obj(jsonIn(textOf(c.j)));
        const whole = c.j.stop_reason === 'end_turn' && Object.keys(job.gives).every((k) => k in answer);
        const { care, ...gives } = answer;
        await log('net_ai', whole, whole ? null : c.j.stop_reason === 'refusal' ? 'declined' : 'not_json');
        if (c.j.stop_reason === 'refusal') return reply(req, { ok: true, data: noAnswer(job, noSay('', warned.some((x) => x.row === 'R14'))) });
        if (!whole) return no(req, 'not_json', 502);
        if (care === true) return reply(req, { ok: true, data: noAnswer(job, CARE_SAY) });
        if (sayMinors(gives) || (store && saysFoul(gives))) return reply(req, { ok: true, data: noAnswer(job, noSay('', false)) });
        // Something in the answer is on a list: it is read once more before anyone sees it, and not shown when it cannot be.
        const odd = answerSigns(gives, store);
        if (odd.length) {
          const a = await askAi(ANSWER_SYS, JSON.stringify(gives) + signsText(odd), ANSWER_SCHEMA, 40, 8000);
          const fine = !a.err && a.stop === 'end_turn' && obj(jsonIn(a.text)).ok === true;
          await log('net_wish', !a.err, a.err ? 'unread_' + a.err : fine ? null : 'declined_in');
          if (!fine) return reply(req, { ok: true, data: noAnswer(job, noSay(odd[0].row, odd[0].row === 'R14')) });
        }
        return reply(req, { ok: true, data: { ...gives, ai: true } });
      }
    }
    const content: Json[] = [];
    if (image) content.push({ type: 'image', source: { type: 'base64', ...image } });
    const json = b.json === true;
    let body: Json;
    if (kind === 'food') {
      content.push({ type: 'text', text: words ? `What they ate, in their words: ${words}` : 'What is in this photo?' });
      body = {
        max_tokens: 1500,
        thinking: { type: 'disabled' },
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: FOOD_SCHEMA } },
        system: [{ type: 'text', text: FOOD_SYS }],
        messages: [{ role: 'user', content }],
      };
    } else {
      content.push({ type: 'text', text: (words || 'Describe this photo.') + (json ? '\n\nAnswer with JSON only.' : '') });
      body = {
        max_tokens: clamp(Math.round(num(b.max) ?? 900), 100, 1500),
        thinking: { type: 'disabled' },
        output_config: { effort: 'low' },
        system: [{ type: 'text', text: AI_SYS + '\n' + (b.adult === true ? AGE_ADULT : AGE_YOUNG) }],
        messages: [{ role: 'user', content }],
      };
    }
    const log = (row: Json) =>
      db
        .from('ai_calls')
        .insert({ code, device, kind: 'net_' + kind, model: MODEL, ...row })
        .then(({ error }) => error && console.error('ai_calls insert failed', error.code));
    let c: Awaited<ReturnType<typeof claude>>;
    try {
      c = await claude(body);
    } catch (e) {
      const why = String((e as Error).message || e).slice(0, 40);
      await log({ ok: false, tokens_in: 0, tokens_out: 0, cost_usd: 0, err: why });
      return no(req, why.startsWith('claude_429') || why.startsWith('claude_529') ? 'busy' : 'ai', 502);
    }
    await log({ ok: true, tokens_in: c.tin, tokens_out: c.tout, cost_usd: c.cost, ms: c.ms });
    const text = textOf(c.j);
    if (kind === 'food') {
      const r = obj(jsonIn(text));
      const items = arr(r.items)
        .map(obj)
        .map((x) => ({ name: s(x.name, 60), grams: round(Math.max(0, num(x.grams) || 0), 0), kcal: Math.round(Math.max(0, num(x.kcal) || 0)), protein: round(Math.max(0, num(x.protein) || 0)), carbs: round(Math.max(0, num(x.carbs) || 0)), fat: round(Math.max(0, num(x.fat) || 0)) }))
        .filter((x) => x.name && !(store && foul(x.name)))
        .slice(0, 20);
      // The totals are added up here, never taken from the model's own sums.
      const total = items.reduce((t, x) => ({ kcal: t.kcal + x.kcal, protein: round(t.protein + x.protein), carbs: round(t.carbs + x.carbs), fat: round(t.fat + x.fat) }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });
      const sure = ['high', 'medium', 'low'].includes(String(r.sure)) ? String(r.sure) : 'low';
      return reply(req, { ok: true, data: { ...(store ? { ai: true } : {}), items, total, sure, barcode: s(r.barcode, 14).replace(/\D/g, ''), note: store && foul(s(r.note, 200)) ? '' : s(r.note, 200) } });
    }
    if (json) {
      const v = jsonIn(text);
      return v === undefined ? no(req, 'not_json', 502) : reply(req, { ok: true, data: v as Json });
    }
    return reply(req, { ok: true, data: text.trim() });
  }

  return no(req, 'bad_request', 400);
}));
