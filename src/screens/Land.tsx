// The first of the two landing screens on trial (?land=1, 2 or 3, 22 December 2026; lib/first.ts says what each is). One of our own
// apps fills most of the phone, being used. Every three seconds it turns into the next, in one of three ways; the line under it says
// what that one fixes. One button, which works from the first moment and never waits for any of it.
//
// Nothing is running in the window: each app is a few photographs of the real page being used (tools/land/shoot.py), so it is light
// and nothing in it can fail. The change is drawn from the same photographs over the top, and taken away when the next app stands there.
import '../land.css';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Style } from '../lib/first';
import { peekWish } from '../lib/make';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useTools } from '../lib/tools';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import { APPS, type Box, LENGTH, type LandApp, load, PAGE_W, pic, type Way } from '../pieces/land/apps';
import { liquidWay } from '../pieces/land/liquid';
import { shapeWay } from '../pieces/land/shape';
import { shardsWay } from '../pieces/land/shards';
import First from './First';
import { LibIcon } from './Home';
import { useCalmFrame } from './Journey';

const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const EVERY = 3000; // a new app this often, the change included
const FADE = 520; // the change, where less motion is asked for or this phone cannot draw the other
const ROUND = 40;

/** An app standing in the window: its pictures one over the other, the finger that presses, and the cat, which breathes. */
function Standing({ app, on, n }: { app: LandApp; on: boolean; n: number }) {
  const at = on ? n : 0;
  const tap = on && app.taps[at];
  const part = (v: number) => `${(v / PAGE_W) * 100}cqw`;
  return (
    <div className={cx('ld-app', on && 'is-on')} data-app={app.key} style={{ background: `linear-gradient(${app.top} 50%, ${app.foot} 50%)` }}>
      <div className="ld-page">
        {Array.from({ length: app.n }, (_, i) => (
          <img key={i} src={pic(app, i)} className={cx(i <= at && 'is-on')} alt="" decoding="async" draggable={false} />
        ))}
        {app.body && on && <i className="ld-cat" style={{ left: part(app.body[0]), top: part(app.body[1]), width: part(app.body[2]), height: part(app.body[3]), backgroundImage: `url(${import.meta.env.BASE_URL}land/cat-body.webp)` }} />}
        {tap && <i key={at} className="ld-tap" style={{ left: part(tap[0]), top: part(tap[1]), animationDelay: `${Math.max(0, app.beats[at] - (app.beats[at - 1] || 0) - 330)}ms` }} />}
      </div>
    </div>
  );
}

function Apps({ style, first, onGo }: { style: Style; first: number; onGo: () => void }) {
  useCalmFrame();
  const tools = useTools();
  const [cur, setCur] = useState(first);
  const [line, setLine] = useState(first);
  const [n, setN] = useState(0); // which of its pictures the app is at
  const [still, setStill] = useState(document.hidden);
  const [plain, setPlain] = useState(calm); // a soft fade in place of the change
  const pane = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLElement>(null);
  const way = useRef<Way | null>(null);
  const low = useRef(0); // how often this phone could not keep up
  const sum = useRef([0, 0, 0]); // frames that came late, frames, changes
  const dpr = useRef(Math.min(window.devicePixelRatio || 1, 2));

  // Out of sight, everything stops; back again, the app that was there starts from its beginning.
  useEffect(() => {
    const look = () => setStill(document.hidden);
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);

  useLayoutEffect(() => {
    const el = over.current;
    if (!el || plain) return;
    way.current = style === '3' ? shardsWay(el) : style === '2' ? liquidWay(el as HTMLCanvasElement) : shapeWay(el as HTMLCanvasElement);
    if (!way.current) setPlain(true);
    return () => {
      way.current?.clear();
      way.current = null;
    };
  }, [style, plain]);

  useEffect(() => {
    if (still) return;
    const a = APPS[cur];
    const next = (cur + 1) % APPS.length;
    const b = APPS[next];
    // Both pictures the change is drawn from are on their way at once, and the rest of the next app's.
    for (let i = 0; i < b.n; i++) load(pic(b, i)).catch(() => undefined);
    setN(0);
    setLine(cur);
    const ids = a.beats.map((t, i) => window.setTimeout(() => setN(i + 1), t));
    let playing: ReturnType<Way['play']> | null = null;
    let gone = false;
    const land = () => {
      if (gone) return;
      setCur(next);
    };
    const size = (el: HTMLElement): Box => ({ w: el.clientWidth, h: el.clientHeight, top: el.querySelector<HTMLElement>('.ld-page')?.offsetTop || 0, round: ROUND, dpr: dpr.current });
    // Everything the change needs is made ready while the app stands there, once its last picture is up.
    ids.push(window.setTimeout(() => pane.current && way.current?.ready(a, b, size(pane.current)), a.beats[a.beats.length - 1] + 260));
    const change = () => {
      const w = way.current;
      const el = pane.current;
      if (!w || !el || plain) {
        // Never to an app whose picture is not here: with no signal the one there stays.
        void load(pic(b, 0)).then(land, () => !gone && ids.push(window.setTimeout(change, EVERY)));
        return;
      }
      playing = w.play(a, b, size(el), () => !gone && setLine(next));
      playing.done.then(
        (r) => {
          if (r && !gone) {
            const c = sum.current;
            c[0] += r[0];
            c[1] += r[1];
            // How smooth it was on this phone, once: two numbers, after one time round.
            if (++c[2] === APPS.length) track('land_drawn', { style, late: c[0], frames: c[1] });
          }
          // It could not keep up: drawn less finely from now on, and if that is not enough, not drawn at all.
          if (r && r[0] > r[1] * 0.25 && !gone) {
            low.current += 1;
            if (low.current === 1) dpr.current = Math.min(dpr.current, 1.25);
            if (low.current >= 3) setPlain(true);
          } else if (r) low.current = 0;
          land();
        },
        () => !gone && ids.push(window.setTimeout(change, EVERY)),
      );
    };
    ids.push(window.setTimeout(change, EVERY - (plain ? 0 : LENGTH)));
    return () => {
      gone = true;
      ids.forEach((x) => window.clearTimeout(x));
      playing?.stop();
    };
  }, [cur, still, plain]);

  // The next app is standing there: what was drawn over it goes, one frame later, so there is never a gap between the two.
  useEffect(() => {
    let b = 0;
    const a = requestAnimationFrame(() => (b = requestAnimationFrame(() => way.current?.clear())));
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
      way.current?.clear();
    };
  }, [cur, still]);

  const Over = style === '3' ? 'div' : 'canvas';
  return (
    <div className={cx('scr h-v2 ld', plain && 'is-plain')} data-land={style}>
      <div className="ld-win" ref={pane} aria-hidden="true" style={{ ['--fade' as string]: `${FADE}ms` }}>
        {APPS.map((a, i) => (i === cur || i === (cur + 1) % APPS.length || i === (cur + APPS.length - 1) % APPS.length ? <Standing key={a.key} app={a} on={i === cur} n={n} /> : null))}
        {!plain && <Over key={style} className="ld-over" ref={over as never} />}
      </div>
      <div className="ld-foot">
        <h1 className="ld-line" key={line}>
          {APPS[line].line}
        </h1>
        <div className="ld-act">
          <button
            type="button"
            className="ld-go"
            onClick={() => {
              sfx('pick');
              track('land_go', { style, at: APPS[cur].key });
              onGo();
            }}
          >
            Make one for me
          </button>
          {tools.length > 0 && (
            <button type="button" className="ld-lib" aria-label="Your apps" onClick={() => go('', undefined, true)}>
              <LibIcon />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// They have been at the question already since the page opened (and went to the ready-made apps, say): that is where they come back to.
let been = false;

export default function Land({ style, from }: { style: Style; from: string }) {
  const [asking, setAsking] = useState(() => been || !!peekWish());
  const [first] = useState(() => Math.max(0, APPS.findIndex((a) => a.key === from)));
  const ask = useCallback((on: boolean) => {
    been = on;
    setAsking(on);
  }, []);
  return asking ? <First from={from} onBack={() => ask(false)} /> : <Apps style={style} first={first} onGo={() => ask(true)} />;
}
