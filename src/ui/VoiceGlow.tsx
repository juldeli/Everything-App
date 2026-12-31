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
const IDLE = 0.23;
const BREATH = 5.2;
const EVERY = 100; // ms from one reading to the next: the phone gives about fifteen a second

const still = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function VoiceGlow({ on, level }: { on: boolean; level: () => number }) {
  const [there, setThere] = useState(false); // from the first word heard until its light has gone out
  const [box, setBox] = useState<{ round: number; paper: string } | null>(null);
  const at = useRef<HTMLSpanElement>(null);
  const light = useRef<HTMLElement>(null);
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

  useArriving(at, on, box?.paper || '');
  return (
    <>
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

/** The words as they arrive. They are in the box at once, whole, for anybody who reads them another way; over the new ones lies a piece of the
 *  box's own paper, with a soft edge, that slides off to the right (Perplexity's words come in under such a soft edge: design/motion-sources.md). */
function useArriving(at: React.RefObject<HTMLSpanElement | null>, on: boolean, paper: string): void {
  const was = useRef<string | null>(null);
  useLayoutEffect(() => {
    const host = at.current?.parentElement;
    const field = host?.querySelector<HTMLTextAreaElement | HTMLInputElement>('textarea, input');
    if (!on || !host || !field) return void (was.current = null);
    const now = field.value;
    const before = was.current;
    was.current = now;
    if (before === null || now === before) return;
    // What they are saying now stays in sight, however long it gets.
    field.scrollTop = field.scrollHeight;
    field.scrollLeft = field.scrollWidth;
    let from = 0;
    while (from < before.length && from < now.length && before[from] === now[from]) from += 1;
    from = now.lastIndexOf(' ', from - 1) + 1; // from the start of a word
    const over = host.querySelector<HTMLElement>(':scope > .vg-new');
    if (!over || from >= now.length || still() || /, 0(\.\d+)?\)$/.test(paper)) return; // through clear paper the words would be seen
    const lines = linesOf(field, now, from);
    const f = field.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    const k = f.width / field.offsetWidth || 1;
    over.replaceChildren(
      ...lines.map((r, i) => {
        const cover = document.createElement('i');
        cover.style.cssText = `left:${(f.left - h.left) / k + r.x - 2}px;top:${(f.top - h.top) / k + r.y}px;width:${r.w + 4}px;height:${r.h}px;--paper:${paper}`;
        const sheet = cover.appendChild(document.createElement('b'));
        sheet.style.animationDelay = i * 60 + 'ms';
        sheet.addEventListener('animationend', () => cover.remove());
        return cover;
      }),
    );
  });
}

/** Where the words from `from` on stand in a text box, line by line, measured on a copy of it nobody sees. */
function linesOf(field: HTMLTextAreaElement | HTMLInputElement, text: string, from: number): { x: number; y: number; w: number; h: number }[] {
  const look = getComputedStyle(field);
  const one = field.tagName === 'INPUT';
  const copy = document.createElement('div');
  for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'wordSpacing', 'lineHeight', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'textAlign'] as const) copy.style[k] = look[k];
  copy.style.cssText += `;position:absolute;visibility:hidden;left:0;top:0;box-sizing:border-box;width:${field.clientWidth}px;white-space:${one ? 'pre' : 'pre-wrap'};overflow-wrap:break-word`;
  const words = copy.appendChild(document.createTextNode(text));
  const host = field.parentElement!;
  host.appendChild(copy);
  const range = document.createRange();
  range.setStart(words, from);
  range.setEnd(words, text.length);
  const c = copy.getBoundingClientRect();
  const k = c.width / copy.offsetWidth || 1;
  const down = one ? (field.clientHeight - copy.offsetHeight) / 2 : -field.scrollTop;
  const lines = [...range.getClientRects()].map((r) => ({ x: (r.left - c.left) / k - field.scrollLeft, y: (r.top - c.top) / k + down, w: r.width / k, h: r.height / k }));
  copy.remove();
  return lines.filter((r) => r.w > 1 && r.y > -r.h && r.y < field.clientHeight).slice(-3);
}
