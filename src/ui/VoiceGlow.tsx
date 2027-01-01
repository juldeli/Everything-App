// The light along the foot of a box while it listens, and the words as they arrive in it (31 December 2026, Julian, with a film: "Add voice
// glow whenever dictation is used in our app."; then "more low-key and on-brand, but still, like, there"; then "slightly more low-key and
// 60 FPS. Make it smooth. I just want to make sure it doesn't interfere with any text that's on screen, and make the text appear nicely.").
//
// The light is one still picture in our coral, no taller than the empty strip under the last line, and only its size and how faint it is
// change. Both are changed by the phone's graphics chip (a plain CSS transition from one reading of the voice to the next), so nothing is
// painted again and a busy page can't make it stutter. The piece it began as painted itself anew for every picture. How fast it follows a
// voice, and how it breathes in a silence, are still that piece's own numbers: design/motion-sources.md.
//
// Every box that listens has this one piece in it; tests/first.py (listen, glow) finds a box that has not.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// voice-glow 0.5.0, Jakub Antalik, MIT: seconds to rise and to settle, what is left in a silence, and how long one breath is.
const RISE = 0.325;
const SETTLE = 0.86;
const IDLE = 0.27; // (0.23 until 1 January 2027: "the voice glow should be more obvious")
const BREATH = 5.2;
const EVERY = 100; // ms from one reading to the next: the phone gives about fifteen a second

const still = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function VoiceGlow({ on, level, back, settle }: { on: boolean; level: () => number; back: (n: number) => void; settle: () => void }) {
  const [there, setThere] = useState(false); // from the first word heard until its light has gone out
  const [box, setBox] = useState<{ round: number; paper: string } | null>(null);
  const at = useRef<HTMLSpanElement>(null);
  const light = useRef<HTMLElement>(null);
  const halo = useRef<HTMLElement>(null);
  if (on && !there) setThere(true);
  useLayoutEffect(() => {
    const host = at.current?.parentElement;
    if (!there) return void (box && setBox(null));
    if (!host) return;
    // The corner and the paper are the box's own: it stands on our screens, by day and by night, and on an app in its own colours.
    const field = host.querySelector('textarea, input') || host;
    const look = getComputedStyle(field);
    // (Where the field has no paper of its own, the box round it is what is seen.)
    const round = parseFloat((/, 0\)$/.test(box ? box.paper : look.backgroundColor) ? getComputedStyle(host) : look).borderTopLeftRadius) || 0;
    const now = { round: Math.min(round, host.offsetHeight / 2), paper: box ? box.paper : look.backgroundColor };
    if (!box || box.round !== now.round) setBox(now);
  }); // each time, for a box may change its shape as it opens: the first screen's does, with the tap

  // The voice. Read ten times a second; what lies between two readings is drawn by the phone itself.
  useEffect(() => {
    if (!on || !box) return;
    const quiet = still();
    const t0 = performance.now();
    let before = t0;
    let now = 0;
    const read = () => {
      const t = performance.now();
      const to = Math.max(0, Math.min(1, level()));
      now += (to - now) * (1 - Math.exp(-(t - before) / 1000 / (to > now ? RISE : SETTLE)));
      before = t;
      const breath = quiet ? IDLE : IDLE * (0.8 + 0.2 * Math.sin(((t - t0) / 1000 / BREATH) * Math.PI * 2));
      const n = breath + (1 - breath) * now;
      const el = light.current;
      if (!el) return;
      el.style.transform = `scale(${(0.8 + 0.2 * n).toFixed(3)}, ${(0.3 + 0.7 * n).toFixed(3)})`;
      el.style.opacity = (0.3 + 0.7 * n).toFixed(3);
      if (halo.current) halo.current.style.opacity = n.toFixed(3);
    };
    read();
    const id = window.setInterval(read, EVERY);
    return () => window.clearInterval(id);
  }, [on, !!box]); // eslint-disable-line react-hooks/exhaustive-deps

  // It has stopped: the light goes out, and then it is gone.
  useEffect(() => {
    if (on || !there) return;
    const id = window.setTimeout(() => setThere(false), 520);
    return () => window.clearTimeout(id);
  }, [on, there]);

  useArriving(at, on);
  useSlideBack(at, on, back, settle);
  return (
    <>
      {/* Round the box, where there are no words: it swells with the voice. */}
      {there && box && (
        <span className="vg-out" aria-hidden="true" data-on={on || undefined}>
          <i ref={halo} style={{ borderRadius: box.round }} />
        </span>
      )}
      <span ref={at} className="vg" aria-hidden="true" data-on={on || undefined} data-there={(there && !!box) || undefined} style={there && box ? { background: box.paper, borderRadius: box.round } : undefined}>
        {there && box && (
          <span className="vg-in">
            <i ref={light} className="vg-light" />
            <i className="vg-edge" />
          </span>
        )}
      </span>
      <span className="vg-new" aria-hidden="true" />
    </>
  );
}

const FIRST = 16; // points to the left before the first word goes, so a tap or a scroll never takes one
const EACH = 26; // and for each word after it
/** While it listens, a slide to the left on the words takes the last ones back, one after another, and to the right again returns them: nobody has to
 *  stop, tap between two letters and start again (after @peterdev934's recorder, where the sound is dragged back: design/motion-sources.md). */
function useSlideBack(at: React.RefObject<HTMLSpanElement | null>, on: boolean, back: (n: number) => void, settle: () => void): void {
  useEffect(() => {
    const host = at.current?.parentElement;
    if (!on || !host) return;
    let from: { id: number; x: number; y: number; going: boolean } | null = null;
    const down = (e: PointerEvent) => {
      if (from?.going) settle();
      from = e.isPrimary && !(e.target as Element).closest('button') ? { id: e.pointerId, x: e.clientX, y: e.clientY, going: false } : null;
    };
    const move = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id) return;
      const left = from.x - e.clientX;
      if (!from.going) {
        if (left < FIRST || left < Math.abs(e.clientY - from.y) * 1.3) return;
        from.going = true;
        host.setPointerCapture?.(e.pointerId);
      }
      back(left < FIRST ? 0 : 1 + Math.floor((left - FIRST) / EACH));
    };
    const up = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id) return;
      if (from.going) settle();
      from = null;
    };
    // The slide is ours, not the phone's: said on the field as well, which scrolls by itself and so goes by its own word alone. Without it
    // the phone took the finger away after the first few points, and only a mouse could erase.
    const keep = (e: TouchEvent) => from?.going && e.cancelable && e.preventDefault();
    const ours = [host, host.querySelector<HTMLElement>('textarea, input')].filter((x) => !!x);
    const ways = ours.map((x) => x.style.touchAction);
    ours.forEach((x) => (x.style.touchAction = 'pan-y'));
    host.addEventListener('touchmove', keep, { passive: false });
    host.addEventListener('pointerdown', down);
    // (On the window: a mouse that presses the first screen's box gives it the keyboard, and the box moves from under it.)
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      ours.forEach((x, i) => (x.style.touchAction = ways[i]));
      host.removeEventListener('touchmove', keep);
      host.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      settle();
    };
  }, [on, back, settle]); // eslint-disable-line react-hooks/exhaustive-deps
}

const COPY = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'wordSpacing', 'lineHeight', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'textAlign'] as const;
const APART = 55; // ms between two words that were heard together
const SURE = 900; // ms after which the newest words are taken as heard, if nothing more comes

/** The words as they arrive (Julian, 31 December 2026: "make it cleaner how the words appear when dictating"). The box holds the true words all
 *  along; while it listens it shows a copy of them, made of one piece for each word. A new word comes out of a slight blur, one after another when
 *  several were heard at once; the newest are fainter until the phone goes on from them, as Apple shows words it may still change (WWDC25, 277); a word
 *  put right changes where it stands, and nothing else in the box moves. Numbers and sources: design/motion-sources.md. */
function useArriving(at: React.RefObject<HTMLSpanElement | null>, on: boolean): void {
  const copy = useRef<Copy | null>(null);
  const was = useRef<string | null>(null); // what was in the box when it began to listen
  useLayoutEffect(() => {
    const host = at.current?.parentElement;
    const field = host?.querySelector<Field>('textarea, input');
    if (copy.current && (!field || copy.current.field !== field)) {
      copy.current.end();
      copy.current = null;
    }
    if (!on || !field) was.current = null;
    else was.current ??= field.value;
    // Made with the first word heard: until then the box may still be changing its shape.
    if (on && !copy.current && host && field && was.current !== field.value) {
      copy.current = copyOf(host.querySelector<HTMLElement>(':scope > .vg-new')!, field, () => (copy.current = null));
      copy.current.says(was.current!);
    }
    copy.current?.says(field!.value);
  });
  // The last words may still come once it has stopped, and are shown the same way.
  useEffect(() => {
    if (on) return;
    const id = window.setTimeout(() => copy.current?.end(), 700);
    return () => window.clearTimeout(id);
  }, [on]);
  useEffect(() => () => copy.current?.end(), []);
}

type Field = HTMLTextAreaElement | HTMLInputElement;
type Copy = { field: Field; says: (now: string) => void; end: () => void };
function copyOf(over: HTMLElement, field: Field, gone: () => void): Copy {
  const look = getComputedStyle(field);
  const one = field.tagName === 'INPUT';
  const pane = document.createElement('div');
  const text = pane.appendChild(document.createElement('p'));
  text.style.color = look.color;
  pane.className = one ? 'vg-pane is-one' : 'vg-pane';
  over.replaceChildren(pane);
  let shown: { word: string; el: HTMLElement }[] = [];
  let sure = 0;
  const place = () => {
    for (const k of COPY) text.style[k] = look[k]; // it is kept up to date by the browser
    const f = field.getBoundingClientRect();
    const h = over.getBoundingClientRect();
    const k = f.width / field.offsetWidth || 1;
    const edge = field.clientLeft;
    pane.style.cssText = `left:${(f.left - h.left) / k + edge}px;top:${(f.top - h.top) / k + field.clientTop}px;width:${field.clientWidth}px;height:${field.clientHeight}px`;
    // What they are saying now stays in sight, however long it gets.
    if (!one) pane.toggleAttribute('data-over', text.offsetHeight > field.clientHeight + 1);
    text.style.transform = one ? `translateX(${-Math.max(0, text.scrollWidth - field.clientWidth)}px)` : `translateY(${-Math.max(0, text.offsetHeight - field.clientHeight)}px)`;
  };
  let begun = false;
  const says = (now: string) => {
    const words = now.match(/\S+/g) || [];
    const first = !begun;
    begun = true;
    if (!first && words.length === shown.length && words.every((w, i) => w === shown[i].word)) return place();
    let fresh = 0;
    const next = words.map((word, i) => {
      const was = shown[i];
      if (was?.word === word) return was;
      if (was) {
        // Only a capital or a comma: the same word, and nobody needs to see it change.
        const same = was.el.textContent!.toLowerCase().replace(/\W/g, '') === word.toLowerCase().replace(/\W/g, '');
        was.el.textContent = word;
        was.word = word;
        if (!same && !first) (was.el.className = ''), void was.el.offsetWidth, (was.el.className = 'is-put is-new');
        return was;
      }
      const el = document.createElement('span');
      el.textContent = word;
      if (!first) {
        el.className = 'is-in is-new';
        el.style.animationDelay = Math.min(fresh++, 6) * APART + 'ms';
      }
      return { word, el };
    });
    // The words before the newest are sure now.
    if (!first && next.length > shown.length) for (const s of shown) s.el.classList.remove('is-new');
    for (const s of shown.slice(next.length)) (s.el.nextSibling?.remove(), s.el.remove());
    for (const n of next.slice(shown.length)) text.append(n.el, ' ');
    shown = next;
    window.clearTimeout(sure);
    sure = window.setTimeout(() => shown.forEach((s) => s.el.classList.remove('is-new')), SURE);
    place();
  };
  const end = () => {
    window.clearTimeout(sure);
    field.removeEventListener('beforeinput', end);
    field.classList.remove('vg-copied');
    if (!one) field.scrollTop = field.scrollHeight;
    else field.scrollLeft = field.scrollWidth;
    pane.remove();
    gone();
  };
  field.classList.add('vg-copied');
  field.addEventListener('beforeinput', end); // they type: the box itself again, at once
  return { field, says, end };
}
