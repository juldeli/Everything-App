// The first of the two landing screens (?land=1 or 3 on the web link; lib/first.ts is the door, LANDING in config.ts the switch for everybody).
// One of our own apps fills most of the phone, being used. Every three seconds its cards and buttons lift off, turn over and land as the
// next one's (Julian picked this change on 23 December 2026); the line under it says what that one fixes. One button, which works from the
// first moment and never waits for any of it.
//
// Nothing is running in the window: each app is a photograph of the real page being used, and small ones of what changes on it
// (tools/land/shoot.py), so it is light and nothing in it can fail.
import '../land.css';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { peekWish } from '../lib/make';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useTools } from '../lib/tools';
import { track } from '../lib/track';
import { cx } from '../lib/util';
import { APPS, type LandApp, loadApp, PAGE_W, pic } from '../pieces/land/apps';
import { type Box, LENGTH, MOST, shardsWay, type Way } from '../pieces/land/shards';
import First from './First';
import { LibIcon } from './Home';
import { useCalmFrame } from './Journey';

const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const EVERY = 3000; // a new app this often, the change included
const FADE = 520; // the change, where less motion is asked for or this phone cannot keep up with the other
const FEWER = 7; // pieces in the air, once frames have come late

/** An app standing in the window: its picture, what has changed on it since, the finger that presses, and the cat, which breathes. */
function Standing({ app, on, was, n }: { app: LandApp; on: boolean; was: boolean; n: number }) {
  const at = on ? n : was ? app.pics.length - 1 : 0;
  const tap = on && app.taps[at];
  const part = (v: number) => `${(v / PAGE_W) * 100}cqw`;
  const place = ([x, y, w, h]: readonly number[]) => ({ left: part(x), top: part(y), width: part(w), height: part(h) });
  return (
    <div className={cx('ld-app', on && 'is-on', was && 'is-was')} data-app={app.key} style={{ background: `linear-gradient(${app.top} 50%, ${app.foot} 50%)`, ['--head' as string]: part(app.head), ['--foot' as string]: app.foot }}>
      <div className="ld-page">
        {app.pics.map((p, i) => (
          <img key={i} src={pic(app, i)} style={place(p)} className={cx(i <= at && 'is-on')} alt="" decoding="sync" draggable={false} />
        ))}
        {app.body && <i className={cx('ld-cat', on && 'is-on')} style={{ ...place(app.body), backgroundImage: `url("${pic(app, 'art0')}")` }} />}
        {tap && <i key={at} className="ld-tap" style={{ left: part(tap[0]), top: part(tap[1]), animationDelay: `${Math.max(0, app.beats[at] - (app.beats[at - 1] || 0) - 330)}ms` }} />}
      </div>
    </div>
  );
}

function Apps({ first, onGo }: { first: number; onGo: () => void }) {
  useCalmFrame();
  const tools = useTools();
  const [cur, setCur] = useState(first);
  const [was, setWas] = useState(-1); // the one before it, which has to be there to fade away softly
  const [line, setLine] = useState(first);
  const [[of, n], setN] = useState([first, 0]); // which of its pictures the app is at. Kept with the app it is about: the next one must never open on it
  const [still, setStill] = useState(document.hidden);
  const [plain, setPlain] = useState(calm); // a soft fade in place of the change
  const pane = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const way = useRef<Way | null>(null);
  const most = useRef(MOST);
  const low = useRef(0); // changes in a row this phone could not keep up with
  const sum = useRef([0, 0, 0]); // frames that came late, frames, changes

  // Out of sight, everything stops; back again, the app that was there starts from its beginning.
  useEffect(() => {
    const look = () => setStill(document.hidden);
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);

  useLayoutEffect(() => {
    if (plain || !pane.current || !over.current) return;
    way.current = shardsWay(pane.current, over.current);
    return () => {
      way.current?.clear();
      way.current = null;
    };
  }, [plain]);

  useEffect(() => {
    if (still) return;
    const a = APPS[cur];
    const next = (cur + 1) % APPS.length;
    const b = APPS[next];
    // The next app's pictures are on their way as soon as this one stands there, and no others.
    loadApp(b).catch(() => undefined);
    setN([cur, 0]);
    setLine(cur);
    const ids = a.beats.map((t, i) => window.setTimeout(() => setN([cur, i + 1]), t));
    let playing: ReturnType<Way['play']> | null = null;
    let gone = false;
    const land = () => {
      if (gone) return;
      setWas(cur);
      setCur(next);
    };
    const size = (el: HTMLElement): Box => {
      const top = (x: LandApp) => el.querySelector<HTMLElement>(`[data-app="${x.key}"] .ld-page`)?.offsetTop || 0;
      return { w: el.clientWidth, h: el.clientHeight, from: top(a), to: top(b) };
    };
    // Everything the change needs is made ready while the app stands there, once its last picture is up.
    ids.push(window.setTimeout(() => pane.current && way.current?.ready(a, b, size(pane.current), most.current), a.beats[a.beats.length - 1] + 260));
    const change = () => {
      const w = way.current;
      const el = pane.current;
      if (!w || !el || plain) {
        // Never to an app whose picture is not here: with no signal the one there stays.
        void loadApp(b).then(land, () => !gone && ids.push(window.setTimeout(change, EVERY)));
        return;
      }
      playing = w.play(a, b, size(el), most.current, () => !gone && setLine(next));
      playing.done.then(
        (r) => {
          if (!r || gone) return;
          const c = sum.current;
          c[0] += r[0];
          c[1] += r[1];
          // How smooth it was on this phone, once: two numbers, after four changes.
          if (++c[2] === 4) track('land_drawn', { late: c[0], frames: c[1] });
          // It could not keep up: fewer pieces from now on, and if that is not enough, a soft fade.
          if (r[0] > r[1] * 0.2) {
            most.current = FEWER;
            if (++low.current >= 3) setPlain(true);
          } else low.current = 0;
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

  // The next app is standing there: what was drawn for the change goes, before anything is shown.
  useLayoutEffect(() => way.current?.clear(), [cur, still]);

  return (
    <div className={cx('scr h-v2 ld', plain && 'is-plain')}>
      <div className="ld-win" ref={pane} aria-hidden="true" style={{ ['--fade' as string]: `${FADE}ms` }}>
        {!plain && <div className="ld-over" ref={over} />}
        {APPS.map((a, i) => (i === cur || i === (cur + 1) % APPS.length || (plain && i === was) ? <Standing key={a.key} app={a} on={i === cur} was={plain && i === was && i !== cur} n={of === cur ? n : 0} /> : null))}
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
              track('land_go', { at: APPS[cur].key });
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

export default function Land({ from }: { style?: string; from: string }) {
  const [asking, setAsking] = useState(() => been || !!peekWish());
  // The app the video that sent them was about, when it is one of these. Never the budget first (Julian, 22 December 2026).
  const [first] = useState(() => Math.max(0, APPS.findIndex((a) => a.key === from && a.key !== 'budget')));
  const ask = useCallback((on: boolean) => {
    been = on;
    setAsking(on);
  }, []);
  return asking ? <First from={from} onBack={() => ask(false)} /> : <Apps first={first} onGo={() => ask(true)} />;
}
