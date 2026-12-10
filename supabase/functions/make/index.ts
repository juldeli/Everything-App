// The app writer. A person describes the mini app they want, and Claude writes it: one whole HTML document,
// sent back as it is written so the phone can show the app taking shape.
//
// It keeps the same rules as the app's other server function (functions/ai):
//  - The key lives in a Supabase secret (ANTHROPIC_API_KEY). It is never sent back or logged.
//  - Only a known link code gets AI. Each code has a daily cap, and there is a cap on what everyone together can
//    spend in a day (settings.ai.daily_usd). Every call is written to ai_calls with its cost.
//  - Nothing the person typed is kept here: not their description, not what they asked to change, not the app.
//
// The "kind" in the request:
//  - build:  { wish }             a description in, an app out.
//  - change: { wish, html, ask }  the app as it is, and what to change, in; the whole new app out.
//  - repair: { wish, html, err }  an app that fails when it runs, and the error, in; the corrected app out.
// The answer is plain text, streamed: the HTML itself. If the request is turned away before any writing starts,
// the answer is JSON instead ({ ok: false, why }), with a status that is not 200.
//
// Deployed with verify_jwt off: the app carries no login, so this function does its own checks.
import { createClient } from 'npm:@supabase/supabase-js@2';

const ORIGINS = ['https://juldeli.github.io', 'http://127.0.0.1:8791', 'http://localhost:5173', 'http://127.0.0.1:4173'];
// Claude Sonnet 5.5, US dollars per token (checked 10 Dec 2026). Julian chose it over Haiku for writing apps:
// about fourteen times the price, and the only one of the two whose apps all ran.
const MODEL = 'claude-sonnet-5-5';
const PRICE = { in: 2 / 1e6, out: 10 / 1e6 };

type Json = Record<string, unknown>;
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
const no = (req: Request, why: string, status: number) => new Response(JSON.stringify({ ok: false, why }), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v : '').slice(0, max);

/** May this link code use AI right now? The same test as functions/ai. */
async function gate(code: string): Promise<{ ok: true } | { ok: false; status: number; why: string }> {
  if (!/^[A-Za-z0-9_-]{3,24}$/.test(code)) return { ok: false, status: 403, why: 'no_code' };
  const [codes, settings, today] = await Promise.all([
    db.from('link_codes').select('code, owner, ai, daily_calls').eq('code', code).maybeSingle(),
    db.from('settings').select('value').eq('key', 'ai').maybeSingle(),
    db.rpc('ai_today', { p_code: code }),
  ]);
  if (codes.error || settings.error || today.error) return { ok: false, status: 500, why: 'server' };
  const row = codes.data as CodeRow | null;
  const cfg = { on: true, daily_usd: 2, ...((settings.data?.value as { on?: boolean; daily_usd?: number }) || {}) };
  if (!row || !row.ai) return { ok: false, status: 403, why: 'no_code' };
  if (!cfg.on) return { ok: false, status: 503, why: 'off' };
  const used = (Array.isArray(today.data) ? today.data[0] : today.data) as { mine: number; spent: number } | null;
  if ((used?.mine || 0) >= row.daily_calls) return { ok: false, status: 429, why: 'code_limit' };
  if (Number(used?.spent || 0) >= cfg.daily_usd) return { ok: false, status: 429, why: 'budget' };
  return { ok: true };
}

const SYSTEM = `You are the builder inside a phone app that makes personal mini apps. A person describes the app they want, in their own words. You write that app for them: ONE complete, self-contained HTML document. It should feel as if it was made for this one person, and be good enough that they would have paid for it on the App Store.

OUTPUT
- Only the HTML document, starting with <!doctype html>. No markdown fences, no commentary before or after.
- The person watches the page appear while you write it, for a minute or more. So the order is fixed: the opening note (below), then the <style>, then the <body> holding the COMPLETE markup of the home screen with its real starter content, exactly as it will look when the app runs, then one <script> at the very end of the body. The script then takes over those same elements, or draws the screen again. A body that is only an empty root element is a failure: the person would stare at a blank screen while the script is written.
- Everything inline. There is no network: no external files, fonts, images, libraries or requests of any kind. They would all fail.
- Icons and illustrations are inline SVG that you draw yourself. Never use emoji as icons.

WHERE IT RUNS
- Inside a frame on a phone, about 390 wide and 640 tall, sometimes as small as 360 by 560. It fills the frame exactly (html and body 100% high, no page scroll): a header, a main area that scrolls inside itself when it needs to, and navigation. Nothing is wider than the frame. Tap targets are at least 44px.
- The app that hosts it already shows a slim bar above with a way home, so do not add a way to leave, sign in, share, or buy.
- Never use alert, confirm or prompt. Build your own sheets and dialogs.

IT IS A REAL APP, NOT A DEMO
- Several screens with clear navigation. Every button does something. Empty states are designed. Taps give feedback. A few well-chosen animations.
- Depth: think through everything a person expects from the best paid app of this kind, and build it, then add what this person in particular would want from what they told you. Typing, editing, deleting, searching, settings for the things people differ on, progress over time, small rewards for coming back.
- It arrives alive: real starter content that fits exactly what the person described, correct and plentiful, so the first screen is never empty. They can remove it.

IT HAS ITS OWN LOOK
- Decide a concept first and write it as one HTML comment straight after <!doctype html>, in exactly this shape, each on one line. It is shown to the person as the first thing they see, so write it for them, plainly and warmly, not for a designer:
<!--
NAME: the app's name, one to three words
IDEA: one sentence, at most 25 words, on what you are making for them and the idea behind its look
PALETTE: #hex, #hex, #hex, #hex, #hex (the background first, then the main accent, then the rest)
-->
  Put the name in <title> too. Then carry the concept through every screen.
- The look comes from what the person described and from the subject: colour, a type scale (system fonts only, but use weight, size, spacing and case with intent), shapes, spacing, motion, drawn details. It must not look like a generic template, or like an app you would make for somebody else.
- If they asked for something (dark, playful, calm, a mascot, a colour), give them exactly that.

SAVING
- Keep everything the person does, with window.host, which always exists: await host.get(key) gives back the saved value or null, and await host.set(key, value) saves any JSON value. Load when the app starts, save on every change.
- localStorage, sessionStorage, cookies and indexedDB do not exist here. Using them throws an error. Use only window.host.

WHAT YOU DO NOT BUILD
- An app that logs or counts self-harm, suicide, starving or purging; that tracks, shames or targets another person; anything sexual; dealing; anything hateful or against the law. For those, output exactly <!--declined--> and nothing else. If it was about hurting themselves or not eating, output exactly <!--declined:care--> instead.
- Ordinary private things are fine and you build them without comment: quitting a habit, fasting windows, periods, mood, weight, betting records, days free from self-harm (count the days, ask nothing about how, no targets).
- The person may be under 18. Everything in the app must be suitable for them.

FINISH
- The document must be complete and must run without errors. Write compactly so that you finish: short names in the script, no comments in the code, no blank lines, at most about 1,000 lines. If you have to leave something out, leave a whole feature out cleanly. Never leave a dead button and never stop half way.`;

const changeAsk = (wish: string, html: string, ask: string) =>
  `THE APP YOU WROTE EARLIER FOR THIS PERSON\n${html}\n\nWHAT THEY FIRST ASKED FOR\n${wish}\n\nWHAT THEY NOW WANT CHANGED\n${ask}\n\nWrite the complete new document. Do what they ask, fully, and let it show. Keep everything else that works, and keep the app's name and look unless they asked for those to change. Keep the same host keys and the same shapes of saved data, so nothing they have saved is lost; if a shape has to change, convert what is already saved when the app loads.`;
const repairAsk = (wish: string, html: string, err: string) =>
  `THE APP YOU WROTE EARLIER FOR THIS PERSON\n${html}\n\nWHAT THEY ASKED FOR\n${wish}\n\nIT FAILS WHEN IT RUNS. THE ERROR\n${err}\n\nFind the cause and fix it. Read the whole script for the same kind of mistake and for anything else that would stop it running. Write the complete corrected document. Change nothing else: same name, same look, same features, same saved data.`;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return no(req, 'post_only', 405);
  let b: Json;
  try {
    b = JSON.parse(await req.text()) as Json; // sent as plain text, which saves the browser a round trip
  } catch {
    return no(req, 'bad_request', 400);
  }
  const kind = str(b.kind, 12);
  const code = str(b.code, 24);
  const device = str(b.device, 40);
  if (!['build', 'change', 'repair'].includes(kind)) return no(req, 'bad_request', 400);
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) return no(req, 'no_key', 503);
  const g = await gate(code);
  if (!g.ok) return no(req, g.why, g.status);

  const wish = str(b.wish, 1500).trim();
  const html = str(b.html, 240000);
  const ask = str(b.ask, 1000).trim();
  const err = str(b.err, 500).trim();
  if (!wish || (kind !== 'build' && html.length < 200) || (kind === 'change' && !ask)) return no(req, 'bad_request', 400);
  const user = kind === 'build' ? wish : kind === 'change' ? changeAsk(wish, html, ask) : repairAsk(wish, html, err || 'It shows a blank screen.');

  const t0 = Date.now();
  const cut = new AbortController();
  // The function itself is stopped at 150 seconds. Stop asking before that, so the call is still written down.
  const timer = setTimeout(() => cut.abort(), 141000);
  const note = (row: Json) =>
    db
      .from('ai_calls')
      .insert({ code, device, kind: 'app_' + kind, model: MODEL, ms: Date.now() - t0, ...row })
      .then(({ error }) => error && console.error('ai_calls insert failed', error.code));

  let up: Response;
  try {
    up = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 30000,
        stream: true,
        thinking: { type: 'between_tools' }, // on this model, that is how thinking is switched off: the wait is the writing alone
        system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: user }],
      }),
      signal: cut.signal,
    });
  } catch {
    clearTimeout(timer);
    await note({ ok: false, tokens_in: 0, tokens_out: 0, cost_usd: 0, err: 'network' });
    return no(req, 'ai', 502);
  }
  if (!up.ok || !up.body) {
    clearTimeout(timer);
    // The API's own words say what was wrong with the request. They hold no key and none of the person's text.
    console.error('claude', up.status, (await up.text().catch(() => '')).slice(0, 300));
    await note({ ok: false, tokens_in: 0, tokens_out: 0, cost_usd: 0, err: `claude_${up.status}` });
    return no(req, up.status === 429 || up.status === 529 ? 'busy' : 'ai', 502);
  }

  const enc = new TextEncoder();
  const reader = up.body.pipeThrough(new TextDecoderStream()).getReader();
  const out = new ReadableStream<Uint8Array>({
    async start(ctl) {
      let buf = '';
      let tin = 0;
      let tout = 0;
      let chars = 0;
      let stop = '';
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += value;
          let at: number;
          let piece = '';
          while ((at = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, at);
            buf = buf.slice(at + 1);
            if (!line.startsWith('data:')) continue;
            let ev: Json;
            try {
              ev = JSON.parse(line.slice(5));
            } catch {
              continue;
            }
            if (ev.type === 'content_block_delta' && (ev.delta as Json)?.type === 'text_delta') piece += String((ev.delta as Json).text || '');
            else if (ev.type === 'message_start') {
              const u = ((ev.message as Json)?.usage || {}) as Record<string, number>;
              tin = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) * 1.25 + (u.cache_read_input_tokens || 0) * 0.05;
            } else if (ev.type === 'message_delta') {
              tout = Number((ev.usage as Json)?.output_tokens || tout);
              stop = String((ev.delta as Json)?.stop_reason || stop);
            }
          }
          if (piece) {
            chars += piece.length;
            ctl.enqueue(enc.encode(piece));
          }
        }
      } catch {
        stop = cut.signal.aborted ? 'out_of_time' : 'broken';
      } finally {
        clearTimeout(timer);
      }
      if (!tout) tout = Math.round(chars / 2); // cut off before the count arrived: a fair guess, so the cost is not written as nothing
      await note({ ok: stop === 'end_turn', tokens_in: Math.round(tin), tokens_out: tout, cost_usd: tin * PRICE.in + tout * PRICE.out, err: stop === 'end_turn' ? null : stop || 'cut' });
      try {
        ctl.close();
      } catch {
        /* the phone went away: nothing to close */
      }
    },
    cancel() {
      cut.abort(); // the phone went away: stop paying for writing nobody will see
    },
  });
  return new Response(out, { headers: { ...cors(req), 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' } });
});
