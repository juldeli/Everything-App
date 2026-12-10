// A test, not part of the app: can the AI write a whole mini app, not just fill in a template?
//
//   POST { secret, model, wish, batch }  writes one app and keeps it in the table spike_apps. Only a caller who
//                                        knows the secret in the settings table (key "lab") may do this.
//   GET  ?id=<the row's id>              hands one kept app back, so a browser can show it. The id is long and
//                                        random, and nothing but a test app is ever stored here.
type Json = Record<string, unknown>;
const MODELS = ['claude-haiku-5-5', 'claude-sonnet-5-5'];
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
const J = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...CORS } });
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

function dbKey(): string {
  try {
    const all = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    if (typeof all.default === 'string') return all.default;
  } catch {
    /* fall through to the older key */
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
}
const rest = (path: string, init: RequestInit = {}) => {
  const key = dbKey();
  return fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/${path}`, { ...init, headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json', ...(init.headers || {}) } });
};
async function allowed(given: unknown): Promise<boolean> {
  if (typeof given !== 'string' || given.length < 20) return false;
  const r = await rest('settings?key=eq.lab&select=value');
  const rows = (await r.json().catch(() => [])) as { value?: { secret?: string } }[];
  return Array.isArray(rows) && typeof rows[0]?.value?.secret === 'string' && rows[0].value.secret === given;
}

const SYSTEM = `You are the builder inside a phone app that makes personal mini apps. A person describes the app they want, in their own words. You write that app for them: ONE complete, self-contained HTML document.

OUTPUT
- Only the HTML document, starting with <!doctype html>. No markdown fences, no commentary before or after.
- Everything inline: one <style> and one <script>. No external files, fonts, images, libraries or network requests of any kind.
- Icons and illustrations are inline SVG that you draw yourself. Never use emoji as icons.

IT IS A REAL APP, NOT A DEMO
- It runs full screen on a phone (390 by 700, and 375 by 667). Nothing is wider than the screen. Lists scroll inside their own area. Tap targets are at least 44px.
- Several screens with clear navigation between them. Every button does something. Empty states are designed. Taps give feedback. A few well-chosen animations.
- Depth: think through everything a person expects from a paid app of this kind on the App Store, and build it. For a study app that means at least: a library of sets; a page for each set; adding, editing and deleting cards; pasting a list in (one card a line, a tab or a dash between the two sides); flashcards that flip and can be marked known or not; a learn mode that brings missed cards back until they stick, first choosing from four answers and then typing; a marked test; a matching game against the clock; starring cards; progress for each set; a daily streak; cards coming back before they are forgotten; and settings for the things people differ on.
- It arrives alive: starter content that fits exactly what the person described (for vocabulary, a real starter set of at least 20 correct cards), so the first screen is never empty.

IT HAS ITS OWN LOOK
- Decide a concept first and write it as one HTML comment at the very top: a name for the app, the palette, and the idea behind the look. Then carry it through every screen.
- The look comes from what the person described and from the subject: colour, a type scale (system fonts only, but use weight, size, spacing and case with intent), shapes, spacing, motion, and drawn details. It must not look like a generic template or like any other app you would make for a different person.
- If they asked for something (dark, playful, calm, a mascot), give them exactly that.

DATA
- Keep everything the person does. Use window.host if it exists: await host.get(key) returns the saved value or null, and await host.set(key, value) saves any JSON value. If window.host does not exist, use localStorage inside try/catch. Load on start, save on every change.

FINISH
- The document must be complete and must run without errors. Write compactly so that you finish: short names, no comments in the code, no blank lines, about 1,100 lines at most. If you have to leave something out, leave a whole feature out cleanly. Never leave a dead button or stop half way.`;

const MORE = 'Continue from exactly where you stopped. Output only the rest of the document, starting with the very next character after your last one. Do not repeat anything, do not add commentary, do not use code fences.';

// `sofar` is what an earlier call wrote before it ran out of room or time: this call carries straight on from it.
async function write(model: string, wish: string, max: number, sofar = ''): Promise<{ html: string; tin: number; tout: number; stop: string }> {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) throw new Error('no_key');
  const cut = new AbortController();
  const timer = setTimeout(() => cut.abort(), 138000); // the function itself is stopped at 150 seconds: hand back what there is before that
  let html = '';
  let tin = 0;
  let tout = 0;
  let stop = '';
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      // Thinking is off for both, so the wait is the writing alone. The two models spell "off" differently.
      body: JSON.stringify({ model, max_tokens: max, stream: true, thinking: { type: model.includes('haiku') ? 'disabled' : 'between_tools' }, system: SYSTEM, messages: sofar ? [{ role: 'user', content: wish }, { role: 'assistant', content: sofar }, { role: 'user', content: MORE }] : [{ role: 'user', content: wish }] }),
      signal: cut.signal,
    });
    if (!r.ok || !r.body) throw new Error(`claude_${r.status}_${(await r.text()).slice(0, 200)}`);
    const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
    let buf = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      let at: number;
      while ((at = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, at).trim();
        buf = buf.slice(at + 1);
        if (!line.startsWith('data:')) continue;
        let ev: Json;
        try {
          ev = JSON.parse(line.slice(5));
        } catch {
          continue;
        }
        if (ev.type === 'message_start') tin = Number(((ev.message as Json)?.usage as Json)?.input_tokens || 0);
        if (ev.type === 'content_block_delta' && (ev.delta as Json)?.type === 'text_delta') html += String((ev.delta as Json).text || '');
        if (ev.type === 'message_delta') {
          tout = Number((ev.usage as Json)?.output_tokens || tout);
          stop = String((ev.delta as Json)?.stop_reason || stop);
        }
      }
    }
  } catch (e) {
    if (!cut.signal.aborted) throw e;
    stop = 'out_of_time';
  } finally {
    clearTimeout(timer);
  }
  return { html, tin, tout: tout || Math.round(html.length / 3.6), stop };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method === 'GET') {
    const id = new URL(req.url).searchParams.get('id') || '';
    if (!/^[0-9a-f-]{36}$/.test(id)) return J({ ok: false }, 400);
    const r = await rest(`spike_apps?id=eq.${id}&select=model,wish,html,ms,tin,tout,stop`);
    const rows = (await r.json().catch(() => [])) as Json[];
    return rows[0] ? J({ ok: true, ...rows[0] }) : J({ ok: false }, 404);
  }
  const b = (await req.json().catch(() => ({}))) as Json;
  if (!(await allowed(b.secret))) return J({ ok: false, error: 'no' }, 403);
  const t0 = Date.now();
  // Carrying on with an app that was cut short: { secret, cont: <its id> }.
  if (typeof b.cont === 'string' && /^[0-9a-f-]{36}$/.test(b.cont)) {
    const got = (await (await rest(`spike_apps?id=eq.${b.cont}&select=*`)).json().catch(() => [])) as Json[];
    const old = got[0];
    if (!old) return J({ ok: false }, 404);
    try {
      const a = await write(String(old.model), String(old.wish), Math.min(Number(b.max) || 32000, 40000), String(old.html));
      const next = { html: String(old.html) + a.html, ms: Number(old.ms) + (Date.now() - t0), tin: Number(old.tin) + a.tin, tout: Number(old.tout) + a.tout, stop: a.stop };
      await rest(`spike_apps?id=eq.${b.cont}`, { method: 'PATCH', body: JSON.stringify(next) });
      return J({ ok: true, id: b.cont, ms: next.ms, tout: next.tout, stop: next.stop, chars: next.html.length });
    } catch (e) {
      await rest(`spike_apps?id=eq.${b.cont}`, { method: 'PATCH', body: JSON.stringify({ err: String((e as Error)?.message || e).slice(0, 300) }) });
      return J({ ok: false, id: b.cont }, 500);
    }
  }
  const model = MODELS.includes(String(b.model)) ? String(b.model) : MODELS[0];
  const wish = str(b.wish, 1200);
  let row: Json;
  try {
    const a = await write(model, wish, Math.min(Number(b.max) || 32000, 40000));
    row = { batch: str(b.batch, 40), model, wish, html: a.html, ms: Date.now() - t0, tin: a.tin, tout: a.tout, stop: a.stop };
  } catch (e) {
    row = { batch: str(b.batch, 40), model, wish, html: '', ms: Date.now() - t0, tin: 0, tout: 0, stop: 'error', err: String((e as Error)?.message || e).slice(0, 300) };
  }
  const saved = await rest('spike_apps', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify(row) });
  const out = (await saved.json().catch(() => [])) as Json[];
  return J({ ok: !row.err, id: out[0]?.id, model, ms: row.ms, tin: row.tin, tout: row.tout, stop: row.stop, err: row.err, chars: String(row.html).length });
});
