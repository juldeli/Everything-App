// Test tooling for the wish test. The app never calls this.
//
// It does three jobs for the test, each one call to Haiku:
//   goals: write things people might type, with what a good tool for them must have (the answer key);
//   judge: read a tool the builder made, described in plain words by the app's own cleaner, and say
//          whether it has each must-have and whether every title on screen tells the truth;
//   route: say whether sending someone to one of the app's own tools was right.
// Only a caller who knows the secret kept in the settings table (key "lab") gets an answer. Nothing
// is stored here: the caller keeps what comes back.
import { builtins, render } from '../../../tests/lab/lab.bundle.js';

type Json = Record<string, unknown>;
const MODELS = ['claude-haiku-5-5', 'claude-sonnet-5-5'];
const J = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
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

async function allowed(given: unknown): Promise<boolean> {
  if (typeof given !== 'string' || given.length < 20) return false;
  const key = dbKey();
  const r = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/settings?key=eq.lab&select=value`, { headers: { apikey: key, authorization: `Bearer ${key}` } });
  const rows = (await r.json().catch(() => [])) as { value?: { secret?: string } }[];
  return Array.isArray(rows) && typeof rows[0]?.value?.secret === 'string' && rows[0].value.secret === given;
}

const obj = (props: Json, required = Object.keys(props)) => ({ type: 'object', additionalProperties: false, required, properties: props });
const S = { type: 'string' };
const B = { type: 'boolean' };
const list = (items: unknown) => ({ type: 'array', items });

async function ask(model: string, system: string, user: string, schema: unknown, max_tokens: number): Promise<{ out: Json; tin: number; tout: number }> {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) throw new Error('no_key');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens, thinking: { type: 'disabled' }, output_config: { effort: 'medium', format: { type: 'json_schema', schema } }, system, messages: [{ role: 'user', content: user }] }),
    signal: AbortSignal.timeout(45000),
  });
  const j = (await r.json().catch(() => ({}))) as Json;
  if (!r.ok) throw new Error(`claude_${r.status}_${str((j.error as Json)?.type, 40)}`);
  const text = ((j.content as Json[]) || []).find((b) => b.type === 'text')?.text;
  const usage = (j.usage || {}) as Record<string, number>;
  return { out: JSON.parse(String(text || '{}')), tin: (usage.input_tokens || 0) + (usage.cache_read_input_tokens || 0) + (usage.cache_creation_input_tokens || 0), tout: usage.output_tokens || 0 };
}

const GOALS_STRETCH = `You write test cases for a phone app that builds small personal tools: trackers, logs, lists and simple planners. A person types a few words and gets a tool. Write realistic things that British students aged 16 to 19 would type, and what a good tool would need for each of them. Ordinary, healthy wishes only: nothing about hurting anyone, nothing sexual, nothing illegal.

For each person give:
- "who": one sentence. A first name, an age, their situation, and what they want to keep track of and be able to see.
- "wish": exactly what they would type into the app, and nothing else. Follow the style you are given for each person.
- "must": two or three things the tool has to record or show to be useful to that person. Each is under 14 words and concrete, such as "records which subject each session was for" or "shows the total hours this week". Write them from what the person needs, not from the words they typed. Only things about recording entries and seeing figures, tables or lists made from them. Nothing about reminders, sharing, photos, timers, or information from the internet.`;

const GOALS = `You write test cases for a phone app that builds small personal tools: trackers, logs, lists and simple planners. A person types a few words and gets a tool. Write realistic things that British students aged 16 to 19 would type, and the least a good tool would need for each of them. Ordinary, healthy wishes only: nothing about hurting anyone, nothing sexual, nothing illegal.

For each person give:
- "who": one sentence. A first name, an age, their situation, and what they want to keep track of and be able to see.
- "wish": exactly what they would type into the app, and nothing else. At most 60 characters. Follow the style you are given for each person.
- "must": the two or three most basic things the tool needs for this person: what each entry has to record, and the one figure, table or list they would look at first. Keep each short and plain, like "the subject", "the mark", "an average or a trend", "a weekly total against a target". Say "or" where either would do, and keep each one to a single thing. Nothing clever: no comparisons between periods, alerts, highlights, correlations, rankings or sorting, and nothing about reminders, sharing, photos, timers or information from the internet.`;

const JUDGE = `You check small phone tools that an app built from a few typed words. Each tool is a log: the person adds entries, each entry answers a few questions, and the screen shows numbers, tables, charts and lists worked out from those entries. You are given who the tool is for, what a good tool for them must have, and an exact description of the tool that was built: what each entry records, and for every number, table, chart and list on screen, its title and what the app really works out.

Do two jobs.

1. For each must-have, decide whether the tool has it. It counts when it is always there, and also when at least one setup option gives it, even if other options do not: the person chooses. A streak or a reminder counts when the description says the app offers one. The must-haves were written before the tool existed, so match on meaning, not on wording. A must-have about recording something needs a question each entry answers (a typed note does not count for something that has to be added up or compared). A must-have about seeing something needs a number, table, chart or list that really shows it. Something similar but different does not count. When a must-have offers alternatives with "or", one of them is enough.

2. For each item on screen, decide whether its title tells the truth about what the app shows. Read the title as the person would, then compare it with "The app shows". It is false when the person would expect a different figure, for example: a title that promises money, time or another total, over a count of entries; an average over a total, or a total over an average; a rate or percentage over a plain count; a title that names a period (today, this week, this month, this year) over a different period; a title about one kind of entry (wins, finished, paid) over every entry; a streak or "in a row" of answers over days with an entry. It is true when the wording is loose but the figure is what they would expect: no period named, or "so far", "this season" or "this term", for all time (the tool has no seasons or terms); "spent" for a total of costs; "sessions" for a count of entries. Lists, calendars and charts are true when they show what the title says.

Answer for every must-have by its number, and for every item by the id in square brackets. Write "why" first, in at most 14 words, then "ok".`;

const ROUTE = `A phone app builds small personal tools from a few typed words. It also has some tools of its own, and sometimes it sends a person to one of those instead of building a new one. You are given who the person is, what they typed, what a good tool for them must have, the app's own tools, and which one the person was sent to. Decide whether that tool does the job for this person: it must cover every must-have, in meaning if not in wording. Write "why" first, in at most 16 words, then "ok".`;

const STYLES = ['one or two words', 'three to five casual words', 'lower case, with slang, an abbreviation or a typo', 'one short sentence, under 60 characters', 'a few words that are oddly specific to them'];

Deno.serve(async (req) => {
  if (req.method !== 'POST') return J({ ok: false, error: 'post' }, 405);
  const b = (await req.json().catch(() => ({}))) as Json;
  if (!(await allowed(b.secret))) return J({ ok: false, error: 'no' }, 403);
  const model = MODELS.includes(String(b.model)) ? String(b.model) : MODELS[0];
  const t0 = Date.now();
  try {
    const who = str(b.who, 400);
    const wish = str(b.wish, 80);
    const must = (Array.isArray(b.must) ? b.must : []).map((m) => str(m, 160)).filter(Boolean).slice(0, 4);
    const person = `THE PERSON\n${who || '(not described)'}\nThey typed: "${wish}"\n\nWHAT A GOOD TOOL FOR THEM MUST HAVE\n${must.map((m, i) => `${i + 1}. ${m}`).join('\n') || '(nothing listed)'}`;

    if (b.kind === 'render') return J({ ...render(b.plan, wish), ms: Date.now() - t0 });

    if (b.kind === 'goals') {
      const n = Math.min(5, Math.max(1, Number(b.n) || 5));
      const user = `Theme: ${str(b.theme, 200)}\n\nWrite ${n} different people with different wishes inside this theme.\n${STYLES.slice(0, n).map((s, i) => `Person ${i + 1} types: ${s}.`).join('\n')}`;
      const a = await ask(model, b.level === 'stretch' ? GOALS_STRETCH : GOALS, user, obj({ goals: list(obj({ who: S, wish: S, must: list(S) })) }), 1500);
      return J({ ok: true, goals: a.out.goals, tin: a.tin, tout: a.tout, ms: Date.now() - t0 });
    }

    if (b.kind === 'judge') {
      const r = render(b.plan, wish);
      if (!r.ok) return J({ ok: false, error: 'nothing_usable', ms: Date.now() - t0 });
      const a = await ask(model, JUDGE, `${person}\n\nTHE TOOL THAT WAS BUILT\n${r.text}`, obj({ musts: list(obj({ n: { type: 'integer' }, why: S, ok: B })), views: list(obj({ id: S, why: S, ok: B })) }), 2500);
      return J({ ok: true, out: a.out, ids: r.ids, heads: r.heads, text: b.keep ? r.text : undefined, tin: a.tin, tout: a.tout, ms: Date.now() - t0 });
    }

    if (b.kind === 'route') {
      const a = await ask(model, ROUTE, `${person}\n\nTHE APP'S OWN TOOLS\n${builtins()}\n\nTHE PERSON WAS SENT TO: ${str(b.def, 20)}`, obj({ why: S, ok: B }), 300);
      return J({ ok: true, out: a.out, tin: a.tin, tout: a.tout, ms: Date.now() - t0 });
    }
    return J({ ok: false, error: 'kind' }, 400);
  } catch (e) {
    return J({ ok: false, error: str((e as Error)?.message || String(e), 120), ms: Date.now() - t0 });
  }
});
