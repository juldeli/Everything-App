// Reading a long answer with next to no computing (23 December 2026). A worker has two seconds of computing in its whole life, shared by everybody
// whose app it is writing, and it is ended the moment they are used up. Claude sends an app as thousands of small pieces, and being woken for each
// one costs about a ten-thousandth of a second whatever is then done with it: twenty apps begun together on a test copy were all twenty cut off
// (supabase/functions/burst). fetch() hands on every piece as it comes, so the line to the AI is held open here by hand instead: the pieces pile up in
// the machine's own buffer, which costs nothing, and are taken out a few times a second in one go.
//
// Only what this needs of HTTP/1.1: one question, one answer, then the line is closed. Anything it does not know how to read is an error, never a
// guess. When the line cannot be opened at all, fetch() asks instead; once anything has been said it does not, or an app would be paid for twice.
//
// Plain Deno: Deno.connectTls. In a test with no Deno (scripts/*.mjs) it is not there, and fetch() is used.

type Line = { read(p: Uint8Array): Promise<number | null>; write(p: Uint8Array): Promise<number>; close(): void };
type Init = { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Takes a chunked body apart as it comes. feed() gives what is in the bytes so far; `over` once the last chunk has been. */
export function unchunk(): { feed(b: Uint8Array): Uint8Array; over: () => boolean } {
  let left = 0; // of the chunk being read
  let line = ''; // a size line that is not whole yet
  let skip = 0; // the line end after a chunk
  let done = false;
  return {
    over: () => done,
    feed(b) {
      const out = new Uint8Array(b.length);
      let n = 0;
      let i = 0;
      while (i < b.length && !done) {
        if (skip) {
          skip -= 1;
          i += 1;
        } else if (left) {
          const take = Math.min(left, b.length - i);
          out.set(b.subarray(i, i + take), n);
          n += take;
          i += take;
          left -= take;
          if (!left) skip = 2;
        } else {
          const c = b[i++];
          if (c !== 10) {
            line += String.fromCharCode(c);
            if (line.length > 200) throw new Error('not a chunk');
            continue;
          }
          const size = /^([0-9a-f]{1,7})\s*(?:;.*)?\r$/i.exec(line);
          if (!size) throw new Error('not a chunk');
          line = '';
          left = parseInt(size[1], 16);
          if (!left) done = true;
        }
      }
      return out.subarray(0, n);
    },
  };
}

/** The question as fetch() would ask it, with the answer's body handed on every `every` thousandths of a second. */
export async function quiet(url: string, init: Init, every: number, open?: (host: string) => Promise<Line>): Promise<Response> {
  const u = new URL(url);
  // deno-lint-ignore no-explicit-any
  const D = (globalThis as any).Deno;
  const dial = open || (D?.connectTls ? (hostname: string) => D.connectTls({ hostname, port: 443, alpnProtocols: ['http/1.1'] }) as Promise<Line> : null);
  if (!dial) return fetch(url, init);
  init.signal?.throwIfAborted();
  let line: Line;
  try {
    // Ten seconds to open the line, never the whole wait: a line that comes later is shut again.
    let late = false;
    const opening = dial(u.hostname);
    opening.then((l) => late && l.close(), () => undefined);
    let clock = 0 as unknown as ReturnType<typeof setTimeout>;
    line = await Promise.race([opening, new Promise<never>((_y, no) => (clock = setTimeout(() => ((late = true), no(new Error('slow'))), 10000)))]).finally(() => clearTimeout(clock));
  } catch (e) {
    console.error('quiet: no line', String((e as Error)?.name || e));
    return fetch(url, init);
  }
  if (init.signal?.aborted) {
    line.close();
    init.signal.throwIfAborted();
  }
  let shut = false;
  const close = () => {
    if (shut) return;
    shut = true;
    init.signal?.removeEventListener('abort', close);
    try {
      line.close();
    } catch {
      /* it had gone */
    }
  };
  init.signal?.addEventListener('abort', close);
  try {
    const body = new TextEncoder().encode(init.body);
    const head = new TextEncoder().encode(
      [`${init.method} ${u.pathname}${u.search} HTTP/1.1`, `Host: ${u.host}`, ...Object.entries(init.headers).map(([k, v]) => `${k}: ${String(v).replace(/[\r\n]+/g, ' ')}`), 'Accept-Encoding: identity', `Content-Length: ${body.length}`, 'Connection: close', '', ''].join('\r\n'),
    );
    for (const part of [head, body]) for (let at = 0; at < part.length; ) at += await line.write(part.subarray(at));

    const room = new Uint8Array(65536);
    let got = new Uint8Array(0);
    let cut = -1;
    while (cut < 0) {
      const n = await line.read(room);
      if (n === null) throw new Error('no answer');
      const both = new Uint8Array(got.length + n);
      both.set(got);
      both.set(room.subarray(0, n), got.length);
      got = both;
      for (let i = 3; i < got.length && cut < 0; i += 1) if (got[i] === 10 && got[i - 1] === 13 && got[i - 2] === 10 && got[i - 3] === 13) cut = i + 1;
      if (cut < 0 && got.length > 65536) throw new Error('no answer');
    }
    const top = new TextDecoder().decode(got.subarray(0, cut)).split('\r\n');
    const status = Number(/^HTTP\/1\.[01] (\d{3})\b/.exec(top[0])?.[1] || 0);
    if (status < 200 || status > 599) throw new Error('no answer');
    const headers = new Headers();
    for (const l of top.slice(1)) {
      const at = l.indexOf(':');
      if (at > 0) headers.append(l.slice(0, at).trim(), l.slice(at + 1).trim());
    }
    if (/\S/.test(headers.get('content-encoding')?.replace('identity', '') || '')) throw new Error('packed');
    const chunked = /chunked/i.test(headers.get('transfer-encoding') || '');
    const size = headers.has('content-length') ? Number(headers.get('content-length')) : null;
    const apart = chunked ? unchunk() : null;
    let seen = 0;
    const take = (b: Uint8Array): Uint8Array => {
      const x = apart ? apart.feed(b) : b.slice();
      seen += x.length;
      return x;
    };
    const over = () => (apart ? apart.over() : size !== null && seen >= size);
    let first: Uint8Array | null = take(got.subarray(cut));
    const stream = new ReadableStream<Uint8Array>(
      {
        async pull(c) {
          try {
            for (;;) {
              if (first) {
                const x = first;
                first = null;
                if (x.length) c.enqueue(x);
                if (over()) return (close(), c.close());
                if (x.length) return;
              }
              await wait(every); // they pile up meanwhile, in the machine's buffer
              const n = shut ? -1 : await line.read(room);
              if (n === -1) throw new Error('stopped');
              if (n === null) {
                // The line ended. That is the end of an answer only when it never said how long it would be.
                if (apart || size !== null) throw new Error('broken off');
                return (close(), c.close());
              }
              const x = take(room.subarray(0, n));
              if (x.length) c.enqueue(x);
              if (over()) return (close(), c.close());
              if (x.length) return;
            }
          } catch (e) {
            close();
            throw e;
          }
        },
        cancel: close,
      },
      { highWaterMark: 0 },
    );
    return new Response([204, 304].includes(status) ? null : stream, { status, headers });
  } catch (e) {
    close();
    throw e;
  }
}
