// Test only: the $1 AI art test (Julian, 20 December 2026: "$1 only, as a test, and he sees what it produces").
// Makes one picture on fal (a cheap model or a good one) and hands it back as base64 with what it cost.
// Only a caller who knows the secret kept in the settings table (key "lab") gets an answer.
// Spending is kept in the settings row "art" ({spent, cap}); a picture that would take it past the cap is refused.
// The fal key is the secret FAL_KEY: it is never returned, logged or put in an error.

type Json = Record<string, unknown>;
const URL_ = Deno.env.get('SUPABASE_URL') || '';

function dbKey(): string {
  try {
    const all = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    if (typeof all.default === 'string') return all.default;
  } catch {
    /* fall through to the older key */
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
}
const H = () => {
  const k = dbKey();
  return { apikey: k, authorization: `Bearer ${k}`, 'content-type': 'application/json' };
};

async function setting(key: string): Promise<Json | null> {
  const r = await fetch(`${URL_}/rest/v1/settings?key=eq.${key}&select=value`, { headers: H() });
  if (!r.ok) return null;
  const rows = (await r.json()) as { value: Json }[];
  return rows[0]?.value || null;
}
async function allowed(given: unknown): Promise<boolean> {
  if (typeof given !== 'string' || given.length < 20) return false;
  const v = (await setting('lab')) as { secret?: string } | null;
  return !!v && typeof v.secret === 'string' && v.secret === given;
}

// What each model costs, from fal's own pricing pages (checked 20 December 2026), used when its pricing answer is missing.
const MODELS: Record<string, { id: string; each: (w: number, h: number) => number }> = {
  cheap: { id: 'fal-ai/flux/schnell', each: (w, h) => 0.003 * Math.max(1, Math.ceil((w * h) / 1048576)) },
  good: { id: 'fal-ai/recraft/v3/text-to-image', each: () => 0.04 },
};

function b64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

const reply = (o: Json, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });

Deno.serve(async (req) => {
  let body: Json = {};
  try {
    body = await req.json();
  } catch {
    return reply({ ok: false, why: 'bad_json' }, 400);
  }
  if (!(await allowed(body.secret))) return reply({ ok: false, why: 'no' }, 403);
  // The key is the secret FAL_KEY; a couple of other names people use are read too. Only names are ever reported.
  const NAMES = ['FAL_KEY', 'FAL_API_KEY', 'FAL_AI_KEY', 'FALAI_KEY', 'everything'];
  const name = NAMES.find((n) => (Deno.env.get(n) || '').length > 0) || '';
  const key = name ? Deno.env.get(name) || '' : '';
  if (body.action === 'ping') {
    let seen: string[] = [];
    try {
      seen = Object.keys(Deno.env.toObject()).filter((k) => /fal/i.test(k));
    } catch {
      seen = [];
    }
    return reply({ ok: true, has_key: key.length > 0, name, names_like_fal: seen });
  }
  if (!key) return reply({ ok: false, why: 'no_key' });

  if (body.action === 'price') {
    const out: Json = {};
    for (const [name, m] of Object.entries(MODELS)) {
      try {
        const r = await fetch(`https://api.fal.ai/v1/models/pricing?endpoint_id=${encodeURIComponent(m.id)}`, { headers: { authorization: `Key ${key}` } });
        out[name] = r.ok ? await r.json() : { status: r.status };
      } catch {
        out[name] = { status: 0 };
      }
    }
    return reply({ ok: true, prices: out });
  }

  if (body.action !== 'make') return reply({ ok: false, why: 'action' }, 400);
  const which = String(body.model || '');
  const m = MODELS[which];
  const prompt = typeof body.prompt === 'string' ? body.prompt.slice(0, 900) : '';
  if (!m || prompt.length < 10) return reply({ ok: false, why: 'input' }, 400);
  const w = 1024, h = 1024;
  const cost = m.each(w, h);
  const art = ((await setting('art')) || {}) as { spent?: number; cap?: number };
  const spent = Number(art.spent) || 0;
  const cap = Math.min(1, Number(art.cap) || 1); // never past $1, whatever the row says
  if (spent + cost > cap + 1e-9) return reply({ ok: false, why: 'cap', spent, cap });

  const input: Json =
    which === 'cheap'
      ? { prompt, image_size: 'square_hd', num_inference_steps: 4, num_images: 1, output_format: 'jpeg', enable_safety_checker: true, seed: Number(body.seed) || undefined }
      : { prompt, image_size: 'square_hd', style: typeof body.style === 'string' ? body.style : 'digital_illustration', colors: Array.isArray(body.colors) ? body.colors.slice(0, 5) : [] };
  const t0 = Date.now();
  let r: Response;
  try {
    r = await fetch(`https://fal.run/${m.id}`, { method: 'POST', headers: { authorization: `Key ${key}`, 'content-type': 'application/json' }, body: JSON.stringify(input) });
  } catch {
    return reply({ ok: false, why: 'fal_down', ms: Date.now() - t0 });
  }
  if (!r.ok) {
    let detail = '';
    try {
      detail = (await r.text()).slice(0, 300).replace(/Key\s+\S+/gi, 'Key ***');
    } catch {
      /* nothing to add */
    }
    return reply({ ok: false, why: `fal_${r.status}`, detail, ms: Date.now() - t0 });
  }
  // A picture fal made is paid for, so count it before anything else can fail.
  const now = spent + cost;
  await fetch(`${URL_}/rest/v1/settings?key=eq.art`, { method: 'PATCH', headers: H(), body: JSON.stringify({ value: { spent: Math.round(now * 10000) / 10000, cap } }) });
  const out = (await r.json()) as { images?: { url?: string; content_type?: string; width?: number; height?: number }[]; seed?: number };
  const img = out.images?.[0];
  if (!img?.url) return reply({ ok: false, why: 'no_image', ms: Date.now() - t0, cost, spent: now });
  const got = await fetch(img.url);
  if (!got.ok) return reply({ ok: false, why: 'download', ms: Date.now() - t0, cost, spent: now });
  const mime = got.headers.get('content-type') || img.content_type || 'image/jpeg';
  const data = b64(await got.arrayBuffer());
  return reply({ ok: true, model: m.id, ms: Date.now() - t0, cost, spent: now, w: img.width || w, h: img.height || h, mime, seed: out.seed ?? null, b64: data });
});
