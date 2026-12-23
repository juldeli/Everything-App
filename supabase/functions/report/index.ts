// Reports from the app's Report button, kept in the reports table for Julian to read.
//
// Apple asks apps where an AI makes things to let people report what it made and to act on reports (App Review
// Guidelines 1.2), and Anthropic asks the same of apps young people use. A report holds what was reported (the page of
// an app the AI wrote, or the plan of a tool), the reason picked, any words added, and the phone's random name. Never
// what the person saved inside the app. Anyone with the app can send one, so sizes are checked, one phone can send
// at most 30 a day, and only so many from one address keep their page.
//
// Since 22 December 2026 a report says when it was looked at and answered, and the phone that sent it can ask, by the report's
// number: { op: 'state', device, ids: [12, 13] } gives { ok, reports: [{ id, state: 'sent' | 'seen' | 'answered', at }] }, for
// its own reports only, and nothing else of them.
//
// Deployed with verify_jwt off: the app carries no login. The reports table is closed to the app's public key; only
// this function writes to it.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { sized } from '../_shared/sized.ts';
import { addressOf, countHere, countOf } from '../_shared/limits.ts';

const ORIGINS = ['https://juldeli.github.io', 'capacitor://localhost', 'http://127.0.0.1:8791', 'http://localhost:5173', 'http://127.0.0.1:4173'];
const REASONS = ['harm', 'medical', 'copied', 'broken', 'other'];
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

Deno.serve(sized(4_000_000, cors, async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return answer(req, { ok: false, why: 'post_only' }, 405);
  let b: Json;
  try {
    b = JSON.parse(await req.text()) as Json; // sent as plain text, which saves the browser a round trip
    if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Error('not an object');
  } catch {
    return answer(req, { ok: false, why: 'bad_request' }, 400);
  }
  const what = str(b.what, 8);
  const device = str(b.device, 40).replace(/[^A-Za-z0-9_-]/g, '');
  if (b.op === 'state') {
    const ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter((n) => Number.isSafeInteger(n) && n > 0).slice(0, 50);
    if (device.length < 6 || !ids.length) return answer(req, { ok: false, why: 'bad_request' }, 400);
    const r = await db.from('reports').select('id, at, seen, answered').eq('device', device).in('id', ids);
    if (r.error) return answer(req, { ok: false, why: 'server' }, 500);
    const rows = (r.data || []) as { id: number; at: string; seen: string | null; answered: string | null }[];
    return answer(req, { ok: true, reports: rows.map((x) => ({ id: x.id, state: x.answered ? 'answered' : x.seen ? 'seen' : 'sent', at: x.answered || x.seen || x.at })) });
  }
  // The two newest reasons come from the phone as "other" with their name in `kind`, so that an older server took them too. A
  // reason this server does not know yet is still a report.
  const given = str(b.reason, 8) === 'other' && REASONS.includes(str(b.kind, 8)) ? str(b.kind, 8) : str(b.reason, 8);
  const reason = given && !REASONS.includes(given) ? 'other' : given;
  const code = str(b.code, 24).replace(/[^A-Za-z0-9_-]/g, '');
  if (!['app', 'tool'].includes(what) || !REASONS.includes(reason) || (device && device.length < 6)) return answer(req, { ok: false, why: 'bad_request' }, 400);

  const since = new Date(Date.now() - 86400000).toISOString();
  if (device) {
    const recent = await db.from('reports').select('id', { count: 'exact', head: true }).eq('device', device).gte('at', since);
    if (recent.error) return answer(req, { ok: false, why: 'server' }, 500);
    if ((recent.count || 0) >= 30) return answer(req, { ok: false, why: 'limit' }, 429);
  }
  // Nobody under 13 sends a name for the phone (22 December 2026), and nobody can shut this door for them: past the 300 pages that nameless
  // phones share in a day, and past an address's own (limits.ts), a report still comes in, however many there were. Only the page stays behind.
  const page = str(b.body, 400000);
  const set = page ? await db.from('settings').select('value').eq('key', 'ai').maybeSingle() : null;
  const body = page && (await countHere(db, req, 'report', 1, addressOf(set?.data?.value).report)) && (device || (await countOf(db, 'pages', 'nameless', 1, 300))) ? page : null;

  const save = (as: string) =>
    db
      .from('reports')
      .insert({
        code,
        device,
        what,
        reason: as,
        note: str(b.note, 500).trim() || null,
        name: str(b.name, 80).trim() || null,
        body,
      })
      .select('id')
      .maybeSingle();
  let ins = await save(reason);
  // A database that has not had 20261222_6_apple.sql yet turns the two newest reasons away. The report is kept all the same: the phone
  // says the reason in words in the note.
  if (ins.error && ['medical', 'copied'].includes(reason)) ins = await save('other');
  if (ins.error) return answer(req, { ok: false, why: 'server' }, 500);
  const id = (ins.data as { id?: number } | null)?.id;
  return answer(req, { ok: true, ...(id ? { id } : {}) });
}));
