// Test tooling: how close a photo of a weighed meal is read (26 December 2026). The app never calls this. Deployed over `lab` for a run and `lab` put
// back after. The meals are Nutrition5k's (Google Research, CC BY 4.0): each was weighed, so what is in it is known. tests/food.md has the results.
// Only a caller who knows the secret kept in the settings table (key "lab") gets an answer. Every call is written down with its cost.
import { FOOD_SCHEMA, FOOD_SYS } from '../net/food.ts';

type Json = Record<string, unknown>;
const PRICE: Record<string, [number, number]> = { 'claude-haiku-5-5': [0.1, 0.5], 'claude-sonnet-5-6': [2, 10] };
const J = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
const env = (k: string) => Deno.env.get(k) || '';
function dbKey(): string {
  try {
    const all = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}');
    if (typeof all.default === 'string') return all.default;
  } catch {
    /* the older key, then */
  }
  return env('SUPABASE_SERVICE_ROLE_KEY');
}
const rest = (path: string, init: RequestInit = {}) => fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, { ...init, headers: { apikey: dbKey(), authorization: `Bearer ${dbKey()}`, 'content-type': 'application/json' } });

const OLD_SYS = `You read what someone ate, from a photo of their food or from their own words, for their food diary.
- List each food or drink you can see or they named, with a realistic amount in grams (millilitres count as grams for drinks) for what is shown or said, using a normal adult portion when nothing says otherwise, and its kcal, protein, carbs and fat in grams for that amount. Use typical UK values. Count cooking oil, butter and sauces you can see.
- name: plain short names a person would use ("Chicken tikka masala", "Basmati rice", "Semi-skimmed milk").
- sure: "high" when the food and the amount are clear, "medium" when the amount is a fair guess, "low" when you are guessing what it is.
- note: one short useful sentence, or empty.`;
const { size: _size, ...oldProps } = FOOD_SCHEMA.properties;
const OLD_SCHEMA = { ...FOOD_SCHEMA, properties: oldProps, required: FOOD_SCHEMA.required.filter((x) => x !== 'size') };

Deno.serve(async (req) => {
  const b = (await req.json().catch(() => ({}))) as Json;
  const rows = (await (await rest('settings?key=eq.lab&select=value')).json().catch(() => [])) as { value?: { secret?: string } }[];
  const secret = rows[0]?.value?.secret;
  if (typeof secret !== 'string' || secret.length < 20 || b.secret !== secret) return J({ ok: false }, 403);
  const model = b.model === 'claude-sonnet-5-6' ? b.model : 'claude-haiku-5-5';
  const think = b.think === true || model !== 'claude-haiku-5-5';
  const old = b.old === true;
  const one = async (dish: string) => {
    const link = /^https:\/\/(?:thumb|upload)\.wikimedia\.org\/[\w%./()&,-]+$/.test(dish);
    const words = !link && !/^\d+$/.test(dish);
    const content = words
      ? [{ type: 'text', text: `What they ate, in their words: ${dish}` }]
      : [
          { type: 'image', source: { type: 'url', url: link ? dish : `https://storage.googleapis.com/nutrition5k_dataset/nutrition5k_dataset/imagery/realsense_overhead/dish_${dish}/rgb.png` } },
          { type: 'text', text: 'What is in this photo?' },
        ];
    const t0 = Date.now();
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env('ANTHROPIC_API_KEY'), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model,
        max_tokens: 4000,
        thinking: think ? { type: 'adaptive' } : { type: 'disabled' },
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: old ? OLD_SCHEMA : FOOD_SCHEMA } },
        system: old ? OLD_SYS : FOOD_SYS,
        messages: [{ role: 'user', content }],
      }),
      signal: AbortSignal.timeout(90000),
    });
    const j = (await r.json().catch(() => ({}))) as Json;
    if (!r.ok) return { dish, err: `${r.status} ${String(((j.error as Json) || {}).message).slice(0, 120)}` };
    const u = (j.usage || {}) as Record<string, number>;
    const cost = ((u.input_tokens || 0) * PRICE[model][0] + (u.output_tokens || 0) * PRICE[model][1]) / 1e6;
    await rest('ai_calls', { method: 'POST', body: JSON.stringify({ code: 'test', device: 'test-food', kind: 'test_food', model, ok: true, tokens_in: u.input_tokens || 0, tokens_out: u.output_tokens || 0, cost_usd: cost, ms: Date.now() - t0 }) });
    const text = ((j.content as Json[]) || []).filter((x) => x.type === 'text').map((x) => x.text).join('');
    let out: Json = {};
    try {
      out = JSON.parse(text);
    } catch {
      return { dish, err: 'not json ' + String(j.stop_reason) };
    }
    return { dish, ms: Date.now() - t0, cost, size: out.size, items: ((out.items as Json[]) || []).map((x) => [x.name, x.grams, x.kcal, x.fat]) };
  };
  return J({ ok: true, model, think, old, out: await Promise.all(((b.dishes as string[]) || []).slice(0, 20).map((d) => one(String(d)).catch((e) => ({ dish: d, err: String(e).slice(0, 100) })))) });
});
