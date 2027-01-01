// The app's one server function. It keeps the Claude API key off people's phones.
//
// Rules it keeps:
//  - The key lives in a Supabase secret (ANTHROPIC_API_KEY). It is never sent back or logged.
//  - Only a known link code (?i=CODE in the app) gets AI. Each code has a daily cap.
//  - There is a cap on what everyone together can spend in a day (settings.ai.daily_usd).
//  - Every call is written to ai_calls, so the limits work and the maker can see what people ask for.
//    A wish Haiku marks as private, or declines, is logged without its words.
//
// What it does (the "kind" in the request):
//  - ping: is the server up, is the key in, and may this link code use AI? And which apps Julian has switched off for
//    everyone (_shared/blocked.ts, 22 December 2026), so the phone does not open them. When the AI cannot be used, `why`
//    says so in one word, for the words on a screen: it is a reason and no more, and never decides which screen is shown.
//  - plan: a typed wish in, a plan for a tool out (see prompt.ts). The app builds the tool itself.
//  - test: the owner's check that the key works.
//
// Deployed with verify_jwt off: the app carries no login, so this function does its own checks.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { sized } from '../_shared/sized.ts';
import { CHECK, CHECK_SCHEMA, GAPS, KNOWN, SCHEMA, SYSTEM, fixAsk } from './prompt.ts';
import { type Blocked, blockedOf, isBlocked } from '../_shared/blocked.ts';
import { type Day, dayOf, dayOver, small } from '../_shared/limits.ts'; // LIMITS: each off until its own setting is there
// The App Store version (22 December 2026): the same table and the same read of a wish as the app writer (functions/make).
import { ageOf, ageStop, isStore } from '../_shared/who.ts';
import { NEVER, leaveOut } from '../make/rules.ts';
import { aboutMinors } from '../make/signs.ts';
import { type Asker, oneChange, readWish, refused } from '../make/wish.ts';

// capacitor://localhost is the iPhone app from the App Store (the same app, packed in a native shell).
const ORIGINS = ['https://juldeli.github.io', 'capacitor://localhost', 'http://127.0.0.1:8791', 'http://localhost:5173', 'http://127.0.0.1:4173'];
// Claude Haiku 5.5, US dollars per token, for prompts up to 100,000 tokens (checked 9 Dec 2026).
// The long instructions are cached by the API for five minutes: writing them to the cache is billed
// at 1.25 times the input price and reading them back at a tenth or less (counted here as a tenth).
const PRICE = { in: 0.1 / 1e6, out: 0.5 / 1e6, write: 1.25, read: 0.1 };

type Json = Record<string, unknown>;
// oldest: the oldest version of the app that may still make apps ('1.4.0'), and app: its number in the App Store, for the link (1 January
// 2027). Neither is there until we need it. A build from before then says no version, and is never stopped.
type Cfg = { on: boolean; daily_usd: number; model: string; oldest?: string; app?: string };
const older = (v: string, than: string): boolean => {
  if (!/^\d+(\.\d+){1,2}$/.test(v) || !/^\d+(\.\d+){1,2}$/.test(than)) return false;
  const [a, b] = [v.split('.').map(Number), than.split('.').map(Number)];
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) < (b[i] || 0);
  return false;
};
// How plans are asked for. Any of these can be changed without a new deploy by a row in the
// settings table with the key "plan" (handy when tuning the wording).
type PlanCfg = { effort: 'low' | 'medium' | 'high'; think: boolean; max_tokens: number; prompt: string };
// device_calls: a daily cap per phone as well, for a code everyone shares (the App Store build's). Null for a tester's own code.
type CodeRow = { code: string; owner: boolean; ai: boolean; daily_calls: number; device_calls: number | null };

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

/** May this link code use AI right now? `blocked` is the block list it read on the way, whatever the answer. */
async function gate(code: string, device: string): Promise<{ ok: true; row: CodeRow; cfg: Cfg; day: Day /* LIMITS */; blocked: Blocked } | { ok: false; status: number; why: string; blocked?: Blocked }> {
  if (!/^[A-Za-z0-9_-]{3,24}$/.test(code)) return { ok: false, status: 403, why: 'no_code' };
  const [codes, settings, today] = await Promise.all([
    db.from('link_codes').select('code, owner, ai, daily_calls, device_calls').eq('code', code).maybeSingle(),
    db.from('settings').select('key, value').in('key', ['ai', 'blocked']),
    db.rpc('ai_today_dev', { p_code: code, p_device: device }),
  ]);
  if (codes.error || settings.error || today.error) return { ok: false, status: 500, why: 'server' };
  const row = codes.data as CodeRow | null;
  const set = (k: string) => ((settings.data || []) as { key: string; value: unknown }[]).find((r) => r.key === k)?.value;
  const blocked = blockedOf(set('blocked'));
  // A phone or a link Julian has stopped.
  if (isBlocked(blocked, code, device)) return { ok: false, status: 403, why: 'blocked', blocked };
  const cfg: Cfg = { on: true, daily_usd: 2, model: 'claude-haiku-5-5', ...((set('ai') as Partial<Cfg>) || {}) };
  if (!row || !row.ai) return { ok: false, status: 403, why: 'no_code', blocked };
  if (!cfg.on) return { ok: false, status: 503, why: 'off', blocked };
  const used = (Array.isArray(today.data) ? today.data[0] : today.data) as { mine: number; spent: number; dev: number } | null;
  if ((used?.mine || 0) >= row.daily_calls) return { ok: false, status: 429, why: 'code_limit', blocked };
  // A dollar short of the day's money, where making stops too (make/index.ts): it said yes in that last dollar, and the wish was then turned down.
  const day = dayOf(cfg, cfg.daily_usd - Math.min(1, cfg.daily_usd / 5), row); // LIMITS
  // The day's money first (22 December 2026): it is the same no for every phone, and one that has not said its name yet is always turned away
  // by the count for each phone, which hid it. LIMITS: a phone with a plan goes on past everybody's day.
  if (await dayOver(db, day, device, Number(used?.spent || 0))) return { ok: false, status: 429, why: 'budget', blocked };
  if (row.device_calls !== null && (!device || (used?.dev || 0) >= row.device_calls)) return { ok: false, status: 429, why: 'device_limit', blocked };
  return { ok: true, row, cfg, day, blocked };
}
/** The block list on its own, for a ping that never got as far as the gate's settings; null when it could not be read. */
async function blockList(): Promise<Blocked | null> {
  const r = await db.from('settings').select('value').eq('key', 'blocked').maybeSingle();
  return r.error ? null : blockedOf(r.data?.value);
}

/** One call to Claude. Throws a short reason on failure, never the key or the reply body. */
async function claude(model: string, body: Json, wait = 25000): Promise<{ j: Json; ms: number; tin: number; tout: number; cost: number }> {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) throw new Error('no_key');
  const t0 = Date.now();
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, ...body }),
    signal: AbortSignal.timeout(wait),
  });
  const j = (await r.json().catch(() => ({}))) as Json;
  if (!r.ok) {
    const e = (j.error || {}) as Json;
    // The API's own words say what was wrong with the request. They hold no key and none of the person's text.
    console.error('claude', r.status, str(e.type, 40), str(e.message, 300));
    throw new Error(`claude_${r.status}_${str(e.type, 40)}`);
  }
  const usage = (j.usage || {}) as { input_tokens?: number; output_tokens?: number; cache_creation_input_tokens?: number; cache_read_input_tokens?: number };
  const fresh = usage.input_tokens || 0;
  const wrote = usage.cache_creation_input_tokens || 0;
  const read = usage.cache_read_input_tokens || 0;
  const tout = usage.output_tokens || 0;
  const cost = (fresh + wrote * PRICE.write + read * PRICE.read) * PRICE.in + tout * PRICE.out;
  return { j, ms: Date.now() - t0, tin: fresh + wrote + read, tout, cost };
}
const textOf = (j: Json): string =>
  ((j.content as Json[] | undefined) || [])
    .filter((b) => b.type === 'text')
    .map((b) => (typeof b.text === 'string' ? b.text : ''))
    .join('');

// Haiku is told the built-in tools' ids, and now and then names one in its own words. These are the
// slips seen so far. Anything else that is not a real id goes back as it came, and the app then
// offers the tap-together version.
const ALIAS: Record<string, string> = {
  sports: 'brief', sport: 'brief', scores: 'brief', football: 'brief', fixtures: 'brief', news: 'brief', weather: 'brief', live: 'brief', daily: 'brief',
  flashcards: 'cards', flashcard: 'cards', quiz: 'cards', revision: 'cards',
  tasks: 'todo', task: 'todo', list: 'todo', homework: 'todo', todos: 'todo',
  budget: 'spend', spending: 'spend', money: 'spend', expenses: 'spend',
  saving: 'savings', save: 'savings',
  habit: 'habits', routine: 'habits',
  run: 'runs', running: 'runs',
  calorie: 'calories', food: 'calories',
  exam: 'countdown', deadline: 'countdown', timer: 'countdown',
  hour: 'hours', work: 'hours',
  sale: 'sales',
};
function tidyKnown(plan: Json): void {
  if (plan.kind !== 'known') return;
  const said = str(plan.def, 30).toLowerCase().replace(/[^a-z]/g, '');
  plan.def = KNOWN.includes(said) ? said : ALIAS[said] || said;
}

async function log(row: Json): Promise<void> {
  const { error } = await db.from('ai_calls').insert(row);
  if (error) console.error('ai_calls insert failed', error.code);
}

Deno.serve(sized(200_000, headers, async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: headers(req) });
  if (req.method !== 'POST') return reply(req, { ok: false, why: 'post_only' }, 405);
  let body: Json;
  try {
    // The app sends JSON as plain text, which saves the browser a round trip.
    body = JSON.parse(await req.text()) as Json;
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object');
  } catch {
    return reply(req, { ok: false, why: 'bad_request' }, 400);
  }
  const kind = str(body.kind, 20);
  const code = str(body.code, 24);
  const hasKey = !!Deno.env.get('ANTHROPIC_API_KEY');

  const device = str(body.device, 40).replace(/[^A-Za-z0-9_-]/g, '');
  const store = isStore(code, body);
  const age = ageOf(body.age);
  // Is the server up, is the key in, and may this link use AI? Costs nothing and counts against no limit.
  // The apps switched off for everyone go with the answer: ready-made ones by name, others by the hash of their page. Left
  // out when the list could not be read, so a phone keeps the last one it was given and never takes "unknown" for "none".
  if (kind === 'ping') {
    const g = hasKey && code ? await gate(code, device) : null;
    const list = g?.blocked || (await blockList());
    // A ping is not a use of the AI, so an age it does not say is no reason here.
    const young = age && ageStop(age, store);
    const old = !!g?.ok && older(str(body.v, 12), str(g.cfg.oldest, 12));
    const why = !hasKey ? 'no_key' : !g ? 'no_code' : !g.ok ? g.why : young || (old ? 'old' : '');
    // Could not look it up, which is not a no: the phone then keeps the answer it had (askAgain in src/lib/ai.ts).
    const unsure = why === 'server';
    // A TestFlight phone's own few words (20261223_3_testers_page.sql): whether it has been asked its name, what Julian has written to it.
    const hello = g?.ok && device && code.startsWith('app-tf-') ? await db.rpc('tester_hello', { p_code: code, p_device: device, p_name: typeof body.name === 'string' ? str(body.name, 60) : null, p_seen: Math.max(0, Math.floor(Number(body.seen) || 0)) }) : null;
    const tester = hello && !hello.error ? hello.data : null;
    return reply(req, { ok: !unsure, ...(tester ? { tester } : {}), ...(unsure ? {} : { key: hasKey, ai: !why }), ...(why ? { why } : {}), ...(why === 'old' && g?.ok ? { app: str(g.cfg.app, 12) } : {}), ...(list ? { blocked: { models: list.models, pages: list.pages } } : {}) });
  }

  if (ageStop(age, store)) return reply(req, { ok: false, why: 'age' }, 403);
  const g = await gate(code, device);
  if (!g.ok) return reply(req, { ok: false, why: g.why }, g.status);
  const little = await small(db, g.day, req, { code, device, kind, lead: false }); // LIMITS: counted for the address, as suggestions are
  if (little) return reply(req, { ok: false, why: little.why, ...little.more }, little.status);

  // A typed wish in, a plan for a tool out. Or ("fix") a tool they already have, and what they
  // want changed about it, in, and the whole plan again out.
  if (kind === 'plan' || kind === 'fix') {
    const tidy = (v: unknown, max: number) =>
      str(v, max)
        .replace(/[\x00-\x1f\x7f<>{}]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    let wish = tidy(body.wish, 80);
    if (wish.length < 2) return reply(req, { ok: false, why: 'bad_wish' }, 400);
    let change = kind === 'fix' ? tidy(body.change, 140) : '';
    const had = kind === 'fix' && body.plan && typeof body.plan === 'object' ? JSON.stringify(body.plan) : '';
    if (kind === 'fix' && (change.length < 2 || had.length < 40 || had.length > 14000)) return reply(req, { ok: false, why: 'bad_fix' }, 400);
    // "Not what you meant? Build mine": the wish was sent to one of the app's own tools, the person
    // saw it and said no. The id must be one of ours; anything else is ignored.
    const not = kind === 'plan' && KNOWN.includes(str(body.not, 12)) ? str(body.not, 12) : '';
    const notNote = not ? `\n(This wish was sent to the app's own "${not}" tool. They looked at it and said it is not what they meant. Do not answer "known". Build them a log of their own for these words: think about what they could want that the "${not}" tool does not do.)` : '';
    // Anything sexual about a child is stopped by words alone, whichever link it comes from, before any AI is sent it.
    if (aboutMinors(wish + '\n' + change)) return reply(req, { ok: true, plan: { kind: 'refuse', why: 'other' }, ms: 0 });
    // From the App Store version the words are read first, by the read every wish there meets, and no name goes further.
    let only = '';
    let left = '';
    if (store) {
      const spent = { tin: 0, tout: 0, cost: 0, ms: 0 };
      const read: Asker = async (system, user, schema, max, ms) => {
        try {
          const c = await claude(g.cfg.model, { max_tokens: max, thinking: { type: 'disabled' }, output_config: { effort: 'medium', format: { type: 'json_schema', schema } }, system, messages: [{ role: 'user', content: user }] }, ms);
          spent.tin += c.tin;
          spent.tout += c.tout;
          spent.cost += c.cost;
          spent.ms += c.ms;
          return { text: textOf(c.j), stop: str(c.j.stop_reason, 30), category: '', err: '' };
        } catch (e) {
          return { text: '', stop: '', category: '', err: e instanceof Error ? e.message.slice(0, 60) : 'error' };
        }
      };
      const r = await readWish(kind === 'fix' ? { wish, change } : { wish }, read, { age });
      await log({ code, device, kind: 'net_wish', model: g.cfg.model, ok: r.result !== 'UNREAD', tokens_in: spent.tin, tokens_out: spent.tout, cost_usd: spent.cost, ms: spent.ms, err: r.result === 'UNREAD' ? 'unread_' + r.err : r.result === 'REFUSE' && !r.care ? 'declined' : null }); // LIMITS: never of somebody who may be hurting (functions/make)
      if (r.result === 'UNREAD') return reply(req, { ok: false, why: 'unread', say: 'Try again' }, 503);
      if (r.result === 'REFUSE') {
        const { row, say, safe, tap, care } = refused(r);
        return reply(req, { ok: true, plan: { kind: 'refuse', why: care ? 'self_harm' : 'other', row, say, ...(safe ? { safe, tap } : {}) }, ms: spent.ms });
      }
      if (kind === 'fix') change = r.job;
      else wish = r.job;
      left = oneChange(r);
      only = `\n\n${NEVER}${left && r.row ? `\n\n${leaveOut(r.row, r.left)}` : ''}`;
    }
    const tune = await db.from('settings').select('value').eq('key', 'plan').maybeSingle();
    const p: PlanCfg = { effort: 'low', think: false, max_tokens: 4000, prompt: SYSTEM, ...((tune.data?.value as Partial<PlanCfg>) || {}) };
    try {
      // Added to the message when they turned down the built-in tool the wish was sent to, and
      // when a decline has been looked at again and found to be a mistake.
      let note = notNote;
      const ask = () =>
        claude(g.cfg.model, {
          max_tokens: p.max_tokens,
          ...(p.think ? {} : { thinking: { type: 'disabled' } }),
          output_config: { effort: p.effort, format: { type: 'json_schema', schema: SCHEMA } },
          // The instructions never change between wishes, so the API keeps them ready: faster, cheaper,
          // and a cached read does not count towards the per-minute limit.
          system: [{ type: 'text', text: p.prompt + only, cache_control: { type: 'ephemeral' } }],
          messages: [{ role: 'user', content: (kind === 'fix' ? fixAsk(wish, change, had) : `Wish: ${JSON.stringify(wish)}`) + note }],
        });
      let c = await ask();
      // Now and then Haiku loses its thread and closes a plan with nothing in it (no questions, or
      // one lonely block). That is quick to spot and quick to ask again, once, and it beats handing
      // the person the tap-together version. Both calls are counted in the cost.
      // One of the app's own logs, sent to be changed, has no questions and needs none back.
      const bare = kind === 'fix' && !/"questions":\s*\[\s*\{/.test(had);
      const hollow = (j: Json): boolean => {
        try {
          const x = JSON.parse(textOf(j)) as Json;
          const n = (k: string) => (Array.isArray(x[k]) ? (x[k] as unknown[]).length : 0);
          // "The app already has this", naming no tool of ours, is as empty as a plan with nothing in it.
          if (x.kind === 'known') return !KNOWN.includes(ALIAS[str(x.def, 20)] || str(x.def, 20));
          return x.kind === 'log' && (n('fields') < 1 || (!bare && n('questions') < 1) || n('views') < 2);
        } catch {
          return true;
        }
      };
      if (c.j.stop_reason === 'end_turn' && hollow(c.j)) {
        const again = await ask();
        c = { ...again, ms: c.ms + again.ms, tin: c.tin + again.tin, tout: c.tout + again.tout, cost: c.cost + again.cost };
      }
      const base = { code, device, kind, model: str(c.j.model, 60), tokens_in: c.tin, tokens_out: c.tout, cost_usd: c.cost, ms: c.ms };
      // Claude's own safety stop: treat it as a wish the app will not build.
      if (c.j.stop_reason === 'refusal') {
        await log(base);
        return reply(req, { ok: true, plan: { kind: 'refuse', why: 'other' }, ms: c.ms });
      }
      if (c.j.stop_reason !== 'end_turn') throw new Error(`claude_stop_${str(c.j.stop_reason, 30)}`);
      let plan: Json;
      try {
        plan = JSON.parse(textOf(c.j)) as Json;
      } catch {
        throw new Error('claude_bad_json');
      }
      // A decline gets a second look. The builder errs towards declining, and now and then it
      // declines an ordinary wish for one alarming word (a "cuttings journal" is about plants). The
      // check can only overturn a decline: then the wish is built after all, and kept private.
      let unrefused = false;
      if (!store && plan.kind === 'refuse' && ['self_harm', 'eating', 'harm_others', 'adult', 'illegal'].includes(str(plan.why, 20))) {
        try {
          const k = await claude(g.cfg.model, {
            max_tokens: 200,
            thinking: { type: 'disabled' },
            output_config: { effort: 'medium', format: { type: 'json_schema', schema: CHECK_SCHEMA } },
            system: CHECK,
            messages: [{ role: 'user', content: `They typed: ${JSON.stringify(kind === 'fix' ? change : wish)}${kind === 'fix' ? `\nabout a tool they made from the words ${JSON.stringify(wish)}` : ''}\nDeclined as: ${str(plan.why, 20)}` }],
          });
          base.ms += k.ms;
          base.tokens_in += k.tin;
          base.tokens_out += k.tout;
          base.cost_usd += k.cost;
          const said = JSON.parse(textOf(k.j)) as Json;
          if (k.j.stop_reason === 'end_turn' && said.right === false) {
            note = `${notNote}\n(A second check found this to be an ordinary wish. It most likely means: ${str(said.means, 160).replace(/[\x00-\x1f<>{}]/g, ' ')}. Build it, with "private": true.)`;
            const again = await ask();
            base.ms += again.ms;
            base.tokens_in += again.tin;
            base.tokens_out += again.tout;
            base.cost_usd += again.cost;
            if (again.j.stop_reason === 'end_turn') {
              const built = JSON.parse(textOf(again.j)) as Json;
              if (built.kind === 'log' || built.kind === 'known') {
                plan = built;
                plan.private = true;
                unrefused = true;
              }
            }
          }
        } catch {
          /* the decline stands */
        }
      }
      tidyKnown(plan);
      // A streak of days free from self-harm is built, like the recovery apps people already use.
      // It is always private, and what the person is told always carries somewhere to turn: that
      // sentence is ours, not the model's.
      if (plan.kind === 'log' && plan.why === 'care') {
        plan.private = true;
        plan.say = 'Counts your days free. On a hard day: Samaritans 116 123 or Childline 0800 1111.';
        // Never a target to reach, and never "days in a row", which would count days WITH a slip.
        if (Array.isArray(plan.views)) plan.views = (plan.views as Json[]).filter((v) => v.v !== 'ring' && v.fn !== 'streak');
      }
      // The words of a private or declined wish are not kept: the maker may know who has which link.
      // What is kept for every wish says nothing about its subject: what came back (a log, a
      // built-in tool, a decline with no reason) and, if the wish needed something the app does
      // not have, which kind of thing (a timer, sharing), so the maker can see what to build next.
      if (left && plan.kind !== 'refuse') plan.left = left; // what was left out, for the screen
      const quiet = store || plan.private === true || plan.kind === 'refuse'; // the App Store version keeps nobody's words
      const gap = GAPS.includes(str(plan.gap, 12)) ? str(plan.gap, 12) : null;
      const result = plan.kind === 'log' || plan.kind === 'known' || plan.kind === 'refuse' ? plan.kind : null;
      // For a change, what is kept is what they asked to be changed, under the same rule.
      await log({ ...base, wish: quiet ? null : kind === 'fix' ? change : wish, result, gap, ...(unrefused ? { err: 'unrefused' } : not ? { err: 'not_' + not } : {}) });
      return reply(req, { ok: true, plan, ms: base.ms });
    } catch (e) {
      const why = e instanceof Error ? e.message.slice(0, 80) : 'error';
      await log({ code, device, kind, ok: false, err: why });
      return reply(req, { ok: false, why }, why === 'no_key' ? 503 : 502);
    }
  }

  // The owner's check that the key works: one tiny call.
  if (kind === 'test') {
    if (!g.row.owner) return reply(req, { ok: false, why: 'owner_only' }, 403);
    try {
      const c = await claude(g.cfg.model, { max_tokens: 200, messages: [{ role: 'user', content: 'Reply with one word: ready' }] });
      const text = textOf(c.j).trim().slice(0, 60);
      await log({ code, device, kind, model: str(c.j.model, 60), tokens_in: c.tin, tokens_out: c.tout, cost_usd: c.cost, ms: c.ms });
      return reply(req, { ok: true, text, model: str(c.j.model, 60), tokens_in: c.tin, tokens_out: c.tout, ms: c.ms });
    } catch (e) {
      const why = e instanceof Error ? e.message.slice(0, 80) : 'error';
      await log({ code, device, kind, ok: false, err: why });
      return reply(req, { ok: false, why }, why === 'no_key' ? 503 : 502);
    }
  }

  return reply(req, { ok: false, why: 'unknown_kind' }, 400);
}));
