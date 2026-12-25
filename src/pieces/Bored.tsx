// "Bored? Play a game", a choice in the wait and never started by itself (?bored=1, 24 December 2026; Julian: "maybe we should have a button that says,
// like, if you're bored, play a game... on the side, and otherwise they can just see all the check marks"). The game is our own, Pack it, on the
// game kit (kit/games/pack.html): the drawings on what they picked, thrown into a phone that sways, sealed like every app, over the whole wait. How far the app is stays in sight, one tap goes back, and an app that is
// ready while they play waits for them to say so. Only on the web link, until he has seen the films. tests/bored.py.
import '../bored.css';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { peekDoc } from '../lib/make';
import { haptic } from '../lib/native';
import { sfx } from '../lib/sound';
import { PUSH } from '../lib/spring';
import { read, write } from '../lib/store';
import { track } from '../lib/track';
import { glyphText } from './choice';
import { I, appEl } from '../ui/kit';

const SAVED = 'wait-pack'; // its best round and its switches, kept like any app's
let playing = false;
let ready: (() => void) | null = null;
let tell: (() => void) | null = null;
/** The app is made: it opens now, or, with a game going on, when they say so. */
export function whenDone(open: () => void): void {
  if (!playing) return open();
  ready = open;
  tell?.();
}

const page = async (acc: string, words: string[]): Promise<string> => {
  const html = (await import('../../kit/games/pack.html?raw')).default;
  const draw = [...new Set(words)].slice(0, 12);
  const theirs = '<script>window.PACK=' + JSON.stringify({ acc, draw: draw.length > 2 ? draw.map(glyphText) : [] }).replace(/</g, '\\u003c') + '</' + 'script>';
  const keep = "<script>if(window.host)window.host.set=function(k,v){parent.postMessage({__bored:1,k:String(k),v:v},'*');return Promise.resolve(true)}</script>";
  return peekDoc(html, read<Record<string, unknown>>(SAVED, {}) || {}, undefined, null, null, null, { moving: true }).replace('</head>', () => theirs + keep + '</head>');
};

export function Bored({ pct, name, acc, draw, over }: { pct: number; name: string; /** Their colour, and the words of the drawings on what they picked. */ acc: string; draw: string[]; /** It is about to open: nothing to be bored by any more. */ over?: boolean }) {
  const [doc, setDoc] = useState('');
  const [open, setOpen] = useState(false);
  const [made, setMade] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const start = () => {
    sfx('tap');
    void haptic('light');
    playing = true;
    tell = () => setMade(true);
    setOpen(true);
    track('wait_game', { at: Math.round(pct) });
    void page(acc, draw).then(setDoc, () => close());
  };
  const close = () => {
    playing = false;
    tell = null;
    setOpen(false);
    const go = ready;
    ready = null;
    if (go) window.setTimeout(go, 60); // the wait is in sight again, and grows into the app as it does without a game
  };
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      const d = e.data as { __bored?: number; k?: string; v?: unknown };
      if (e.source !== frame.current?.contentWindow || d?.__bored !== 1 || typeof d.k !== 'string' || JSON.stringify(d.v ?? null).length > 4000) return;
      write(SAVED, { ...(read<Record<string, unknown>>(SAVED, {}) || {}), [d.k.slice(0, 40)]: d.v });
    };
    window.addEventListener('message', hear);
    return () => {
      window.removeEventListener('message', hear);
      playing = false;
      ready = tell = null;
    };
  }, []);
  return (
    <>
      {!over && (
        <button type="button" className="bo-btn" onClick={start}>
          Bored? <b>Play a game</b>
        </button>
      )}
      {createPortal(
      <AnimatePresence>
        {open && (
          <motion.div className="bo" role="dialog" aria-modal="true" aria-label="A game while you wait" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={PUSH}>
            <div className="bo-top">
              <button type="button" className="bo-back" aria-label="Back to the wait" onClick={() => (sfx('back'), close())}>
                <I.back />
              </button>
              <span className="bo-say" role="status">
                {made ? (
                  <b>Your app is ready</b>
                ) : (
                  <>
                    <b>{Math.floor(pct)}%</b> {name}
                  </>
                )}
              </span>
              {made ? (
                <motion.button type="button" className="bo-open" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={PUSH} onClick={() => (sfx('tap'), close())}>
                  Open it
                </motion.button>
              ) : (
                <span className="bo-room" />
              )}
              <i className="bo-line" style={{ transform: `scaleX(${made ? 1 : pct / 100})` }} aria-hidden="true" />
            </div>
            {doc && <iframe ref={frame} className="bo-frame" title="Pack it" sandbox="allow-scripts" srcDoc={doc} />}
          </motion.div>
        )}
      </AnimatePresence>,
      appEl(),
      )}
    </>
  );
}
