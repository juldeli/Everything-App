// Home: everything the person has made, as blobs to tap. First time, an invitation to make one.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import { useStore } from '../lib/store';
import { useTools } from '../lib/tools';
import { SETTINGS0, type Settings, patchSettings, setTracking, track } from '../lib/track';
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
          {!PREVIEW && settings.track && (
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

  // Suggest one next tool: the one that pairs with the latest thing they made.
  const last = tools[tools.length - 1];
  const nextId = defById(last.def)?.next;
  const next = nextId && !tools.some((t) => t.def === nextId) ? defById(nextId) : undefined;
  const per = next ? 11 : 15;
  const pages = Math.max(1, Math.ceil(tools.length / per));
  const p = Math.min(page, pages - 1);
  const shown = tools.slice(p * per, p * per + per);

  return (
    <div className="scr">
      <div className="scr-top">
        <span className="h-word">{APP_NAME}</span>
        <IconBtn label="You and settings" onClick={() => go('you')}>
          <I.user />
        </IconBtn>
      </div>
      <div className="scr-body">
        <div className="h-grid grow">
          {shown.map((t) => (
            <button
              key={t.id}
              type="button"
              className="h-item"
              onClick={() => {
                sfx('tap');
                go('t/' + t.id);
              }}
            >
              {t.def === 'app' ? <AppTile tool={t} /> : <Blob emoji={t.look.emoji} hue={t.look.hue} shape={t.look.shape} size={62} />}
              <span className="h-item-name">{t.name}</span>
            </button>
          ))}
          <button
            type="button"
            className="h-item"
            onClick={() => {
              sfx('pick');
              startBuilder();
            }}
          >
            <span className="k-blob sh1 h-plus" style={{ ['--sz' as string]: '62px' }} aria-hidden="true">
              +
            </span>
            <span className="h-item-name">Make a tool</span>
          </button>
        </div>
        {pages > 1 && (
          <div className="k-pager">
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
        {next && (
          <button
            type="button"
            className="h-sugg"
            onClick={() => {
              sfx('pick');
              track('suggestion_tapped', { def: next.id, after: last.def });
              startBuilder({ def: next.id });
            }}
          >
            <Blob emoji={next.emoji} hue={null} blank shape={4} size={44} />
            <span className="r-main">
              <span className="r-title">Next idea: {next.label.toLowerCase()}</span>
              <span className="r-sub">{next.eg}</span>
            </span>
            <I.next />
          </button>
        )}
      </div>
      <div className={cx('scr-foot', ai && 'h-foot2')}>
        {ai && (
          <Slab tone="acc" size="lg" sound="pick" onClick={() => go('make', { k: uid() })}>
            <LineIcon name="sparkle" size={20} />
            Make me a…
          </Slab>
        )}
        <Slab tone={ai ? 'card' : 'acc'} size="lg" sound="pick" onClick={() => startBuilder()}>
          Make a tool
        </Slab>
      </div>
    </div>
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
      <div className="scr-body">
        <div className="h-top">
          <span className="h-brand">
            Everything<i aria-hidden="true" />
          </span>
          {preview && tools.length > 0 && (
            <button type="button" className="h-mine" onClick={() => go('', undefined, true)}>
              Your apps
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
              {c.wild ? <LineIcon name="sparkle" size={18} /> : !wish.trim() ? <LineIcon name={START_ICON[i] || 'plus'} size={18} /> : null}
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
        {!PREVIEW && settings.track && (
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
// The starts' icons, in the order of STARTERS: tracker, planner, timer, game.
const START_ICON = ['chart', 'calendar', 'timer', 'game'];
if (START_ICON.length !== STARTERS.length) throw new Error('every start needs an icon');

/** The examples: the one on show big in the middle, its neighbours peeking in at the sides, each cut off half way down. */
function Showcase({ at }: { at: number }) {
  const n = EXAMPLES.length;
  const seen = useRef(new Set<number>()); // a picture is only fetched once it comes near the front, then kept
  return (
    <div className="h-show" aria-hidden="true">
      {EXAMPLES.map((e, i) => (
        <span key={'g-' + e.key} className={cx('h-glow', i === at && 'on')} style={{ ['--g' as string]: e.glow }} />
      ))}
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
      <span className="h-fade" />
    </div>
  );
}

// The light that goes round the box: twelve overlapping dashes of growing length, so it has a fading tail.
const LENS = Array.from({ length: 12 }, (_, i) => Math.round(((26 * (i + 1)) / 12) * 1000) / 1000);

/** The box, with the light going round it, the microphone and the arrow. */
function AskBox({ wish, setWish, hint, onGo }: { wish: string; setWish: (w: string) => void; hint: string; onGo: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current?.querySelector('.k-dict-box');
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setSize({ w: Math.round((el as HTMLElement).offsetWidth), h: Math.round((el as HTMLElement).offsetHeight) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ready = wish.trim().length > 0;
  const { w, h } = size;
  const r = Math.min(22, h / 2);
  const i = 0.75;
  const d = `M${r},${i} H${w - r} A${r - i},${r - i} 0 0 1 ${w - i},${r} V${h - r} A${r - i},${r - i} 0 0 1 ${w - r},${h - i} H${r} A${r - i},${r - i} 0 0 1 ${i},${h - r} V${r} A${r - i},${r - i} 0 0 1 ${r},${i} Z`;
  return (
    <div className={cx('h-ask', ready && 'is-ready')} ref={ref}>
      <DictField className="h-box" multiline value={wish} onChange={setWish} max={1200} placeholder={hint} label="Make me a" />
      {w > 0 && (
        <svg className="h-beam" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path className="h-beam-still" d={d} pathLength={100} />
          <g className="h-beam-run">
            {LENS.map((L, k) => (
              <path key={k} d={d} pathLength={100} strokeDasharray={`${L} ${Math.round((100 - L) * 1000) / 1000}`} />
            ))}
          </g>
        </svg>
      )}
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
