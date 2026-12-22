// The internet and the AI, for the apps the AI wrote (0.14.0).
//
// A written app cannot reach the network itself: it runs in a sealed frame (see AppFrame.tsx) with a content policy that
// lets nothing load and nothing be sent. It asks through window.host instead (web, ai, food, photo), and this file does
// the asking: most lookups and every AI call go to our server (supabase/functions/net), which fetches from a short list
// of approved public sources or asks Claude, with a daily limit for each phone. A few sources that turn servers away but
// answer phones (live scores and league tables) are read here, on the phone, the way the daily brief already reads them.
// Before anything first leaves the phone, the person is asked once (consent.ts).
import { NATIVE, NET_URL } from '../config';
import { deviceId } from './ai';
import { agreeToAi, agreeToLook } from './consent';
import { getSettings, silent, sourceName } from './track';

type Json = Record<string, unknown>;
export type NetResult = { ok: true; data: unknown } | { ok: false; why: string };

const obj = (v: unknown): Json => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const s = (v: unknown, max = 200): string =>
  (typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '').replace(/\s+/g, ' ').trim().slice(0, max);
const num = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
};

/** One request to the server. Never throws. */
export async function netCall(body: Json, ms = 45000): Promise<NetResult> {
  if (silent()) return { ok: false, why: 'age' }; // under 13, or the age question not answered yet: nothing is sent
  if (!(await (body.kind === 'web' ? agreeToLook() : agreeToAi()))) return { ok: false, why: 'consent' };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    // Sent as plain text, so the browser does not ask the server's permission first: one trip, not two.
    const r = await fetch(NET_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...body, code: getSettings().invite, device: deviceId() }), signal: ctl.signal });
    const j = obj(await r.json().catch(() => null));
    if (j.ok === true) return { ok: true, data: j.data };
    return { ok: false, why: typeof j.why === 'string' ? j.why.slice(0, 30) : 'network' };
  } catch {
    return { ok: false, why: ctl.signal.aborted ? 'slow' : 'network' };
  } finally {
    clearTimeout(timer);
  }
}

// ---- sources read on the phone ----

const US_LEAGUES: Record<string, string> = {
  nba: 'basketball/nba',
  wnba: 'basketball/wnba',
  nfl: 'football/nfl',
  mlb: 'baseball/mlb',
  nhl: 'hockey/nhl',
  'college-football': 'football/college-football',
  'mens-college-basketball': 'basketball/mens-college-basketball',
};
const leagueOf = (q: Json): string | null => {
  const lg = s(q.league || 'eng.1', 40).toLowerCase();
  return /^[a-z0-9._-]{2,40}$/.test(lg) ? lg : null;
};
const sideOf = (v: unknown): Json => {
  const c = obj(v);
  const t = obj(c.team);
  return { name: s(t.displayName, 60), short: s(t.shortDisplayName || t.abbreviation, 30), score: num(c.score), winner: c.winner === true };
};
async function getJson(url: string): Promise<unknown> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

// Not in the iPhone app (22 December 2026): there every lookup goes through our own server, so what an app can reach is one
// list we can answer for (Apple's rule 4.7.2). The two sources below turn servers away, so that app does without them.
const LOCAL: Record<string, (q: Json) => Promise<unknown>> = NATIVE ? {} : {
  // Fixtures and results (ESPN). Football leagues by ESPN's id (eng.1 is the Premier League), or nba, nfl, mlb, nhl.
  sports: async (q) => {
    const lg = leagueOf(q);
    if (!lg) throw new Error('bad');
    const d = s(q.date, 10).replace(/\D/g, '');
    const j = obj(await getJson(`https://site.api.espn.com/apis/site/v2/sports/${US_LEAGUES[lg] || 'soccer/' + lg}/scoreboard${d.length === 8 ? '?dates=' + d : ''}`));
    const games = arr(j.events)
      .slice(0, 40)
      .map((x) => {
        const e = obj(x);
        const comp = obj(arr(e.competitions)[0]);
        const sides = arr(comp.competitors).map(obj);
        const st = obj(obj(e.status).type);
        return {
          when: s(e.date, 30),
          state: s(st.state, 10),
          clock: s(st.shortDetail, 40),
          home: sideOf(sides.find((c) => c.homeAway === 'home') || sides[0]),
          away: sideOf(sides.find((c) => c.homeAway === 'away') || sides[1]),
          venue: s(obj(comp.venue).fullName, 80),
        };
      });
    return { league: s(obj(arr(j.leagues)[0]).name, 60), games, source: 'ESPN' };
  },
  // The league table (ESPN).
  table: async (q) => {
    const lg = leagueOf(q);
    if (!lg) throw new Error('bad');
    const j = obj(await getJson(`https://site.api.espn.com/apis/v2/sports/${US_LEAGUES[lg] || 'soccer/' + lg}/standings`));
    const groups = [j, ...arr(j.children).map(obj)].filter((g) => arr(obj(g.standings).entries).length);
    const g = groups[0] || {};
    const rows = arr(obj(g.standings).entries).map((x, i) => {
      const e = obj(x);
      const st: Record<string, number | null> = {};
      for (const v of arr(e.stats)) st[s(obj(v).name, 30)] = num(obj(v).value);
      return { rank: st.rank ?? i + 1, team: s(obj(e.team).displayName, 60), short: s(obj(e.team).abbreviation, 10), played: st.gamesPlayed ?? null, won: st.wins ?? null, drawn: st.ties ?? null, lost: st.losses ?? null, diff: st.pointDifferential ?? null, points: st.points ?? null };
    });
    rows.sort((a, b) => Number(a.rank) - Number(b.rank));
    return { league: s(g.name || j.name, 80), rows, source: 'ESPN' };
  },
};

/** One lookup for a written app: on the phone for the few sources read here, otherwise through the server. */
export async function netWeb(src: string, q: Json): Promise<NetResult> {
  // Only what there is to look things up in. The name comes from the app, and a muddled app could hand over something
  // somebody saved in it as if it were one (22 December 2026). The server turned those away, but it had read them by then.
  if (sourceName(src.trim()) === 'other') return { ok: false, why: 'no_source' };
  if (NATIVE && (src === 'sports' || src === 'table')) return { ok: false, why: 'no_source' };
  const local = LOCAL[src];
  if (!local) return netCall({ kind: 'web', src, q });
  if (silent()) return { ok: false, why: 'age' };
  if (!(await agreeToLook())) return { ok: false, why: 'consent' };
  try {
    return { ok: true, data: await local(q) };
  } catch {
    return { ok: false, why: 'upstream' };
  }
}

// ---- photos ----

export type Photo = { full: string; thumb: string; w: number; h: number };

/** A photo the person chose, made small enough to send: the longest side at most `max` pixels, as a JPEG. */
async function shrink(img: HTMLImageElement, max: number, quality: number): Promise<{ url: string; w: number; h: number }> {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k));
  const h = Math.max(1, Math.round(img.naturalHeight * k));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('canvas');
  g.fillStyle = '#ffffff'; // a see-through picture gets a white ground, as a JPEG cannot hold transparency
  g.fillRect(0, 0, w, h);
  g.drawImage(img, 0, 0, w, h);
  return { url: c.toDataURL('image/jpeg', quality), w, h };
}

/** Reads a chosen picture file into a photo for the AI (about 1280 pixels) and a small one for the app to keep. */
export async function readPhoto(file: File): Promise<Photo | null> {
  if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|heif|gif)$/i.test(file.name)) return null;
  if (file.size > 40 * 1024 * 1024) return null;
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const full = await shrink(img, 1280, 0.82);
    const thumb = await shrink(img, 240, 0.72);
    return { full: full.url, thumb: thumb.url, w: full.w, h: full.h };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
