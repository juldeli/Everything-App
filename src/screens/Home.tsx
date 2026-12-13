// Home: everything the person has made, as blobs to tap. First time, an invitation to make one.
import { useEffect, useRef, useState } from 'react';
import { APP_NAME, MAKER, PREVIEW } from '../config';
import { useAi } from '../lib/ai';
import { conceptOf, holdWish, inkOn } from '../lib/make';
import { fontById, loadFont } from '../lib/fonts';
import { EXAMPLES, exampleImg, matchExample } from '../lib/examples';
import { STARTERS, suggest } from '../lib/suggest';
import type { Tool } from '../recipe/types';
import { DictField } from '../ui/kit';
import { useCalmFrame } from './Journey';
import { LineIcon } from '../ui/icons';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useStore, write } from '../lib/store';
import { useTools } from '../lib/tools';
import { SETTINGS0, type Settings, patchSettings, setTracking, track, setHelp } from '../lib/track';
import { cx, isIOS, isStandalone, uid } from '../lib/util';
import { defById } from '../recipe/catalog';
import { Blob, I, IconBtn, Sheet, Slab, toast } from '../ui/kit';

export const startBuilder = (extra?: Record<string, string>) => go('new', { k: uid(), ...extra });
export function Home() {
  const tools = useTools();
  const settings = {
    ...SETTINGS0,
    ...useStore<Partial<Settings>>('settings', SETTINGS0),
  };
  const [page, setPage] = useState(0);
  const [install, setInstall] = useState(false);
  const ai = useAi(); // known a moment after the app opens
  // An iPhone's home-screen icon has its own storage: tools made in Safari do not follow it there.
  const installFirst = !PREVIEW && isIOS() && !isStandalone();

  if (tools.length === 0 && ai) return <Start />;

  if (tools.length === 0) {
    return (
      <div className="scr">
        <div className="scr-body">
          <div className="h-hero">
            <div className="h-hero-blobs" aria-hidden="true">
              <Blob emoji="🍽️" hue="tomato" shape={0} size={72} />
              <Blob emoji="🃏" hue="iris" shape={3} size={58} />
              <Blob emoji="🗞️" hue="sunflower" shape={5} size={80} />
              <Blob emoji="✅" hue="leaf" shape={2} size={62} />
            </div>
            <h1 className="h1">Make your own tools</h1>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.35, fontWeight: 500 }}>
              {ai
                ? 'A revision app, a gym log, a morning routine, anything. Say what you want in your own words and watch it being written for you.'
                : 'A calorie tracker, flashcards, a morning brief, anything. You tap what you want and it builds itself.'}
            </p>
          </div>
        </div>
        <div className="scr-foot">
          {/* With AI, describing it comes first: the app is written for them. Tapping one together is the other way in. */}
          {ai && (
            <Slab
              tone="acc"
              size="lg"
              sound="pick"
              onClick={() => {
                if (!settings.seen) patchSettings({ seen: true });
                go('make', { k: uid() });
              }}
            >
              <LineIcon name="sparkle" size={20} />
              Describe my first app
            </Slab>
          )}
          <Slab
            tone={ai ? 'card' : 'acc'}
            size={ai ? 'sm' : 'lg'}
            sound="pick"
            onClick={() => {
              if (!settings.seen) patchSettings({ seen: true });
              startBuilder();
            }}
          >
            {ai ? 'Or make my first tool by tapping' : 'Make my first tool'}
          </Slab>
          {installFirst && (
            <Slab tone="dashed" size="sm" onClick={() => setInstall(true)}>
              On an iPhone? Home screen first
            </Slab>
          )}
          {!PREVIEW && settings.track && settings.help === 'yes' && (
            <p className="h-notice">
              You are helping test this: {MAKER} sees what you ask for, the apps it makes and how you use them.{' '}
              <button
                type="button"
                onClick={() => {
                  setHelp(false);
                  toast('Helping is off');
                }}
              >
                Stop
              </button>
            </p>
          )}
          {!PREVIEW && settings.track && settings.help !== 'yes' && (
            <p className="h-notice">
              {MAKER} can see which screens and buttons get used, to make this better. Never what you type.{' '}
              <button
                type="button"
                onClick={() => {
                  setTracking(false);
                  toast('Sharing is off');
                }}
              >
                Turn off
              </button>
            </p>
          )}
          {!PREVIEW && !settings.track && <p className="h-notice">Sharing how you use this is off. You can change that under You.</p>}
          {PREVIEW && <p className="h-notice">Private preview. Nothing here is tracked, and live data is switched off.</p>}
        </div>
        <Sheet open={install} onClose={() => setInstall(false)} title="Home screen first">
          <p>
            Tap the Share button at the bottom of Safari, then <b>Add to Home Screen</b>. Then open it from the new icon and make your tools there.
          </p>
          <p className="muted small">Why first: the icon keeps its own storage, so tools made here in Safari would not show up in it.</p>
          <Slab tone="acc" size="lg" onClick={() => setInstall(false)}>
            Got it
          </Slab>
        </Sheet>
      </div>
    );
  }

  return <Library tools={tools} ai={ai} />;
}

/** What a tool looks like in the library: its colours, its font and its mark (its first letter and a dot, like ours). */
function useLook(tool: Tool) {
  const html = useStore<string>('app:' + tool.id, '');
  const fontId = useStore<string | null>('app-font:' + tool.id, null);
  const picked = useStore<string | null>('app-accent:' + tool.id, null);
  if (tool.def !== 'app') return { app: false, bg: '', ink: '', acc: '', face: undefined as string | undefined, idea: defById(tool.def)?.label || '', mark: (tool.name.trim()[0] || '•').toUpperCase() };
  const c = conceptOf(html.slice(0, 1500));
  const bg = c.colours[0] || '#1d1d1f';
  const ink = inkOn(bg);
  const acc = picked || (c.colours[1] && c.colours[1] !== bg ? c.colours[1] : ink);
  const font = fontById(fontId);
  if (font) loadFont(font);
  const face = font ? `'${font.display}', ${font.kind === 'serif' ? 'ui-serif, Georgia, serif' : font.kind === 'mono' ? 'ui-monospace, Menlo, monospace' : 'system-ui, sans-serif'}` : undefined;
  return { app: true, bg, ink, acc, face, idea: (c.idea.match(/^[^.!?]*[.!?]?/) || [''])[0], mark: (tool.name.trim()[0] || '•').toUpperCase() };
}

/** One app in the library: a card in the app's own colours with its name in its own font and its mark in the corner. */
function AppCard({ tool, big }: { tool: Tool; big?: boolean }) {
  const look = useLook(tool);
  const open = () => {
    sfx('tap');
    write('last-open', tool.id);
    go('t/' + tool.id);
  };
  return (
    <button
      type="button"
      className={cx('h-item h-card2', big && 'is-big', look.app ? 'h-apptile' : 'is-tool')}
      data-hue={look.app ? undefined : tool.look.hue || undefined}
      style={look.app ? { background: look.bg, color: look.ink, ['--acc2' as string]: look.acc } : undefined}
      onClick={open}
      aria-label={'Open ' + tool.name}
    >
      <span className="h-card2-in">
        {big && <span className="h-card2-kick">Last opened</span>}
        <span className="h-card2-name h-item-name" style={{ fontFamily: look.face }}>
          {tool.name}
        </span>
        {big && look.idea && <span className="h-card2-idea">{look.idea}</span>}
      </span>
      {look.app ? (
        <span className="h-card2-mark" style={{ fontFamily: look.face }} aria-hidden="true">
          {look.mark}
          <i />
        </span>
      ) : (
        <span className="h-card2-blob" aria-hidden="true">
          <Blob emoji={tool.look.emoji} hue={tool.look.hue} shape={tool.look.shape} size={big ? 84 : 52} />
        </span>
      )}
    </button>
  );
}

/** One app in the library's grid: an icon in its own colours with its mark, its name under it, like a phone's home screen. */
function AppIcon({ tool }: { tool: Tool }) {
  const look = useLook(tool);
  const open = () => {
    sfx('tap');
    write('last-open', tool.id);
    go('t/' + tool.id);
  };
  return (
    <button type="button" className="h-item h-icon2" onClick={open} aria-label={'Open ' + tool.name}>
      {look.app ? (
        <span className="h-icon2-tile h-apptile" style={{ background: look.bg, color: look.acc }} aria-hidden="true">
          <span className="h-icon2-mark" style={{ fontFamily: look.face }}>
            {look.mark}
            <i />
          </span>
        </span>
      ) : (
        <span className="h-icon2-tile is-tool" aria-hidden="true">
          <Blob emoji={tool.look.emoji} hue={tool.look.hue} shape={tool.look.shape} size={60} />
        </span>
      )}
      <span className="h-item-name">{tool.name}</span>
    </button>
  );
}

/**
 * The library (0.16, after round 4's L8): the same smooth page as the first screen, tinted by the app opened last.
 * A large title, that app as a big card, every other app as an icon in its own colours (sixteen to a page), and the
 * "Make me a…" bar with its light at the bottom, in reach of the thumb.
 */
function Library({ tools, ai }: { tools: Tool[]; ai: boolean }) {
  const [page, setPage] = useState(0);
  const lastId = useStore<string>('last-open', '');
  const hero = tools.find((t) => t.id === lastId) || tools[tools.length - 1];
  const rest = tools.filter((t) => t !== hero).reverse();
  const per = 16;
  const pages = Math.max(1, Math.ceil(rest.length / per));
  const p = Math.min(page, pages - 1);
  const shown = rest.slice(p * per, p * per + per);
  const heroLook = useLook(hero);
  const glow = heroLook.app ? heroLook.acc : '#ff8d28';
  useEffect(() => {
    const f = fontById('schibsted');
    if (f) loadFont(f);
  }, []);
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div className="scr h-v2 h-lib2">
      <div className="h-amb is-lib" aria-hidden="true">
        <span className="on" style={{ ['--g' as string]: glow }} />
      </div>
      <div className="scr-body">
        <div className="h-top">
          <span className="h-brand">
            Everything<i aria-hidden="true" />
          </span>
          <button type="button" className="h-lib" aria-label="You and settings" title="You and settings" onClick={() => go('you')}>
            <span>
              <I.user />
            </span>
          </button>
        </div>
        <div className="h-libhead">
          <h1>Your apps</h1>
          <span>{today}</span>
        </div>
        <AppCard tool={hero} big />
        {rest.length > 0 && <p className="h-libsub">Everything else</p>}
        <div className="h-grid2">
          {shown.map((t) => (
            <AppIcon key={t.id} tool={t} />
          ))}
        </div>
        {pages > 1 && (
          <div className="k-pager h-pager">
            <button type="button" aria-label="Previous page" disabled={p === 0} onClick={() => setPage(p - 1)}>
              <I.back />
            </button>
            <span className="num">
              {p + 1} of {pages}
            </span>
            <button type="button" aria-label="Next page" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>
              <I.next />
            </button>
          </div>
        )}
      </div>
      <div className="scr-foot h-foot">
        {ai ? (
          <div className="h-footrow">
            <MakeBar />
            <button type="button" className="h-lib h-tapbuild" aria-label="Make a tool" title="Make a tool by tapping" onClick={() => startBuilder()}>
              <span>
                <LineIcon name="layers" size={20} />
              </span>
            </button>
          </div>
        ) : (
          <Slab tone="acc" size="lg" sound="pick" onClick={() => startBuilder()}>
            Make a tool
          </Slab>
        )}
      </div>
    </div>
  );
}

/** The library's "Make me a…" bar: it looks like the box, with the light going round it, and opens the describe screen. */
function MakeBar() {
  const ref = useRef<HTMLButtonElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useBeam(
    () => ref.current?.querySelector('.k-dict-box') as HTMLElement | null,
    () => cv.current,
  );
  return (
    <button
      type="button"
      className="h-ask h-bar h-barbtn"
      ref={ref}
      aria-label="Make me a…"
      onClick={() => {
        sfx('pick');
        go('make', { k: uid() });
      }}
    >
      <span className="k-dict-box">
        <span className="h-box">Make me a…</span>
      </span>
      <canvas className="h-beam" ref={cv} aria-hidden="true" />
      <span className="h-send" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
        </svg>
      </span>
    </button>
  );
}

/**
 * The first screen of a link with AI (also at #/start, to look at it on a phone that has apps). Real apps the
 * builder made slide past, two everyday ones then a surprise; under them the box, and buttons that help finish the
 * sentence: four very general starts, then new ones after every word, ending in twists nobody would think to ask for.
 */
export function Start({ preview = false }: { preview?: boolean }) {
  const settings = {
    ...SETTINGS0,
    ...useStore<Partial<Settings>>('settings', SETTINGS0),
  };
  const tools = useTools();
  const [wish, setWish] = useState('');
  const [cur, setCur] = useState(0);
  const [install, setInstall] = useState(false);
  const installFirst = !PREVIEW && isIOS() && !isStandalone();
  const hit = matchExample(wish);
  const at = hit >= 0 ? hit : cur;
  useCalmFrame();
  useEffect(() => {
    const f = fontById('schibsted');
    if (f) loadFont(f);
  }, []);
  // A new example every 3 seconds, unless the words in the box match one: then it stays on that one.
  useEffect(() => {
    if (hit >= 0) {
      setCur(hit);
      return;
    }
    const slow = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const id = window.setInterval(() => setCur((c) => (c + 1) % EXAMPLES.length), slow ? 4500 : 3000);
    return () => window.clearInterval(id);
  }, [hit]);
  const begin = (text: string) => {
    if (!text.trim()) return;
    if (!settings.seen) patchSettings({ seen: true });
    holdWish(text.trim().slice(0, 1200));
    go('make', { k: uid() });
  };
  const chips = suggest(wish);
  return (
    <div className="scr h-start h-v2">
      <Ambient at={at} />
      <div className="scr-body">
        <div className="h-top">
          <span className="h-brand">
            Everything<i aria-hidden="true" />
          </span>
          {tools.length > 0 && (
            <button type="button" className="h-lib" aria-label="Your apps" title="Your apps" onClick={() => go('', undefined, true)}>
              <span>
                <LibIcon />
              </span>
            </button>
          )}
        </div>
        <Showcase at={at} />
        <h1 className="h-make">Make me a…</h1>
        <AskBox wish={wish} setWish={setWish} hint={EXAMPLES[at].words} onGo={() => begin(wish)} />
        <div className="h-chips" role="group" aria-label="Ideas to finish the sentence">
          {chips.map((c, i) => (
            <button
              key={c.label + i}
              type="button"
              className={cx('h-chip', c.wild && 'is-wild')}
              onClick={() => {
                sfx('tap');
                track('start_chip', { label: c.label.slice(0, 40), wild: !!c.wild, step: wish.trim() ? 'next' : 'start' });
                setWish(c.next);
              }}
            >
              {c.wild ? (
                <LineIcon name="sparkle" size={18} />
              ) : !wish.trim() ? (
                <span className="h-tint" style={{ background: START_TINT[i] || START_TINT[0] }}>
                  <LineIcon name={START_ICON[i] || 'plus'} size={17} />
                </span>
              ) : null}
              <span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="scr-foot h-foot">
        {installFirst && (
          <button type="button" className="linkish h-install" onClick={() => setInstall(true)}>
            On an iPhone? Home screen first
          </button>
        )}
        {!PREVIEW && settings.track && settings.help === 'yes' && (
          <p className="h-notice">
            You are helping test this: {MAKER} sees what you ask for, the apps it makes and how you use them.{' '}
            <button
              type="button"
              onClick={() => {
                setHelp(false);
                toast('Helping is off');
              }}
            >
              Stop
            </button>
          </p>
        )}
        {!PREVIEW && settings.track && settings.help !== 'yes' && (
          <p className="h-notice">
            {MAKER} can see which screens and buttons get used, to make this better. Never what you type.{' '}
            <button
              type="button"
              onClick={() => {
                setTracking(false);
                toast('Sharing is off');
              }}
            >
              Turn off
            </button>
          </p>
        )}
        {!PREVIEW && !settings.track && <p className="h-notice">Sharing how you use this is off. You can change that under You.</p>}
        {PREVIEW && <p className="h-notice">Private preview. Nothing here is tracked, and live data is switched off.</p>}
      </div>
      <Sheet open={install} onClose={() => setInstall(false)} title="Home screen first">
        <p>
          Tap the Share button at the bottom of Safari, then <b>Add to Home Screen</b>. Then open it from the new icon and make your apps there.
        </p>
      </Sheet>
    </div>
  );
}
// The starts' icons, in the order of STARTERS: tracker, planner, timer, game, each on a tile in one of Apple's
// system colours (green, orange, indigo, pink; HIG "Color", light values), the way iOS Settings marks its rows.
const START_ICON = ['chart', 'calendar', 'timer', 'game'];
const START_TINT = ['#34c759', '#ff8d28', '#6155f5', '#ff2d55'];
if (START_ICON.length !== STARTERS.length || START_TINT.length !== STARTERS.length) throw new Error('every start needs an icon and a colour');

/** Your apps: four rounded squares, like the App Library's icon. */
function LibIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2.2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2.2" />
    </svg>
  );
}

/**
 * The whole page takes on the colour of the app on show, the way Apple Music and the App Store tint a page from its
 * artwork: a wash from the top that fades down the page, and a softer one at the bottom, crossfading as the apps change.
 */
function Ambient({ at }: { at: number }) {
  return (
    <div className="h-amb" aria-hidden="true">
      {EXAMPLES.map((e, i) => (
        <span key={e.key} className={cx(i === at && 'on')} style={{ ['--g' as string]: e.glow }} />
      ))}
    </div>
  );
}

/** The examples, floating on the page with no box round them: the one on show in the middle, its neighbours peeking in
 *  from the edges of the screen, all melting into the page half way down. */
function Showcase({ at }: { at: number }) {
  const n = EXAMPLES.length;
  const seen = useRef(new Set<number>()); // a picture is only fetched once it comes near the front, then kept
  return (
    <div className="h-show" aria-hidden="true">
      {EXAMPLES.map((e, i) => {
        let d = (i - at + n) % n;
        if (d > n / 2) d -= n;
        if (Math.abs(d) <= 2) seen.current.add(i);
        return (
          <div key={e.key} className="h-card" data-d={Math.max(-3, Math.min(3, d))} data-key={e.key}>
            {seen.current.has(i) && <img src={exampleImg(e.key)} alt="" decoding="async" draggable={false} />}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The light that goes round the box, drawn on a canvas so its tail fades smoothly: 90 short pieces, each a little
 * brighter than the one behind it, moving at an even speed all the way round. (0.15 drew it as twelve overlapping
 * dashes, and on a phone the steps between them showed as blocks.) With less motion asked for, a faint still ring.
 */
export function useBeam(box: () => HTMLElement | null, canvas: () => HTMLCanvasElement | null) {
  useEffect(() => {
    const el = box();
    const cv = canvas();
    const ctx = cv?.getContext('2d');
    if (!el || !cv || !ctx) return;
    const BLEED = 3; // the canvas reaches a little past the box so the line is never clipped
    const LAP = 9000; // one lap, in milliseconds
    const TAIL = 0.32; // the share of the way round that the tail covers
    const N = 90;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let colour = '#ff5a3c';
    let raf = 0;
    let t0 = 0;
    let painted = 0;
    // The outline of the box's border, walked by distance: four straight sides and four quarter circles.
    let segs: { len: number; at: (u: number) => [number, number] }[] = [];
    let total = 1;
    const shape = () => {
      w = el.offsetWidth;
      h = el.offsetHeight;
      dpr = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round((w + BLEED * 2) * dpr);
      cv.height = Math.round((h + BLEED * 2) * dpr);
      cv.style.width = w + BLEED * 2 + 'px';
      cv.style.height = h + BLEED * 2 + 'px';
      const i = 0.8; // on the middle of the 1px border
      const field = (el.querySelector('input, textarea, .h-box') as HTMLElement | null) || el; // the corner of the field itself
      const r = Math.min(parseFloat(getComputedStyle(field).borderTopLeftRadius) || 22, h / 2);
      const R = r - i;
      const arc = (cx: number, cy: number, a0: number) => (u: number): [number, number] => {
        const a = a0 + (u * Math.PI) / 2;
        return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      };
      const line = (x0: number, y0: number, x1: number, y1: number) => (u: number): [number, number] => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
      const q = (Math.PI * R) / 2;
      segs = [
        { len: w - 2 * r, at: line(r, i, w - r, i) },
        { len: q, at: arc(w - r, r, -Math.PI / 2) },
        { len: h - 2 * r, at: line(w - i, r, w - i, h - r) },
        { len: q, at: arc(w - r, h - r, 0) },
        { len: w - 2 * r, at: line(w - r, h - i, r, h - i) },
        { len: q, at: arc(r, h - r, Math.PI / 2) },
        { len: h - 2 * r, at: line(i, h - r, i, r) },
        { len: q, at: arc(r, r, Math.PI) },
      ];
      total = segs.reduce((s, g) => s + Math.max(0, g.len), 0) || 1;
      colour = getComputedStyle(cv).color || colour;
    };
    const point = (s: number): [number, number] => {
      let d = ((s % total) + total) % total;
      for (const g of segs) {
        if (g.len <= 0) continue;
        if (d <= g.len) return g.at(d / g.len);
        d -= g.len;
      }
      return segs[0].at(0);
    };
    const paint = (now: number) => {
      if (!t0) t0 = now;
      if (now - painted > 1000) {
        colour = getComputedStyle(cv).color || colour; // follows a switch to dark mode
        painted = now;
      }
      ctx.setTransform(dpr, 0, 0, dpr, BLEED * dpr, BLEED * dpr);
      ctx.clearRect(-BLEED, -BLEED, w + BLEED * 2, h + BLEED * 2);
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      if (still) {
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        for (let k = 0; k <= 160; k++) {
          const [x, y] = point((total * k) / 160);
          if (k) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
        return;
      }
      const head = (((now - t0) % LAP) / LAP) * total;
      const tail = total * TAIL;
      const step = tail / N;
      for (let k = 0; k < N; k++) {
        const a = head - tail + k * step;
        const f = (k + 1) / N;
        ctx.globalAlpha = 0.95 * f * f; // fades in smoothly from nothing to the bright head
        const [x0, y0] = point(a);
        const [x1, y1] = point(a + step / 2);
        const [x2, y2] = point(a + step + 0.15); // a hair of overlap, so no seam shows between pieces
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      raf = requestAnimationFrame(paint);
    };
    shape();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => shape()) : null;
    ro?.observe(el);
    raf = requestAnimationFrame(paint);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/** The box, with the light going round it, the microphone and the arrow. */
function AskBox({ wish, setWish, hint, onGo }: { wish: string; setWish: (w: string) => void; hint: string; onGo: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useBeam(
    () => ref.current?.querySelector('.k-dict-box') as HTMLElement | null,
    () => cv.current,
  );
  const ready = wish.trim().length > 0;
  return (
    <div className={cx('h-ask', ready && 'is-ready')} ref={ref}>
      <DictField className="h-box" multiline value={wish} onChange={setWish} max={1200} placeholder={hint} label="Make me a" />
      <canvas className="h-beam" ref={cv} aria-hidden="true" />
      <button type="button" className="h-send" aria-label="Make it" disabled={!ready} onClick={onGo}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
        </svg>
      </button>
    </div>
  );
}

/** A written app's tile, after Wabi: an icon in the app's own colours and font, its first letter as the mark. */
function AppTile({ tool }: { tool: Tool }) {
  const html = useStore<string>('app:' + tool.id, '');
  const fontId = useStore<string | null>('app-font:' + tool.id, null);
  const picked = useStore<string | null>('app-accent:' + tool.id, null);
  const c = conceptOf(html.slice(0, 1500)).colours;
  const bg = c[0] || '#1d1d1f';
  const acc = picked || (c[1] && c[1] !== bg ? c[1] : inkOn(bg));
  const font = fontById(fontId);
  if (font) loadFont(font);
  const mark = (tool.name.trim()[0] || '•').toUpperCase();
  return (
    <span className="h-tile" style={{ background: bg, color: acc, fontFamily: font ? `'${font.display}', ui-serif, Georgia, serif` : undefined }} aria-hidden="true">
      {mark}
    </span>
  );
}
