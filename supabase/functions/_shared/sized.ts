// How much a message may weigh (23 December 2026). Read a piece at a time, and let go as soon as it is over: what is far longer than anything
// a phone sends is never held whole. Goes round a whole function, which finds its message as it was.
type Step = (req: Request) => Response | Promise<Response>;

export const sized =
  (most: number, cors: (req: Request) => Record<string, string>, step: Step): Step =>
  async (req) => {
    if (req.method !== 'POST' || !req.body) return step(req);
    const from = req.body.getReader();
    const all: Uint8Array[] = [];
    let n = 0;
    try {
      for (;;) {
        const { value, done } = await from.read();
        if (done) break;
        n += value.length;
        if (n > most) {
          void from.cancel().catch(() => undefined);
          return new Response(JSON.stringify({ ok: false, why: 'bad_request' }), { status: 413, headers: { ...cors(req), 'Content-Type': 'application/json' } });
        }
        all.push(value);
      }
    } catch {
      return new Response(JSON.stringify({ ok: false, why: 'bad_request' }), { status: 400, headers: { ...cors(req), 'Content-Type': 'application/json' } });
    }
    return step(new Request(req.url, { method: 'POST', headers: req.headers, body: await new Blob(all as BlobPart[]).arrayBuffer() }));
  };
