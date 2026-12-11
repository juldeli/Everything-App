// Reports from the app's Report button, kept in the reports table for Julian to read.
//
// Apple asks apps where an AI makes things to let people report what it made and to act on reports (App Review
// Guidelines 1.2), and Anthropic asks the same of apps young people use. A report holds what was reported (the page of
// an app the AI wrote, or the plan of a tool), the reason picked, any words added, and the phone's random name. Never
// what the person saved inside the app. Anyone with the app can send one, so sizes are checked and one phone can send
// at most 30 a day.
//
// Deployed with verify_jwt off: the app carries no login. The reports table is closed to the app's public key; only
// this function writes to it.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://juldeli.github.io', 'capacitor://localhost', 'http://127.0.0.1:8791', 'http://localhost:5173', 'http://127.0.0.1:4173'];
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

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return answer(req, { ok: false, why: 'post_only' }, 405);
  let b: Json;
  try {
    b = JSON.parse(await req.text()) as Json; // sent as plain text, which saves the browser a round trip
  } catch {
    return answer(req, { ok: false, why: 'bad_request' }, 400);
  }
  const what = str(b.what, 8);
  const reason = str(b.reason, 8);
  const device = str(b.device, 40).replace(/[^A-Za-z0-9_-]/g, '');
  const code = str(b.code, 24).replace(/[^A-Za-z0-9_-]/g, '');
  if (!['app', 'tool'].includes(what) || !['harm', 'broken', 'other'].includes(reason) || device.length < 6) return answer(req, { ok: false, why: 'bad_request' }, 400);

  const since = new Date(Date.now() - 86400000).toISOString();
  const recent = await db.from('reports').select('id', { count: 'exact', head: true }).eq('device', device).gte('at', since);
  if (recent.error) return answer(req, { ok: false, why: 'server' }, 500);
  if ((recent.count || 0) >= 30) return answer(req, { ok: false, why: 'limit' }, 429);

  const ins = await db.from('reports').insert({
    code,
    device,
    what,
    reason,
    note: str(b.note, 500).trim() || null,
    name: str(b.name, 80).trim() || null,
    body: str(b.body, 400000) || null,
  });
  if (ins.error) return answer(req, { ok: false, why: 'server' }, 500);
  return answer(req, { ok: true });
});
