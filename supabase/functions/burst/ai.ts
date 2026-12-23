// The stand-in AI of setup.ts: an app's code as Claude streams it, about 24,000 tokens over about 150 seconds, a few words at a time. Each piece
// is made once and sent as it is, so this uses next to no computing of its own. Test copies only (make-t5, make-t6).
const enc = new TextEncoder();
const ev = (type: string, v: Record<string, unknown>): Uint8Array => enc.encode(`event: ${type}\ndata: ${JSON.stringify({ type, ...v })}\n\n`);
const text = (t: string) => ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text: t } });
const LINE = text("var a=[1,2,3];S.day=S.day||{};\n");
const START = [ev('message_start', { message: { id: 'm', usage: { input_tokens: 9, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }), ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }), text('<!doctype html>\n<html lang="en"><head><title>Burst</title></head><body><p>Here</p><script>\n')];
const END = [text('</script></body></html>'), ev('content_block_stop', { index: 0 }), ev('message_delta', { delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 24000 } }), ev('message_stop', {})];
const PIECES = 3700;
const EVERY = 40;
Deno.serve(() => {
  let n = 0;
  let t = 0;
  return new Response(
    new ReadableStream<Uint8Array>({
      start(c) {
        START.forEach((x) => c.enqueue(x));
        t = setInterval(() => {
          try {
            if (n++ < PIECES) return c.enqueue(LINE);
            END.forEach((x) => c.enqueue(x));
            clearInterval(t);
            c.close();
          } catch {
            clearInterval(t);
          }
        }, EVERY);
      },
      cancel: () => clearInterval(t),
    }),
    { headers: { 'Content-Type': 'text/event-stream' } },
  );
});
