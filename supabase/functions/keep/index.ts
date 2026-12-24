// What people who said yes to helping test Everything send, kept in the table kept, and Julian's private page that
// reads it (public/looks.html).
//
// The app sends here only for a person who tapped yes on its one question (src/screens/Help.tsx): what they asked for,
// the journey's questions with their answers in words, each version of the apps made for them, the changes and ideas
// they asked for, and how they use their apps (which buttons, how often, how much they save, for how long). Never what
// they save inside their apps: the phone does not send it, and nothing here asks for it.
//
// Ops:
//  - put: from the app. A known link code, a phone's random name, a kind from a fixed list, sizes checked, and at most
//    3,000 rows a day from one phone.
//  - forget: from the app, when someone stops helping and asks for what they sent to be deleted.
//  - testers, tester: Julian's other page (public/testers.html), with the same key: what each TestFlight phone has made and spent, and his buttons.
//    A phone is a number there, never its own name for itself, and nothing anybody typed or saved is in it.
//  - list, device, app: Julian's page, with the key kept in settings (key 'keep'). list gives everything but the pages
//    and the usage details; device gives one phone's usage; app gives one version of an app to open.
//
// Deployed with verify_jwt off: the app carries no login. The key is the only way to read.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { sized } from '../_shared/sized.ts';
import { addressOf, countHere } from '../_shared/limits.ts';

const ORIGINS = ['https://juldeli.github.io', 'capacitor://localhost', 'http://127.0.0.1:8791', 'http://localhost:5173', 'http://127.0.0.1:4173'];
const KINDS = ['wish', 'journey', 'app', 'change', 'idea', 'usage', 'stop'];
const KEEP_DAYS = 365; // what the privacy page promises: nothing kept longer than a year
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
const answer = (req: Request, body: Json, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v : '').slice(0, max);
const clean = (v: unknown, max: number): string => str(v, max).replace(/[^A-Za-z0-9_-]/g, '');

// The link codes, looked up at most once a minute: a row is kept only from a phone that came through a real link.
let codes: { at: number; list: Map<string, string> } = { at: 0, list: new Map() };
async function linkCodes(): Promise<Map<string, string>> {
  if (Date.now() - codes.at < 60000) return codes.list;
  const r = await db.from('link_codes').select('code, note');
  if (!r.error && r.data) codes = { at: Date.now(), list: new Map(r.data.map((x: { code: string; note: string | null }) => [x.code, x.note || ''])) };
  return codes.list;
}

async function keyOk(given: unknown): Promise<boolean> {
  const k = str(given, 80);
  if (k.length < 16) return false;
  const r = await db.from('settings').select('value').eq('key', 'keep').maybeSingle();
  const secret = (r.data?.value as { secret?: string } | undefined)?.secret;
  return typeof secret === 'string' && secret.length >= 16 && secret === k;
}

Deno.serve(sized(2_000_000, cors, async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return answer(req, { ok: false, why: 'post_only' }, 405);
  let b: Json;
  try {
    b = JSON.parse(await req.text()) as Json; // sent as plain text, which saves the browser a round trip
    if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Error('not an object');
  } catch {
    return answer(req, { ok: false, why: 'bad_request' }, 400);
  }
  const op = str(b.op, 10) || (b.kind === 'forget-all' ? 'forget-all' : '');

  // "Delete my data" (22 December 2026): everything with this phone's random name on it, in every table, at once and with no
  // email to send. forget_phone in the database says what that is (supabase/migrations/20261222_6_apple.sql).
  if (op === 'forget-all') {
    const device = clean(b.device, 40);
    if (device.length < 6) return answer(req, { ok: false, why: 'bad_request' }, 400);
    const r = await db.rpc('forget_phone', { p_device: device });
    if (r.error || typeof r.data !== 'number') return answer(req, { ok: false, why: 'server' }, 500);
    return answer(req, { ok: true, n: r.data });
  }

  if (op === 'put') {
    const kind = str(b.kind, 10);
    const device = clean(b.device, 40);
    const code = clean(b.code, 24);
    if (!KINDS.includes(kind) || device.length < 6) return answer(req, { ok: false, why: 'bad_request' }, 400);
    // The App Store version never sends here (helping() in src/lib/keep.ts), and its code is known to everybody.
    if (code.startsWith('app-') || !(await linkCodes()).has(code)) return answer(req, { ok: false, why: 'unknown_code' }, 403);
    const since = new Date(Date.now() - 86400000).toISOString();
    const recent = await db.from('kept').select('id', { count: 'exact', head: true }).eq('device', device).gte('at', since);
    if (recent.error) return answer(req, { ok: false, why: 'server' }, 500);
    if ((recent.count || 0) >= 3000) return answer(req, { ok: false, why: 'limit' }, 429);
    // A wish the AI turned down after taking it on is taken back off, never kept (the privacy promise).
    if (kind === 'stop' && (b.data as Json | null)?.declined === true) {
      const back = new Date(Date.now() - 2 * 3600000).toISOString();
      const del = await db.from('kept').delete().eq('device', device).in('kind', ['wish', 'journey']).gte('at', back);
      return answer(req, { ok: !del.error });
    }
    let data: unknown = b.data && typeof b.data === 'object' ? b.data : null;
    try {
      if (data && JSON.stringify(data).length > 40000) data = { cut: true };
    } catch {
      data = null;
    }
    // One address sends no more in a day than a good many helpers would (limits.ts).
    const kb = 1 + Math.ceil((str(b.html, 400000).length + str(b.words, 4000).length + (data ? JSON.stringify(data).length : 0)) / 1000);
    const set = await db.from('settings').select('value').eq('key', 'ai').maybeSingle();
    if (!(await countHere(db, req, 'keep', kb, addressOf(set.data?.value).keep))) return answer(req, { ok: false, why: 'limit' }, 429);
    const ins = await db.from('kept').insert({
      code,
      device,
      kind,
      tool: clean(b.tool, 40),
      words: str(b.words, 4000) || null,
      data,
      html: str(b.html, 400000) || null,
    });
    if (ins.error) return answer(req, { ok: false, why: 'server' }, 500);
    return answer(req, { ok: true });
  }

  if (op === 'forget') {
    const device = clean(b.device, 40);
    if (device.length < 6) return answer(req, { ok: false, why: 'bad_request' }, 400);
    const del = await db.from('kept').delete({ count: 'exact' }).eq('device', device);
    if (del.error) return answer(req, { ok: false, why: 'server' }, 500);
    return answer(req, { ok: true, gone: del.count || 0 });
  }

  // Everything below is Julian's page, and needs the key.
  if (!['list', 'device', 'app', 'testers', 'tester'].includes(op)) return answer(req, { ok: false, why: 'bad_request' }, 400);
  if (!(await keyOk(b.key))) return answer(req, { ok: false, why: 'no' }, 403);

  if (op === 'tester') {
    const r = await db.rpc('tester_do', { p_no: Math.floor(Number(b.no) || 0), p_what: str(b.what, 10), p_words: str(b.words, 600) });
    if (r.error) return answer(req, { ok: false, why: 'server' }, 500);
    if (r.data !== true) return answer(req, { ok: false, why: 'bad_request' }, 400);
  }
  if (op === 'testers' || op === 'tester') {
    const r = await db.rpc('testers_page');
    if (r.error || !r.data) return answer(req, { ok: false, why: 'server' }, 500);
    return answer(req, { ok: true, ...(r.data as Json) });
  }
  if (op === 'list') {
    // Nothing is kept longer than a year.
    await db.from('kept').delete().lt('at', new Date(Date.now() - KEEP_DAYS * 86400000).toISOString());
    const days = Math.min(Math.max(Number(b.days) || 60, 1), KEEP_DAYS);
    const since = new Date(Date.now() - days * 86400000).toISOString();
    const main = await db.from('kept').select('id, at, code, device, kind, tool, words, data').neq('kind', 'usage').gte('at', since).order('at', { ascending: false }).limit(4000);
    const use = await db.from('kept').select('id, at, code, device, tool, words').eq('kind', 'usage').gte('at', since).order('at', { ascending: false }).limit(8000);
    if (main.error || use.error) return answer(req, { ok: false, why: 'server' }, 500);
    const notes = Object.fromEntries(await linkCodes());
    return answer(req, { ok: true, rows: main.data, usage: use.data, notes });
  }
  if (op === 'device') {
    const device = clean(b.device, 40);
    const r = await db.from('kept').select('id, at, tool, data').eq('device', device).eq('kind', 'usage').order('at', { ascending: true }).limit(2000);
    if (r.error) return answer(req, { ok: false, why: 'server' }, 500);
    return answer(req, { ok: true, usage: r.data });
  }
  const id = Number(b.id);
  if (!Number.isSafeInteger(id) || id < 1) return answer(req, { ok: false, why: 'bad_request' }, 400);
  const r = await db.from('kept').select('html').eq('id', id).maybeSingle();
  if (r.error) return answer(req, { ok: false, why: 'server' }, 500);
  return answer(req, { ok: true, html: r.data?.html || '' });
}));
