// Many people making an app in the same moment (security gate 1, row 7; 23 December 2026: eight long answers died when up to twelve were being
// written at once, "CPU Time exceeded"). This is put in front of the real `make`, only ever in a test copy of it (make-t4): the AI becomes our
// stand-in (ai.ts, which streams at a real length and costs nothing), and the database a table that lives in the worker, so nothing real is
// read, written or spent. What is tested is the rest: the real function, on Supabase's own machines.
const real = globalThis.fetch;
const HOME = Deno.env.get('SUPABASE_URL') || '';
let turn = 0;
const row: Record<string, unknown[]> = {
  link_codes: [{ code: 'burst', owner: false, ai: true, daily_calls: 100000, device_calls: null, note: '' }],
  settings_ai: [{ key: 'ai', value: { on: true, daily_usd: 1000, model: 'claude-sonnet-5-5' } }],
};
const json = (v: unknown, one = false): Response => new Response(JSON.stringify(v), { status: 200, headers: { 'Content-Type': one ? 'application/vnd.pgrst.object+json' : 'application/json', 'Content-Range': '0-0/0' } });
function base(url: URL, init?: RequestInit): Response {
  const what = url.pathname.replace(/^\/rest\/v1\//, '');
  const one = new Headers(init?.headers).get('accept')?.includes('pgrst.object') || false;
  if (what.startsWith('rpc/')) {
    const f = what.slice(4);
    if (f === 'ai_today_dev') return json([{ mine: 0, spent: 0, dev: 0 }]);
    if (f === 'ai_claim' || f === 'day_count') return json(true);
    if (f === 'net_bump') return json(1);
    return json(null);
  }
  if (init?.method && init.method !== 'GET' && init.method !== 'HEAD') return new Response(null, { status: 201 });
  const rows = what === 'link_codes' ? row.link_codes : what === 'settings' && /eq\.ai$/.test(url.searchParams.get('key') || '') ? row.settings_ai : [];
  return one ? (rows.length ? json(rows[0], true) : json(null)) : json(rows);
}
globalThis.fetch = ((input: Request | URL | string, init?: RequestInit) => {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (url.hostname === 'api.anthropic.com') return real(`${HOME}/functions/v1/${turn++ % 2 ? 'make-t5' : 'make-t6'}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}', signal: init?.signal });
  if (HOME && url.href.startsWith(HOME)) return Promise.resolve(base(url, init));
  return Promise.resolve(new Response('no', { status: 403 })); // nothing else is reached from a test
}) as typeof fetch;
// The long answers come over a line held open by hand (make/quiet.ts): that line goes to the stand-in too.
// deno-lint-ignore no-explicit-any
const D = Deno as any;
const dial = D.connectTls.bind(D);
D.connectTls = async (o: { hostname: string }) => {
  const host = new URL(HOME).host;
  const line = await dial({ ...o, hostname: host });
  let first = true;
  return {
    read: (p: Uint8Array) => line.read(p),
    close: () => line.close(),
    write: async (p: Uint8Array) => {
      if (!first) return line.write(p);
      first = false;
      const head = new TextEncoder().encode(new TextDecoder().decode(p).replace('/v1/messages', `/functions/v1/${turn++ % 2 ? 'make-t5' : 'make-t6'}`).replace(/\r\nHost: [^\r]*/, `\r\nHost: ${host}`));
      for (let at = 0; at < head.length; ) at += await line.write(head.subarray(at));
      return p.length;
    },
  };
};
// Which worker answered, so that the test can say how many shared one.
const ME = crypto.randomUUID().slice(0, 8);
const serve = Deno.serve;
let here = 0;
// deno-lint-ignore no-explicit-any
(Deno as any).serve = (h: (r: Request) => Response | Promise<Response>) =>
  serve(async (req: Request) => {
    const n = ++here;
    const r = await h(req);
    const head = new Headers(r.headers);
    head.set('x-worker', `${ME}-${n}`);
    return new Response(r.body, { status: r.status, headers: head });
  });
