// Home: everything the person has made, as blobs to tap. First time, an invitation to make one.
import { useState } from 'react';
import { APP_NAME, MAKER, PREVIEW } from '../config';
import { useAi } from '../lib/ai';
import { conceptOf, holdWish, inkOn } from '../lib/make';
import { fontById, loadFont } from '../lib/fonts';
import { HINTS, useTyped } from '../lib/typed';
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
// Ready ideas for the first screen: each one finishes the sentence "Make me a…".
const STARTS = ['flashcards for my French', 'gym log for my push, pull, legs split', 'revision timetable for my exams', 'scorecard for my golf rounds'];
// Real apps the builder made, photographed: a slowly moving wall on the first screen. Tap one to make your own version.
// Each picture is in public/gallery/; the words go in the box, ready to change. Picked to be unexpected, so the wall
// shows how far it goes: a film tier list, a sourdough starter, dreams, a DJ set. How they were made: CLAUDE.md.
const G = (f: string) => import.meta.env.BASE_URL + 'gallery/' + f + '.webp';
export const GALLERY: { img: string; name: string; wish: string }[] = [
  { img: G('tiers'), name: 'Film tier list', wish: 'tier list of every film I watch' },
  { img: G('sourdough'), name: 'Sourdough log', wish: 'log for my sourdough starter, and when it will be ready to bake' },
  { img: G('dreams'), name: 'Dream journal', wish: 'dream journal that shows who and what keeps coming back' },
  { img: G('verbs'), name: 'Spanish verb game', wish: 'game to drill my Spanish verbs against the clock' },
  { img: G('setlist'), name: 'DJ set planner', wish: 'DJ set planner that checks key and BPM between tracks' },
  { img: G('chess'), name: 'Chess openings', wish: 'trainer for the chess openings I keep losing' },
  { img: G('stubs'), name: 'Gig ticket wall', wish: 'wall of ticket stubs for every gig I go to' },
  { img: G('fives'), name: 'Five-a-side stats', wish: 'stats for my five-a-side team, with player of the match votes' },
  { img: G('cube'), name: 'Cube timer', wish: 'speedcubing timer with my best and my averages' },
];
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

/** The first screen of a link with AI: the box itself, a few ready starts, nothing to read first. */
function Start() {
  const settings = {
    ...SETTINGS0,
    ...useStore<Partial<Settings>>('settings', SETTINGS0),
  };
  const [wish, setWish] = useState('');
  const [install, setInstall] = useState(false);
  const installFirst = !PREVIEW && isIOS() && !isStandalone();
  useCalmFrame();
  const begin = (text: string) => {
    if (!settings.seen) patchSettings({ seen: true });
    holdWish(text.trim().slice(0, 1200));
    go('make', { k: uid() });
  };
  return (
      <div className="scr h-start">
        <div className="scr-body">
          <div className="h-start-in">
            <h1 className="h-make">Make me a…</h1>
            <WishBox wish={wish} setWish={setWish} />
            {GALLERY.length ? (
              <Wall onPick={(w) => (sfx('tap'), setWish(w))} />
            ) : (
              <div className="h-starts">
                {STARTS.map((x) => (
                  <button key={x} type="button" className="h-start-chip" onClick={() => (sfx('tap'), setWish(x))}>
                    {x}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="scr-foot">
          <Slab tone="acc" size="lg" sound="pick" disabled={!wish.trim()} onClick={() => begin(wish)}>
            Make it
          </Slab>
          <Slab
            tone="card"
            size="sm"
            onClick={() => {
              if (!settings.seen) patchSettings({ seen: true });
              startBuilder();
            }}
          >
            Or start from a ready-made tool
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
        </Sheet>
      </div>
    );
}

/** The box, finishing its own sentence while it is empty. On its own so the typing redraws nothing else. */
function WishBox({ wish, setWish }: { wish: string; setWish: (w: string) => void }) {
  const hint = useTyped(HINTS, !wish);
  return <DictField className="h-box" multiline value={wish} onChange={setWish} max={1200} placeholder={hint} label="Make me a" />;
}

/** The wall: apps people have made, in phones, drifting past. Twice over, so the loop never shows a seam. */
function Wall({ onPick }: { onPick: (wish: string) => void }) {
  return (
    <div className="h-wall" data-drift aria-label="Apps people have made">
      <div className="h-wall-track">
        {[...GALLERY, ...GALLERY].map((g, i) => (
          <button key={i} type="button" className="h-phone" tabIndex={i >= GALLERY.length ? -1 : 0} aria-hidden={i >= GALLERY.length} onClick={() => onPick(g.wish)}>
            <span className="h-phone-screen">
              <img src={g.img} alt="" decoding="async" draggable={false} />
            </span>
            <span className="h-phone-name">{g.name}</span>
          </button>
        ))}
      </div>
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
