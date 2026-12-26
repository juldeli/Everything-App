#!/usr/bin/env python3
"""Robots play the finished games (design/games, scripts/games.py; 26 December 2026), which the app writer builds every game from. The page's clock is ours, so
a minute of play takes a second. Two robots for each game: a beginner, who is late, clumsy or guesses, and a good player. No game may throw, stand still or be
slow; a beginner lasts long enough to see what it is; a good player does better; and what a game deals can always be done.

  python3 tests/games8.py [--n=12] [--only=fit,words] [--engine=webkit]"""
import json, pathlib, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OPT = dict(a[2:].split('=', 1) for a in sys.argv[1:] if '=' in a)
N = int(OPT.get('n', 12)); WAYS = OPT.get('only', 'fit,cards,logic,words,cross,throw,stack,quiz').split(',')
# least seconds a beginner's middle go lasts, least a good player's middle score, most seconds one go is played
BAR = {'fit': (20, 120, 400), 'cards': (10, 30, 300), 'logic': (6, 3, 200), 'words': (0, 100, 300), 'cross': (3, 25, 90), 'throw': (8, 6, 240), 'stack': (10, 20, 120), 'quiz': (9, 200, 200)}

CLOCK = """(() => { let s = __SEED__; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let now = 0, id = 1, q = []; const real = performance.now.bind(performance); window.__now = () => now; window.__slow = 0;
  window.requestAnimationFrame = (f) => { q.push({ id, at: -1, f }); return id++; }; window.setTimeout = (f, ms, ...a) => { q.push({ id, at: now + Math.max(0, ms || 0), f: () => f(...a) }); return id++; };
  window.clearTimeout = window.cancelAnimationFrame = (n) => { q = q.filter((x) => x.id !== n); };
  window.__pump = (ms) => { for (const end = now + ms; now < end;) { now += 1000 / 60; const go = q.filter((x) => x.at <= now); q = q.filter((x) => x.at > now); const t = real(); for (const x of go) x.f(now); window.__slow = Math.max(window.__slow, real() - t); } };
  window.addEventListener('error', (e) => (window.__errs = window.__errs || []).push(e.message)); })()"""

PLAY = r"""([way, good, most]) => {
  const G = window.__game, g = G.g, cv = document.querySelector('#stage canvas'), r = cv && cv.getBoundingClientRect(), k = r && r.width / 390, rnd = Math.random, P = window.__pump;
  const ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, clientX: r.left + x * k, clientY: r.top + (y - g.cam) * k })), tap = (x, y) => { ev('pointerdown', x, y); P(40); ev('pointerup', x, y); };
  const move = (a, b) => { ev('pointerdown', a[0], a[1]); for (let i = 1; i <= 4; i++) { ev('pointermove', a[0] + (b[0] - a[0]) * i / 4, a[1] + (b[1] - a[1]) * i / 4); P(25); } P(good ? 130 : 200); ev('pointerup', b[0], b[1]); P(30); };
  const t0 = __now(), odd = []; P(600); let still = 0, was = '';
  const turn = {
    fit() { const a = G.at(), full = (b) => { let n = 0; for (let i = 0; i < 8; i++) { let p = 1, q = 1; for (let j = 0; j < 8; j++) { p &= b[i * 8 + j]; q &= b[j * 8 + i]; } n += p + q; } return n; }; const go = [];
      a.hand.forEach((p) => { for (let y = 0; y <= 8 - p.ch; y++) for (let x = 0; x <= 8 - p.cw; x++) { if (p.cells.some((c) => a.board[(y + c[1]) * 8 + x + c[0]])) continue; const b = a.board.slice(); p.cells.forEach((c) => { b[(y + c[1]) * 8 + x + c[0]] = true; }); const n = full(b); if (n) for (let i = 0; i < 8; i++) { /* lines go */ const row = [...Array(8).keys()].every((j) => b[i * 8 + j]); if (row) for (let j = 0; j < 8; j++) b[i * 8 + j] = false; }
        let holes = 0; for (let i = 0; i < 64; i++) if (!b[i]) { const X = i % 8, Y = i >> 3; const s = (X === 0 || b[i - 1]) + (X === 7 || b[i + 1]) + (Y === 0 || b[i - 8]) + (Y === 7 || b[i + 8]); holes += s === 4 ? 6 : s === 3 ? 2 : 0; } go.push({ p, x, y, v: good ? n * 30 - holes - y * 0.1 : rnd() }); } });
      if (!go.length) { odd.push('nothing fits, and it goes on'); return false; } go.sort((p, q) => q.v - p.v); const b = go[0], n = a.score; move([b.p.x, b.p.y], [a.L + (b.x + b.p.cw / 2) * a.S, a.T + (b.y + b.p.ch / 2) * a.S + 70]); if (G.at().score <= n) odd.push('a piece put where it fits does not go in'); P(good ? 250 : 1500); },
    cards() { const a = G.at(), can = a.cols.map((c, i) => [c[c.length - 1], i, c.length]).filter((c) => c[2] && [1, 12].includes(Math.abs(c[0] - a.top))); if (can.length && (good || rnd() < 0.6)) { const c = good ? can.sort((p, q) => q[2] - p[2])[0] : can[0]; const n = a.score; tap(195 + (c[1] - 3) * 53, 44 + (c[2] - 1) * 34); if (G.at().score <= n) odd.push('a card that goes is not taken'); } else if (a.stock) tap(120, a.base); else if (can.length) return; else { odd.push('no card goes, and it goes on'); return false; } P(good ? 300 : 900); },
    logic() { const a = G.at(); if (a.state !== 'play') return P(300); const i = a.now.findIndex((v, j) => v !== a.sum[j]); if (i < 0) return P(200); let v = a.sum[i]; if (!good && rnd() < 0.3) v = v % 6 + 1; tap(a.L + (i % 6 + 0.5) * a.S, a.T + (Math.floor(i / 6) + 0.5) * a.S); tap(a.L + (v - 0.5) * a.S, a.pad); P(good ? 60 : 700); if (G.at().score >= 4) return false; },
    words() { const a = G.at(); if (a.state !== 'play') return P(300); if (a.words.length !== a.asked) odd.push(`level ${a.level + 1}: ${a.words.length} of its ${a.asked} words lie in the grid`); const w = a.words.find((x) => !a.open.includes(x)); if (!w) return P(200); if (!good && rnd() < 0.6) { P(1500); return; } P(300); const used = [], at = G.at().ring; const way = [...w].map((l) => { const q = at.find((x) => x.l === l && !used.includes(x)); used.push(q); return q; }); if (way.includes(undefined)) { odd.push(`${w} cannot be made from its letters`); return false; } ev('pointerdown', way[0].x, way[0].y); way.forEach((q) => { ev('pointermove', q.x, q.y); P(34); }); ev('pointerup', way.at(-1).x, way.at(-1).y); P(60); if (!G.at().open.includes(w)) { odd.push(`${w} was drawn, and does not count`); return false; } if (G.at().level >= 9 && G.at().open.length === a.asked) return false; },
    cross() { const a = G.at(), n = a.rows.find((q) => q.n === a.duck.n + 1), x = a.duck.x; if (!n) return P(16); const at = (o, t) => o[0] + n.v * t, ok = n.kind === 'grass' ? !n.on.some((o) => o[1] !== 'tulip' && Math.abs(o[0] - (195 + Math.max(-3, Math.min(3, Math.round((x - 195) / 56))) * 56)) < 20) : n.kind === 'road' ? !n.on.some((o) => [0.1, 0.2, 0.35, 0.5].some((t) => Math.abs(at(o, t) - x) < n.w / 2 + 14)) : n.on.some((o) => Math.abs(at(o, 0.12) - x) < n.w / 2 - 8);
      if (!good) { P(420); tap(195, 200); return; } if (ok) { tap(195, g.cam + 200); P(100); } else if (a.rows.find((q) => q.n === a.duck.n).kind === 'road' && a.rows.find((q) => q.n === a.duck.n).on.some((o) => { const q = a.rows.find((z) => z.n === a.duck.n); return Math.abs(o[0] + q.v * 0.35 - x) < q.w / 2 + 14; })) { ev('pointerdown', 195, g.cam + 200); ev('pointermove', 195, g.cam + 240); ev('pointerup', 195, g.cam + 240); P(140); } else if (n.kind === 'grass') { const s = x > 195 ? -1 : 1; ev('pointerdown', 195, g.cam + 200); ev('pointermove', 195 + s * 40, g.cam + 200); ev('pointerup', 195 + s * 40, g.cam + 200); P(200); } else P(16); },
    throw() { const a = G.at(); if (a.state !== 'play') return P(50); P(340); const c = G.at(), b = { position: { x: c.ball[0], y: c.ball[1] } }; let best = null, miss = 1e9; for (let h = -9; h <= 9; h += 0.5) for (let v = -9; v > -25; v -= 0.5) { if (Math.hypot(h, v) > 25) continue; const p = g.path(b, h, v, 60); for (let i = 1; i < p.length; i++) if (p[i][1] > p[i - 1][1] && p[i][1] > c.bin[1] - 50 && p[i - 1][1] < c.bin[1] - 30) { const T = i * 0.0583, d = Math.abs(p[i][0] + (good ? 80 * c.wind * T * T : 0) - c.bin[0]); if (d < miss) { miss = d; best = [h, v]; } } }
      if (!best) { odd.push('the bin cannot be reached'); return false; } if (!good) best = [best[0] + (rnd() - 0.5) * 3, best[1] * (0.9 + rnd() * 0.2)]; move(c.ball, [c.ball[0] - best[0] / 0.17, c.ball[1] - best[1] / 0.17]); if (G.at().state !== 'fly') odd.push('let go, and it does not fly'); if (!good) P(800); },
    stack() { const a = G.at(); if (a.slab == null) return P(50); if (Math.abs(a.slab - a.top) < (good ? 5 : 6 + rnd() * 34)) { tap(195, 200 + g.cam); P(good ? 30 : 500); } else P(16); },
    quiz() { const a = G.at(); if (a.busy) return P(100); const b = [...document.querySelectorAll('#qa button')]; if (b.length !== 4 || new Set(b.map((x) => x.textContent)).size !== 4) odd.push('four answers, all different: ' + a.ask); P(good ? 1500 : 4000); (good ? b.find((x) => x.textContent === a.right) : b[Math.floor(rnd() * 4)]).click(); P(50); },
  }[way];
  while ((__now() - t0) / 1000 < most && G.at().state !== 'over') { if (turn() === false) break; if (odd.length > 3) break; }
  const a = G.at(), secs = (__now() - t0) / 1000; let shut = true;
  if (a.state === 'over') { P(800); if (document.getElementById('end').hidden) odd.push('it is over and does not say so'); document.getElementById('again').click(); P(900); const b = G.at(); if (b.state === 'over' || b.score || !document.getElementById('end').hidden) odd.push('Play again does not start a new go'); if (g && !g.running) odd.push('it stands still after Play again'); }
  return { score: a.score, secs, state: a.state, odd: [...new Set(odd)], slow: window.__slow, errs: window.__errs || [] };
}"""


def main():
    d = tempfile.mkdtemp(); subprocess.run([sys.executable, str(ROOT / 'scripts/games.py'), d], check=True); subprocess.run(['node', str(ROOT / 'scripts/games-docs.mjs'), d], check=True, cwd=ROOT); bad = []
    with sync_playwright() as pw:
        b = getattr(pw, OPT.get('engine', 'chromium')).launch()
        for way in WAYS:
            least, reach, most = BAR[way]; got = {}
            for good in (False, True):
                rs = []
                for i in range(N):
                    pg = b.new_page(viewport={'width': (390, 375, 440)[i % 3], 'height': (760, 580, 860)[i % 3]}); pg.add_init_script(CLOCK.replace('__SEED__', str(i * 7919 + 11)))
                    pg.route('**/kit3d/**', lambda r: r.fulfill(path=str(ROOT / 'public/kit3d' / r.request.url.split('kit3d/')[-1])))
                    pg.goto(f'file://{d}/{way}.app.html'); pg.evaluate('Promise.resolve()'); x = pg.evaluate(PLAY, [way, good, most]); rs.append(x); pg.close()
                    for o in x['odd'] + x['errs']: bad.append(f'{way}: {o}'); 
                    if x['slow'] > 60: bad.append(f'{way}: one picture took {x["slow"]:.0f} ms')
                mid = lambda k: sorted(x[k] for x in rs)[len(rs) // 2]; got[good] = (mid('score'), mid('secs'), max(x['slow'] for x in rs), max(x['score'] for x in rs), min(x['secs'] for x in rs))
            print(f'  {way:6} beginner {got[False][0]:>4} in {got[False][1]:>4.0f} s (shortest {got[False][4]:.0f})   good {got[True][0]:>4}, best {got[True][3]}, in {got[True][1]:>4.0f} s   slowest picture {max(got[False][2], got[True][2]):.0f} ms', flush=True)
            if got[False][1] < least: bad.append(f'{way}: a beginner lasts {got[False][1]:.0f} s, and should last {least}')
            if got[True][0] < reach: bad.append(f'{way}: a good player gets {got[True][0]}, and should get {reach}')
            if way != 'words' and got[True][0] <= got[False][0]: bad.append(f'{way}: playing well is worth nothing')
        b.close()
    for x in sorted(set(bad)): print('  FAULT', x)
    print(f'GAMES8 {len(set(bad))} fault(s)'); return bool(bad)


if __name__ == '__main__': sys.exit(main())
