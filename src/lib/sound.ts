// Small synthesised sounds and (on Android) a short buzz. No audio files.
import { NATIVE } from '../config';
import { haptic } from './native';
import { getSettings } from './track';

type Ctx = AudioContext;
let ctx: Ctx | null = null;

function ac(): Ctx | null {
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, at = 0, type: OscillatorType = 'sine', vol = 0.07): void {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + at;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

const buzz = (ms: number | number[]) => {
  // The iPhone app has a real buzz (a web page on an iPhone has none): light for a tap, firmer for a step done.
  if (NATIVE) return void haptic(Array.isArray(ms) ? (ms[0] === 10 ? 'error' : 'success') : ms >= 12 ? 'medium' : 'light');
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* not supported */
  }
};

export type Sfx = 'tap' | 'pick' | 'back' | 'good' | 'bad' | 'done' | 'win';

export function sfx(kind: Sfx): void {
  if (!getSettings().sound) return;
  switch (kind) {
    case 'tap':
      tone(520, 0.05, 0, 'triangle', 0.04);
      break;
    case 'pick':
      tone(660, 0.06, 0, 'triangle', 0.06);
      tone(880, 0.08, 0.05, 'triangle', 0.05);
      buzz(8);
      break;
    case 'back':
      tone(420, 0.06, 0, 'triangle', 0.04);
      break;
    case 'good':
      tone(784, 0.09, 0, 'sine', 0.07);
      tone(1047, 0.14, 0.08, 'sine', 0.07);
      buzz(12);
      break;
    case 'bad':
      tone(220, 0.16, 0, 'sawtooth', 0.035);
      buzz([10, 40, 10]);
      break;
    case 'done':
      tone(659, 0.09, 0, 'sine', 0.07);
      tone(784, 0.09, 0.09, 'sine', 0.07);
      tone(988, 0.16, 0.18, 'sine', 0.07);
      buzz(15);
      break;
    case 'win':
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.16, i * 0.09, 'triangle', 0.07));
      buzz([15, 50, 25]);
      break;
  }
}
