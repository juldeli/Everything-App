// The long answers' own line (supabase/functions/make/quiet.ts), against a real server on this machine: chunks cut at every place, big and
// small ones, an error with a length, a line that breaks half way, a stop, letters of two and four bytes across a cut. No network, nothing spent.
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const vite = await createServer({ root: fileURLToPath(new URL('..', import.meta.url)), server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { quiet, unchunk } = await vite.ssrLoadModule('/supabase/functions/make/quiet.ts');
let n = 0;
const bad = [];
const ok = (what, good, got = '') => ((n += 1), good || bad.push(`${what} ${String(got).slice(0, 200)}`));
const enc = new TextEncoder();
const chunk = (b) => Buffer.concat([Buffer.from(b.length.toString(16) + '\r\n'), Buffer.from(b), Buffer.from('\r\n')]);
const TEXT = 'data: {"a":"é𝄞 a pot of tea"}\n\n'.repeat(40);
const whole = Buffer.concat([...Array(Math.ceil(enc.encode(TEXT).length / 7))].map((_, i) => chunk(enc.encode(TEXT).slice(i * 7, i * 7 + 7))).concat([Buffer.from('0\r\n\r\n')]));
for (const step of [1, 2, 3, 5, 8, 13, 64, 5000]) {
  const u = unchunk();
  const dec = new TextDecoder();
  let s = '';
  for (let i = 0; i < whole.length; i += step) s += dec.decode(u.feed(new Uint8Array(whole.subarray(i, i + step))), { stream: true });
  ok(`chunks cut every ${step}`, s === TEXT && u.over(), s);
}
let threw = false;
try {
  unchunk().feed(enc.encode('zz\r\nhello\r\n'));
} catch {
  threw = true;
}
ok('what is no chunk is an error', threw);

let how = () => undefined;
let asked = '';
const srv = net.createServer((s) => {
  s.on('error', () => undefined);
  let got = '';
  let went = false;
  s.on('data', (d) => {
    got += d.toString('utf8');
    const m = /content-length: (\d+)/i.exec(got);
    const at = got.indexOf('\r\n\r\n');
    if (went || !m || at < 0 || Buffer.byteLength(got.slice(at + 4)) < +m[1]) return;
    went = true;
    asked = got;
    how(s);
  });
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const dial = async () => {
  const s = net.connect(srv.address().port, '127.0.0.1');
  await new Promise((y, no) => (s.once('connect', y), s.once('error', no)));
  s.on('error', () => undefined);
  let end = false;
  s.on('end', () => (end = true));
  s.on('close', () => (end = true));
  return {
    write: (p) => new Promise((y) => s.write(p, () => y(p.length))),
    close: () => s.destroy(),
    read: async (p) => {
      for (;;) {
        const b = s.read(Math.min(p.length, s.readableLength || 1));
        if (b) return p.set(b), b.length;
        if (end) return null;
        await new Promise((r) => setTimeout(r, 5));
      }
    },
  };
};
const go = (signal) => quiet('https://api.test/v1/messages?x=1', { method: 'POST', headers: { 'x-key': 'k', 'content-type': 'application/json' }, body: JSON.stringify({ tea: 'é' }), signal }, 20, dial);
const HEAD = 'HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nTransfer-Encoding: chunked\r\n\r\n';
how = async (s) => {
  s.write(HEAD.slice(0, 30));
  await new Promise((r) => setTimeout(r, 30));
  s.write(HEAD.slice(30));
  for (let i = 0; i < whole.length; i += 211) (s.write(whole.subarray(i, i + 211)), await new Promise((r) => setTimeout(r, 2)));
};
let r = await go();
ok('the answer comes whole', r.ok && (await r.text()) === TEXT);
ok('the question is asked as fetch would', /^POST \/v1\/messages\?x=1 HTTP\/1\.1\r\nHost: api\.test\r\nx-key: k\r\n/.test(asked) && asked.endsWith('{"tea":"é"}'), asked);
how = (s) => s.end('HTTP/1.1 429 Too Many Requests\r\nContent-Length: 14\r\nretry-after: 3\r\n\r\n{"slow":"down"}'.slice(0, -1));
r = await go();
ok('an error keeps its number, its words and its headers', r.status === 429 && !r.ok && (await r.text()) === '{"slow":"down"' && r.headers.get('retry-after') === '3');
how = (s) => (s.write(HEAD), s.write(whole.subarray(0, 300)), setTimeout(() => s.end(), 40));
r = await go();
ok('a line that breaks half way is an error, never a short app', await r.text().then(() => false, () => true));
how = (s) => (s.write(HEAD), s.write(whole.subarray(0, 300)));
const stop = new AbortController();
r = await go(stop.signal);
const rd = r.body.getReader();
await rd.read();
stop.abort();
ok('a stop ends it', await rd.read().then((x) => x.done, () => true));
how = (s) => s.end('nonsense\r\n\r\n');
ok('what is no answer is an error', await go().then(() => false, () => true));
const F = globalThis.fetch;
globalThis.fetch = async () => new Response('by fetch');
r = await quiet('https://api.test/', { method: 'POST', headers: {}, body: '' }, 20, async () => Promise.reject(new Error('shut')));
ok('no line at all: fetch asks', (await r.text()) === 'by fetch');
globalThis.fetch = F;
srv.close();
await vite.close();
console.log(`quiet: ${n} checks, ${bad.length} problems`);
bad.forEach((b) => console.log('  ' + b));
process.exit(bad.length ? 1 : 0);
