// Our server, stood in for inside the page, so that it can be slow, cut off half way or say no without the test having to wait for it
// (23 December 2026, tests/bots.py). SAID is what it answers, HOW the way it behaves this time: ok, slow, cut, refuse, off or a mix.
(() => {
  if (window !== top) return;
  const SAID = __SAID__, HOW = __HOW__; let seed = __SEED__; const real = window.fetch.bind(window), later = window.setTimeout.bind(window), enc = new TextEncoder();
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }, wait = (ms) => new Promise((r) => later(r, ms));
  const js = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
  const log = window.__srv = []; let cuts = 0;
  window.fetch = async (u, o) => {
    const m = /\/functions\/v1\/([\w-]+)/.exec(String((u && u.url) || u)); if (!m) return real(u, o);
    let b = {}; try { b = JSON.parse(o.body); } catch {}
    const fn = m[1], kind = b.kind || '', how = HOW === 'mix' ? ['ok', 'ok', 'slow', 'cut', 'refuse', 'off'][Math.floor(rnd() * 6)] : HOW; log.push([fn, kind, how]);
    const gone = () => { if (o && o.signal && o.signal.aborted) throw new DOMException('', 'AbortError'); if (!navigator.onLine) throw new TypeError('Load failed'); };
    await wait(how === 'slow' ? 1500 + rnd() * 2500 : 80 + rnd() * 400); gone();
    if (how === 'off') { if (fn !== 'ai') throw new TypeError('Load failed'); }
    if (fn === 'ai') return js({ ok: true, key: true, ai: true });
    if (fn === 'net') return how === 'refuse' ? js({ ok: false, why: 'busy' }, 403) : js({ ok: true, data: 'An answer that is two lines long, so there is something to read when it comes back.' });
    if (!fn.startsWith('make')) return js({ ok: true });
    if (kind === 'pick-up') return js({ ok: true, state: 'failed', why: 'none' });
    if (kind === 'drop') return js({ ok: true });
    if (kind === 'check') return js({ ok: true, safe: true, passed: true });
    if (kind === 'wish') return js({ ok: true, result: 'OK', pass: 'p' });
    if (how === 'refuse') return js({ ok: false, why: ['busy', 'declined', 'declined_care', 'limit', 'ai'][Math.floor(rnd() * 5)] }, 403);
    const t = SAID[kind]; if (t === undefined) return js({ ok: false, why: 'off' }, 403);
    const cut = how === 'cut' && cuts++ < 2 ? Math.floor(t.length * (0.2 + rnd() * 0.6)) : -1, n = kind === 'code' || kind === 'plan' ? 26 : 6, gap = how === 'slow' ? 650 : 190;
    return new Response(new ReadableStream({ async start(c) {
      try { for (let i = 0; i < n; i++) { const a = Math.floor(t.length * i / n), z = Math.floor(t.length * (i + 1) / n);
          if (cut >= 0 && z > cut) throw new TypeError('Load failed'); c.enqueue(enc.encode(t.slice(a, z))); await wait(how === 'slow' && i === 3 ? 3500 : gap * (0.5 + rnd())); gone(); } c.close();
      } catch (e) { try { c.error(e); } catch {} } } }), { status: 200 });
  };
})();
