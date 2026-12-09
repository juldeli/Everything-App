// The app's one server function. It keeps the Claude API key off people's phones.
//
// Rules it keeps:
//  - The key lives in a Supabase secret (ANTHROPIC_API_KEY). It is never sent back or logged.
//  - Only a known link code (?i=CODE in the app) gets AI. Each code has a daily cap.
//  - There is a cap on what everyone together can spend in a day (settings.ai.daily_usd).
//  - Every call is written to ai_calls, so the limits work and the maker can see what people ask for.
//
// Deployed with verify_jwt off: the app carries no login, so this function does its own checks.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://juldeli.github.io', 'http://127.0.0.1:8791', 'http://localhost:5173', 'http://127.0.0.1:4173'];
// Claude Haiku 5.5, US dollars per token, for prompts up to 100,000 tokens (checked 9 Dec 2026).
const PRICE = { in: 0.1 / 1e6, out: 0.5 / 1e6 };

type Json = Record<string, unknown>;
type Cfg = { on: boolean; daily_usd: number; model: string };
type CodeRow = { code: string; owner: boolean; ai: boolean; daily_calls: number };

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

function headers(req: Request): Record<string, string> {
  const o = req.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
    'Content-Type': 'application/json',
  };
}
const reply = (req: Request, body: Json, status = 200) => new Response(JSON.stringify(body), { status, headers: headers(req) });
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v : '').slice(0, max);

/** May this link code use AI right now? */
async function gate(code: string): Promise<{ ok: true; row: CodeRow; cfg: Cfg } | { ok: false; status: number; why: string }> {
  if (!/^[A-Za-z0-9_-]{3,24}$/.test(code)) return { ok: false, status: 403, why: 'no_code' };
  const [codes, settings, today] = await Promise.all([
    db.from('link_codes').select('code, owner, ai, daily_calls').eq('code', code).maybeSingle(),
    db.from('settings').select('value').eq('key', 'ai').maybeSingle(),
    db.rpc('ai_today', { p_code: code }),
  ]);
  if (codes.error || settings.error || today.error) return { ok: false, status: 500, why: 'server' };
  const row = codes.data as CodeRow | null;
  const cfg: Cfg = { on: true, daily_usd: 2, model: 'claude-haiku-5-5', ...((settings.data?.value as Partial<Cfg>) || {}) };
  if (!row || !row.ai) return { ok: false, status: 403, why: 'no_code' };
  if (!cfg.on) return { ok: false, status: 503, why: 'off' };
  const used = (Array.isArray(today.data) ? today.data[0] : today.data) as { mine: number; spent: number } | null;
  if ((used?.mine || 0) >= row.daily_calls) return { ok: false, status: 429, why: 'code_limit' };
  if (Number(used?.spent || 0) >= cfg.daily_usd) return { ok: false, status: 429, why: 'budget' };
  return { ok: true, row, cfg };
}

/** One call to Claude. Throws a short reason on failure, never the key or the reply body. */
async function claude(model: string, body: Json): Promise<{ j: Json; ms: number; tin: number; tout: number }> {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) throw new Error('no_key');
  const t0 = Date.now();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, ...body }),
    signal: AbortSignal.timeout(25000),
  });
  const j = (await r.json().catch(() => ({}))) as Json;
  if (!r.ok) throw new Error(`claude_${r.status}_${str((j.error as Json | undefined)?.type, 40)}`);
  const usage = (j.usage || {}) as { input_tokens?: number; output_tokens?: number };
  return { j, ms: Date.now() - t0, tin: usage.input_tokens || 0, tout: usage.output_tokens || 0 };
}

async function log(row: Json): Promise<void> {
  const { error } = await db.from('ai_calls').insert(row);
  if (error) console.error('ai_calls insert failed', error.code);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: headers(req) });
  if (req.method !== 'POST') return reply(req, { ok: false, why: 'post_only' }, 405);
  let body: Json;
  try {
    // The app sends JSON as plain text, which saves the browser a round trip.
    body = JSON.parse(await req.text()) as Json;
  } catch {
    return reply(req, { ok: false, why: 'bad_request' }, 400);
  }
  const kind = str(body.kind, 20);

  // Is the server up, and has the key been added? Says nothing else.
  if (kind === 'ping') return reply(req, { ok: true, key: !!Deno.env.get('ANTHROPIC_API_KEY') });

  const code = str(body.code, 24);
  const device = str(body.device, 40).replace(/[^A-Za-z0-9_-]/g, '');
  const g = await gate(code);
  if (!g.ok) return reply(req, { ok: false, why: g.why }, g.status);

  // The owner's check that the key works: one tiny call.
  if (kind === 'test') {
    if (!g.row.owner) return reply(req, { ok: false, why: 'owner_only' }, 403);
    try {
      const c = await claude(g.cfg.model, { max_tokens: 200, messages: [{ role: 'user', content: 'Reply with one word: ready' }] });
      const text = ((c.j.content as Json[] | undefined) || []).filter((b) => b.type === 'text').map((b) => str(b.text, 60)).join(' ').trim();
      const cost = c.tin * PRICE.in + c.tout * PRICE.out;
      await log({ code, device, kind, model: str(c.j.model, 60), tokens_in: c.tin, tokens_out: c.tout, cost_usd: cost, ms: c.ms });
      return reply(req, { ok: true, text, model: str(c.j.model, 60), tokens_in: c.tin, tokens_out: c.tout, ms: c.ms });
    } catch (e) {
      const why = e instanceof Error ? e.message.slice(0, 80) : 'error';
      await log({ code, device, kind, ok: false, err: why });
      return reply(req, { ok: false, why }, why === 'no_key' ? 503 : 502);
    }
  }

  return reply(req, { ok: false, why: 'unknown_kind' }, 400);
});
