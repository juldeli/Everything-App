// One thing only a real iPhone can say (29 December 2026): whether what we hand to its graphics chip really goes on, at full speed, while the page is busy.
// Two of our full stops cross the screen for six seconds. A is moved as everything is now, B as an app used to be moved, by a script. Once a second the page is
// kept busy for a fifth of a second, as an app does that is being opened. Which one glides is all that is asked. Under You, New designs, in Julian's build alone.
import { useEffect, useRef, useState } from 'react';
import { track } from '../lib/track';
import { sfx } from '../lib/sound';

const LONG = 6000;
const WAY = 1200; // from one side to the other
export function SmoothTest({ onClose }: { onClose: () => void }) {
  const a = useRef<HTMLElement>(null);
  const b = useRef<HTMLElement>(null);
  const [step, setStep] = useState<'go' | 'ask' | 'done'>('go');
  const [turn, setTurn] = useState(0);
  const fps = useRef(0);
  useEffect(() => {
    const [x, y] = [a.current, b.current];
    if (step !== 'go' || !x || !y) return;
    const far = (x.parentElement?.offsetWidth || 300) - 44;
    const run = x.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${far}px)` }], { duration: WAY, iterations: LONG / WAY, direction: 'alternate', easing: 'ease-in-out', fill: 'both' });
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
    const t0 = performance.now();
    let n = 0;
    let f = requestAnimationFrame(function draw() {
      const t = performance.now() - t0;
      n++;
      const way = Math.min(t, LONG - 1) / WAY;
      const p = way % 1;
      y.style.transform = `translateX(${far * ease(Math.floor(way) % 2 ? 1 - p : p)}px)`;
      if (t < LONG) return void (f = requestAnimationFrame(draw));
      fps.current = Math.round((n * 1000) / t);
      setStep('ask');
    });
    const busy = window.setInterval(() => {
      const from = performance.now();
      while (performance.now() - from < 200); // the page can do nothing else
    }, 1000);
    return () => (run.cancel(), cancelAnimationFrame(f), window.clearInterval(busy));
  }, [step, turn]);
  const say = (which: string) => {
    sfx('pick');
    track('smooth_test', { which, fps: fps.current });
    setStep('done');
  };
  return (
    <div className="sm" role="dialog" aria-label="Which dot is smoother?">
      <h1 className="ds-h">{step === 'done' ? 'Thank you' : 'Watch the two dots'}</h1>
      <p className="ds-p">{step === 'go' ? 'Six seconds. One of them may stutter.' : step === 'ask' ? 'Which one was smoother?' : 'That is all I needed.'}</p>
      <div className="sm-lanes" aria-hidden="true">
        {(['A', 'B'] as const).map((l) => (
          <div key={l} className="sm-lane">
            <b>{l}</b>
            <span>
              <i ref={l === 'A' ? a : b} />
            </span>
          </div>
        ))}
      </div>
      <div className="ds-foot">
        {step === 'ask' &&
          ['A', 'B', 'The same'].map((w) => (
            <button key={w} type="button" className="ds-go" onClick={() => say(w)}>
              {w}
            </button>
          ))}
        {step === 'ask' && (
          <button type="button" className="ds-back" onClick={() => (setTurn((n) => n + 1), setStep('go'))}>
            Show me again
          </button>
        )}
        {step === 'done' && (
          <button type="button" className="ds-go" onClick={onClose}>
            Close
          </button>
        )}
      </div>
    </div>
  );
}
