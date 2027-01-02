// The first screen's show (29 December 2026; Julian picked it from 24, "do 10 for landing screen but puff it up"): a wish types itself, the send button is
// pressed, and its orange disc, our full stop, flies to the phone and becomes the app. The page takes the app's colour, the app's own cards come up one after
// another, things from it look out from behind the phone, a finger uses it, and the next wish begins.
//
// Whose it is: typing a wish and being shown the answer, Perplexity; the colour that spreads over the page from the button that was pressed, ChatGPT's own
// welcome (60fps.design, "ChatGPT Dot"); the things that slip out from behind a phone and back, Wabi's first page (60fps.design, "Wabi hero"); one
// element that travels on into the next, Family (lib/stop.ts). The springs are Motion's (15.0.3, MIT), its own sums for `visualDuration` and `bounce`.
//
// How it stays smooth on an iPhone (docs/notes/moves.md): nothing here is drawn by a script while it moves. Every move of a change is worked out beforehand
// and handed over in one go, place, size and see-through only, in plain steps, which the phone's graphics chip runs by itself even while the page is busy.
// The next app is made ready while the words are being typed, when nothing else moves.
import { local } from './american';
import { calm } from './glide';
import { moves } from './router';
import { RISE, type RiseCut, type Step } from './rise-cuts';
import { callsHere, moneyHere } from './units';

/** One of the things behind the phone: its picture, its middle and its size in the points of the phone (248 wide), and how it leans. */
type Thing = [pic: string, x: number, y: number, size: number, lean: number];
export type RiseApp = RiseCut & { key: string; words: string; tags: string[]; tint: string; dark: string; things: Thing[]; pics: string };
/** An app that shows money, a date or a British word has a picture of its own for an American phone (AMERICA in tools/rise/apps.py). */
const picsOf = (key: string): string => (callsHere() && RISE[key + '-us'] ? key + '-us' : key);
const app = (key: string, words: string, tint: string, dark: string, tags: string, ...things: Thing[]): RiseApp => ({ key, words: local(words), tint, dark, tags: tags.split(' '), things, pics: picsOf(key), ...RISE[picsOf(key)] });

/** In this order. The first is there when the screen opens, and the first few are the plainest use there is: a list, money, a week, learning. None is about the body and none is a game or a puzzle (Apple, 29 December 2026); the knitting is one our own AI wrote, as it came. */
const EVERY: readonly RiseApp[] = [
  app('shopping', 'shopping list', '#dcebc6', '#1c2811', 'shopping groceries grocery list supermarket food', ['basket', -10, 404, 118, -10], ['tomato', 262, 118, 84, 12], ['avocado', 266, 330, 76, 14]),
  app('savings', 'savings pot for Portugal', '#fdd3c1', '#3a190f', 'savings save saving money budget pot goal', ['coin', 264, 134, 88, 12], ['sunglasses', -16, 214, 92, -14], ['palm', 264, 380, 112, 8]),
  app('planner', 'planner for my week', '#c8e6da', '#0d2c22', 'planner plan week day schedule timetable calendar diary todo tasks', ['clock', 262, 138, 96, 10], ['calendar', -12, 396, 112, -8]),
  app('flashcards', 'flashcards for Spanish', '#d1dcfd', '#141e48', 'flashcard flashcards cards spanish french vocab revision revise exam exams study language', ['books', -10, 398, 112, -8], ['graduation', 262, 116, 104, 10], ['pencil', 264, 356, 72, 6]),
  app('chores', 'chore chart for the kids', '#fbe6a6', '#30260b', 'chore chores kids children jobs cleaning family', ['broom', 264, 148, 104, 8], ['teddy', -10, 402, 112, -8], ['star', -4, 150, 62, -14]),
  app('countdown', 'countdown to Lisbon', '#cbe2f5', '#0f2537', 'countdown holiday trip travel days flight', ['plane', -8, 120, 100, -6], ['luggage', 264, 398, 112, 8], ['camera', -10, 322, 74, -12]),
  app('books', 'log of the books I read', '#ecdcc4', '#2b1d10', 'book books read reading novel novels library log', ['book', -12, 398, 114, -8], ['glasses', 262, 128, 100, 10], ['cup', 266, 372, 86, 6]),
  app('knit', 'row counter for my knitting', '#f8d2db', '#36161f', 'knit knitting crochet wool yarn rows counter', ['yarn', 262, 128, 108, 10], ['thread', -8, 396, 96, -10]),
];
// Two of the pictures have prices in them, in pounds or in dollars. A phone that counts in neither starts with the others (31 December 2026: Tokyo saw £).
export const RISE_APPS: readonly RiseApp[] = callsHere() || moneyHere() === '£' ? EVERY : EVERY.filter((a) => !/^(shopping|savings)$/.test(a.key));

/** The app that what is in the box asks for, if one does. */
export function riseFor(text: string): number {
  const ws: string[] = text.toLowerCase().match(/[a-z]+/g) ?? [];
  let [best, most] = [-1, 0];
  RISE_APPS.forEach((a, i) => {
    const n = a.tags.filter((t) => ws.includes(t)).length;
    if (n > most) [best, most] = [i, n];
  });
  return best;
}

// The phone is drawn 248 points wide and stands at whatever size there is room for (rise.css). Its screen, and what a point of an app is on it:
export const PHONE = { w: 248, h: 518.9, edge: 6 };
const SCR = { w: PHONE.w - 2 * PHONE.edge, h: PHONE.h - 2 * PHONE.edge };
const F = SCR.w / 360;
const FLOOD = 720; // across, of the circle that fills it
const HIT = { x: SCR.w / 2, y: SCR.h * 0.42 }; // where our full stop lands

const base = import.meta.env.BASE_URL;
const pic = (a: RiseApp, s = '') => `${base}rise/${a.pics}${s}.webp`;
const thing = (t: Thing) => `${base}rise/t-${t[0]}.webp`;

/** Motion's spring, written out picture by picture: how far it has come, from 0 to 1 and, with bounce, a little past it. */
const kept = new Map<string, number[]>();
export function spring(seconds: number, bounce = 0): number[] {
  const id = seconds + ' ' + bounce;
  const have = kept.get(id);
  if (have) return have;
  const w = (2 * Math.PI) / (seconds * 1.2);
  const z = 1 - bounce;
  const out: number[] = [];
  for (let i = 0; i < 120; i++) {
    const t = i / 60;
    const left = z >= 1 ? Math.exp(-w * t) * (1 + w * t) : Math.exp(-z * w * t) * (Math.cos(w * Math.sqrt(1 - z * z) * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(w * Math.sqrt(1 - z * z) * t));
    out.push(+(1 - left).toFixed(4));
    if (t > seconds && Math.exp(-z * w * t) * (1 + (z >= 1 ? w * t : 0)) < 0.003) break;
  }
  out[out.length - 1] = 1;
  kept.set(id, out);
  return out;
}
const T = (x: number, y: number, s = 1, more = '') => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})${more}`;

// The pictures of the app on show and of the next, unpacked and kept: a screen that slides in must have its phone full from the first picture of the slide.
const held = new Map<string, HTMLImageElement>();
export function warm(i: number): Promise<unknown> {
  const a = RISE_APPS[i];
  return Promise.all(
    [pic(a), pic(a, '-p'), ...a.things.map(thing)].map((src) => {
      const im = held.get(src) ?? Object.assign(new Image(), { src });
      held.delete(src);
      held.set(src, im); // the newest last
      for (const old of held.keys()) if (held.size > 15) held.delete(old);
      return im.decode();
    }),
  );
}

export type RiseEls = { scr: HTMLElement; page: HTMLElement; stand: HTMLElement; things: HTMLElement; phone: HTMLElement; screen: HTMLElement; ask: HTMLElement; type: HTMLElement };
type Layer = { i: number; el: HTMLElement; bits: HTMLElement[]; flood: HTMLElement[]; bare: HTMLElement; things: HTMLElement[]; box: HTMLElement };

export class Rise {
  /** The app on show. */
  at = 0;
  private now: Layer;
  private next: Layer | null = null;
  private timers = new Set<number>();
  private runs = new Set<Animation>();
  private on = false;
  private busy = 0; // until when a change is going
  private seen = 0;
  private want = -1;
  private hands: HTMLElement;
  /** `peek`: its things look out from behind the phone once it stands there. Until then they are behind it: they stood there for half a second, went, and came
   *  out again (30 December 2026). */
  constructor(private e: RiseEls, first: number, private told: (i: number) => void, private peek = false) {
    this.at = first;
    this.hands = Object.assign(document.createElement('i'), { className: 'ri-hand' });
    this.now = this.make(first);
    this.put(this.now);
    e.screen.append(this.now.el, this.hands);
    e.things.append(this.now.box);
    if (peek) this.now.things.forEach((t, k) => (t.style.transform = this.hid(this.now, k)));
    this.paint(first);
  }

  // ---------- what it is made of ----------
  private make(i: number): Layer {
    const a = RISE_APPS[i];
    const div = (cls: string, css: Partial<CSSStyleDeclaration> = {}) => {
      const d = document.createElement('div');
      d.className = cls;
      Object.assign(d.style, css);
      return d;
    };
    const el = div('ri-app');
    const round = (c: string) => div('ri-flood', { background: c, left: HIT.x - FLOOD / 2 + 'px', top: HIT.y - FLOOD / 2 + 'px', width: FLOOD + 'px', height: FLOOD + 'px' });
    const flood = [round('var(--h-coral)'), round(a.top)];
    const bare = div('ri-bare', { backgroundImage: `url(${pic(a)})`, backgroundColor: a.top }); // (its colour before its picture is unpacked: never an empty black phone)
    const sheet = `url(${pic(a, '-p')})`;
    const size = `${(a.sheet[0] * F).toFixed(2)}px ${(a.sheet[1] * F).toFixed(2)}px`;
    const bits = a.bits.map(([x, y, w, h, sx, sy]) =>
      div('ri-bit', { left: x * F + 'px', top: y * F + 'px', width: w * F + 'px', height: h * F + 'px', backgroundImage: sheet, backgroundSize: size, backgroundPosition: `${(-sx * F).toFixed(2)}px ${(-sy * F).toFixed(2)}px` }),
    );
    bits.slice(a.n).forEach((b) => (b.style.opacity = '0')); // what comes as it is used
    el.append(...flood, bare, ...bits);
    const box = div('ri-things');
    const things = a.things.map((t) => {
      const d = div('ri-thing', { left: t[1] - t[3] / 2 + 'px', top: t[2] - t[3] / 2 + 'px', width: t[3] + 'px', height: t[3] + 'px', rotate: t[4] + 'deg' });
      const im = Object.assign(new Image(), { src: thing(t), alt: '', draggable: false });
      d.append(im);
      return d;
    });
    box.append(...things);
    return { i, el, bits, flood, bare, things, box };
  }
  /** As it stands when nothing moves: the whole app, and no circles under it. */
  private put(l: Layer): void {
    l.flood.forEach((f) => (f.style.display = 'none'));
  }
  private tint = (i: number): string => (document.documentElement.dataset.dark === '1' ? RISE_APPS[i].dark : RISE_APPS[i].tint);
  paint(i = this.at): void {
    this.e.page.style.backgroundColor = this.tint(i);
  }

  // ---------- time ----------
  private after(ms: number, f: () => void): void {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      f();
    }, ms);
    this.timers.add(id);
  }
  private clear(): void {
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers.clear();
  }
  /** One move, handed over whole. It holds where it ends until `end` is set down for good. */
  private go(el: Element, frames: Keyframe[], ms: number, delay = 0, easing = 'linear', fill: FillMode = 'both'): Animation {
    const a = el.animate(frames, { duration: ms, delay, easing, fill });
    a.id = 'rise';
    this.runs.add(a);
    a.onfinish = () => this.runs.delete(a);
    return a;
  }
  private spring(el: Element, at: (p: number) => string, seconds: number, bounce: number, delay = 0, fill: FillMode = 'both'): Animation {
    const s = spring(seconds, bounce);
    return this.go(el, s.map((p) => ({ transform: at(p) })), ((s.length - 1) * 1000) / 60, delay, 'linear', fill);
  }

  // ---------- the show ----------
  /** It has not begun yet. */
  get fresh(): boolean {
    return !this.seen;
  }
  /** The one whose words stand in the box. */
  saying = 0;
  /** They look out, as the screen opens, whether or not somebody writes already. */
  look(): void {
    if (!this.peek) return;
    this.peek = false;
    this.now.things.forEach((t, k) => {
      this.out(this.now, t, k, 60);
      t.style.transform = '';
    });
  }
  start(): void {
    if (this.on) return;
    this.on = true;
    if (!moves()) return;
    this.e.scr.classList.toggle('ri-moves', !calm());
    if (calm()) return this.slow();
    this.say((this.at + 1) % RISE_APPS.length, !this.seen);
  }
  /** Whoever is here is doing something: nothing new begins. What is on its way arrives. */
  stop(): void {
    if (!this.on) return;
    this.on = false;
    this.clear();
    this.e.ask.classList.remove('ri-live', 'ri-press');
    this.e.type.textContent = '';
  }
  gone(): void {
    this.on = false;
    this.want = -1; // what is still being fetched has nowhere to come to
    this.clear();
    window.clearTimeout(this.last);
    this.runs.forEach((a) => a.cancel());
    this.runs.clear();
    this.e.things.textContent = '';
    this.e.screen.textContent = '';
    this.e.page.textContent = '';
    this.e.scr.querySelectorAll('.ri-dot').forEach((d) => d.remove());
  }
  /** With less motion, one gives way to the next by a plain dissolve. */
  private slow(): void {
    this.after(5000, () => {
      const i = (this.at + 1) % RISE_APPS.length;
      void warm(i).then(
        () => this.on && (this.fade(i), this.slow()),
        () => this.on && this.slow(),
      );
    });
  }
  private fade(i: number): void {
    const l = this.make(i);
    this.put(l);
    this.e.screen.insertBefore(l.el, this.hands);
    this.e.things.append(l.box);
    const tint = this.spread(i, false);
    [l.el, l.box, tint].forEach((x) => this.go(x, [{ opacity: 0 }, { opacity: 1 }], 400, 0, 'ease'));
    this.go(this.now.box, [{ opacity: 1 }, { opacity: 0 }], 400, 0, 'ease');
    this.at = i;
    this.told(i);
    this.settle(l, 420);
  }

  /** The wish types itself. The very first is already half way through its words. */
  private say(i: number, half = false): void {
    const { ask, type } = this.e;
    const words = RISE_APPS[i].words;
    this.saying = i;
    let n = half ? Math.ceil(words.length * 0.4) : 0;
    let there = false;
    let typed = false;
    const go = () => there && typed && this.on && this.after(170, () => this.send(i));
    warm(i).then(
      () => {
        if (!this.on) return;
        this.next = this.make(i);
        there = true;
        go();
      },
      () => this.on && this.after(4000, () => this.say((i + 1) % RISE_APPS.length)), // no signal: the next one, in a while
    );
    ask.classList.add('ri-live');
    const letter = () => {
      n++;
      type.textContent = words.slice(0, n);
      if (n < words.length) this.after(words[n - 1] === ' ' ? 66 : 38 + ((n * 37) % 23), letter); // not like a machine: a little longer between words
      else {
        typed = true;
        go();
      }
    };
    letter();
  }
  private send(i: number): void {
    const { ask } = this.e;
    ask.classList.add('ri-press');
    this.after(120, () => {
      ask.classList.remove('ri-press');
      this.play(i);
    });
  }

  /** Where a thing is when it is behind the phone. */
  private hid(l: Layer, k: number): string {
    const [, x, y] = RISE_APPS[l.i].things[k];
    return T((PHONE.w / 2 - x) * 0.86, (PHONE.h / 2 - y) * 0.16, 0.5);
  }
  /** A thing comes out from behind the phone, and goes back in. */
  private out(l: Layer, t: HTMLElement, k: number, wait: number): void {
    const [, x, y] = RISE_APPS[l.i].things[k];
    const [dx, dy] = [PHONE.w / 2 - x, (PHONE.h / 2 - y) * 0.16];
    this.spring(t, (p) => T(dx * 0.86 * (1 - p), dy * (1 - p), 0.5 + 0.5 * p, ` rotate(${(-28 * (1 - p) * Math.sign(dx || 1)).toFixed(2)}deg)`), 0.5, 0.28, wait + k * 80);
  }
  private back(l: Layer, t: HTMLElement, k: number, wait: number): void {
    const [, x, y] = RISE_APPS[l.i].things[k];
    const [dx, dy] = [PHONE.w / 2 - x, (PHONE.h / 2 - y) * 0.16];
    this.go(t, [{ transform: T(0, 0) + ' rotate(0deg)' }, { transform: T(dx * 0.86, dy, 0.5) + ` rotate(${-20 * Math.sign(dx || 1)}deg)` }], 260, wait + k * 40, 'cubic-bezier(.5, 0, .9, .4)', 'forwards');
  }
  /** The page takes the app's colour, from where it was pressed. */
  private spread(i: number, from: { x: number; y: number } | false): HTMLElement {
    const { page } = this.e;
    const d = document.createElement('div');
    const [w, h] = [page.offsetWidth, page.offsetHeight];
    d.className = from ? 'ri-spread' : 'ri-spread is-all';
    d.style.setProperty('--ri-c', this.tint(i));
    page.append(d);
    if (from) {
      const far = Math.max(...[0, w].flatMap((x) => [0, h].map((y) => Math.hypot(x - from.x, y - from.y))));
      const to = far / (260 * 0.6); // 520 across, soft from six tenths of the way
      const at = `translate(${(from.x - 260).toFixed(1)}px, ${(from.y - 260).toFixed(1)}px)`;
      this.go(d, [{ transform: `${at} scale(.04)` }, { transform: `${at} scale(${to.toFixed(3)})` }], 820, 0, 'cubic-bezier(.33, .05, .3, 1)');
    }
    return d;
  }

  /** The change itself. `quick`: they asked for this one, by typing or by a swipe, so nothing flies: it comes from where they were. */
  private play(i: number, quick = false, dir = 0): void {
    const { scr, phone, screen, ask } = this.e;
    // Swiped on before the last one had come: the next slides in whole. Filled and dealt out as below, a quick thumb saw empty colours and circles, and never an app (1 January 2027).
    const whole = quick && !!dir && this.moving;
    if (!this.next || this.next.i !== i) this.next = this.make(i);
    this.end();
    this.clear();
    const [was, l] = [this.now, this.next];
    this.next = null;
    // The one that had only begun to fill stands whole as it slides away, and not half empty.
    if (whole) this.runs.forEach((a) => was.el.contains((a.effect as KeyframeEffect).target) && a.finish());
    const before = new Set(this.runs);
    const o = scr.getBoundingClientRect();
    const btn = ask.querySelector<HTMLElement>('.h-send');
    const b = btn!.getBoundingClientRect();
    const s = screen.getBoundingClientRect();
    const k = s.width / SCR.w;
    const from = { x: b.left + b.width / 2 - o.left, y: b.top + b.height / 2 - o.top };
    const to = { x: s.left - o.left + HIT.x * k, y: s.top - o.top + HIT.y * k };
    this.aim = to;
    const D = 40;
    const small = 0.62;
    const fly = quick ? 0 : 470;

    const tint = this.spread(i, from);

    // 1. Our full stop leaves the button and is thrown to the phone: up first, then across.
    if (!quick && btn) {
      const dot = document.createElement('i');
      dot.className = 'ri-dot';
      scr.append(dot);
      const n = Math.round((fly * 60) / 1000);
      const frames = Array.from({ length: n + 1 }, (_, j) => {
        const t = j / n;
        const [up, over] = [1 - (1 - t) ** 1.9, t ** 1.25 * (2 - t ** 1.25)];
        return { transform: T(from.x + (to.x - from.x) * over - D / 2, from.y + (to.y - from.y) * up - D / 2, 1 - (1 - small * k) * Math.min(1, t * 1.6)) };
      });
      this.go(dot, frames, fly);
      const a = this.go(dot, [{ opacity: 1 }, { opacity: 0 }], 40, fly + 30, 'linear', 'forwards');
      void a.finished.then(() => dot.remove(), () => dot.remove());
      this.air = { until: performance.now() + fly, back: () => {
        this.clear();
        window.clearTimeout(this.last);
        this.finish = null;
        this.runs.forEach((a) => before.has(a) || (this.runs.delete(a), a.cancel()));
        [dot, l.el, l.box, tint].forEach((e) => e.remove());
        this.now = was;
        this.at = was.i;
        this.busy = 0;
        this.told(was.i);
      } };
      // One move that waits, not two after each other: a busy phone could show the whole button for a picture between them (31 December 2026).
      this.spring(btn, (p) => `scale(${p.toFixed(4)})`, 0.4, 0.25, fly + 120, 'backwards');
    }
    this.hands.getAnimations().forEach((a) => a.cancel()); // whatever it was doing in the last one
    was.things.forEach((t, j) => this.back(was, t, j, Math.max(0, fly - 300)));

    // 2. It lands, and becomes the screen: a ring of orange with the app's own colour close behind it. The phone gives a little.
    screen.insertBefore(l.el, this.hands);
    this.e.things.append(l.box);
    if (whole) {
      this.put(l);
      this.spring(l.el, (p) => `translateX(${(dir * 100 * (1 - p)).toFixed(3)}%)`, 0.36, 0);
      this.spring(was.el, (p) => `translateX(${(-dir * 30 * p).toFixed(3)}%)`, 0.36, 0);
      l.things.forEach((t, j) => this.out(l, t, j, 40));
      this.at = i;
      this.seen++;
      this.told(i);
      return this.settle(l, 620);
    }
    const s0 = (D * small) / FLOOD;
    this.go(l.flood[0], [{ transform: `scale(${s0})`, opacity: 0 }, { transform: `scale(${s0})`, opacity: 1 }], 1, fly, 'linear');
    this.go(l.flood[0], [{ transform: `scale(${s0})` }, { transform: 'scale(1)' }], 460, fly + 1, 'cubic-bezier(.3, 0, .2, 1)', 'forwards');
    this.go(l.flood[1], [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 480, fly + 64, 'cubic-bezier(.3, 0, .2, 1)');
    this.go(l.bare, [{ opacity: 0 }, { opacity: 1 }], 180, fly + 330, 'ease-out');
    const g = spring(0.55, 0.45);
    // Pressed in within a tenth of a second, and back on a spring.
    const push = [0, 0.35, 0.7, 0.92, 1, 1];
    const lean = (p: number) => `perspective(900px) rotateX(${(5 * p).toFixed(3)}deg) scale(${(1 - 0.028 * p).toFixed(4)})`;
    this.go(phone, [...push, ...g.map((p) => 1 - p)].map((p) => ({ transform: lean(p) })), ((push.length + g.length - 1) * 1000) / 60, fly - 10, 'linear', 'none');

    // 3. Its cards come up, the top ones first, and its things look out.
    const n = RISE_APPS[i].n;
    let last = 0;
    l.bits.slice(0, n).forEach((bit, j) => {
      const [x, y] = l_(i, j);
      const wait = fly + 210 + (y / 773) * 330 + (x / 360) * 40;
      last = Math.max(last, wait);
      this.spring(bit, (p) => T(0, 54 * (1 - p), 0.94 + 0.06 * p), 0.5, 0.16, wait);
      this.go(bit, [{ opacity: 0 }, { opacity: 1 }], 160, wait, 'ease-out');
    });
    l.things.forEach((t, j) => {
      this.out(l, t, j, fly + 200);
      this.go(t, [{ opacity: 0 }, { opacity: 1 }], 60, fly + 200 + j * 80);
    });
    this.at = i;
    this.seen++;
    this.told(i);
    this.settle(l, last + 760);
    // How it is used is worked out a moment later: with the change itself it was one long stop, just as our full stop leaves the button (30 December 2026).
    const soon = 180;
    this.after(soon, () => {
      const used = this.use(l, last + 420 - soon);
      if (!this.on) return;
      // 4. Then the words are wiped, and the next wish begins. After two rounds it rests: nobody is looking, and a phone has better things to do.
      if (this.seen >= RISE_APPS.length * 2) return this.after(used, () => this.stop());
      this.after(used, () => this.wipe(() => this.say((i + 1) % RISE_APPS.length)));
    });
  }
  /** While our full stop is still in the air the next app has not come: a finger that swipes then means the one they see. Our full stop is called back. Until
   *  2 January 2027 the screen went black behind it, and a swipe back brought the app that was there already (the film of a walk). */
  recall(): void {
    if (performance.now() < this.air.until) this.air.back();
    this.air.until = 0;
  }
  private air = { until: 0, back: () => {} };
  // Where our full stop is on its way to.
  private aim = { x: 0, y: 0 };
  /** The phone goes to another place, `x` and `y` its middle there, while our full stop is in the air: it goes along, or it would land where the phone was. */
  follow(x: number, y: number, k: number, how: KeyframeAnimationOptions): void {
    const to = { x, y: y + (PHONE.edge + HIT.y - PHONE.h / 2) * k };
    this.e.scr.querySelectorAll<HTMLElement>('.ri-dot').forEach((d) => {
      d.animate([{ translate: getComputedStyle(d).translate }, { translate: `${(to.x - this.aim.x).toFixed(1)}px ${(to.y - this.aim.y).toFixed(1)}px` }], { ...how, fill: 'forwards' });
    });
  }
  private wipe(then: () => void): void {
    const { type } = this.e;
    const cut = () => {
      const t = type.textContent || '';
      if (!t) return this.after(120, then);
      type.textContent = t.slice(0, -2);
      this.after(16, cut);
    };
    cut();
  }
  /** What was there goes once it is covered, and everything stands for good, with nothing left on the graphics chip that need not be. */
  private settle(l: Layer, ms: number): void {
    const was = this.now;
    this.now = l;
    this.busy = performance.now() + ms;
    const page = this.e.page.lastElementChild;
    const done = () => {
      was.el.remove();
      was.box.remove();
      this.paint(l.i);
      page?.remove();
      this.put(l);
    };
    this.finish = done;
    this.last = window.setTimeout(() => this.end(), ms); // whatever else is stopped meanwhile, this comes
  }
  private last = 0;
  private finish: (() => void) | null = null;
  /** Whatever is on its way is there now. */
  private end(): void {
    window.clearTimeout(this.last);
    this.finish?.();
    this.finish = null;
  }

  /** A finger uses the app, `wait` from now. How long it all takes. */
  private use(l: Layer, wait: number): number {
    const a = RISE_APPS[l.i];
    const dy = a.bits.map(() => 0);
    let t = wait;
    a.steps.forEach((s) => (t = this.step(l, a, s, t, dy)));
    return t + 200;
  }
  private step(l: Layer, a: RiseApp, s: Step, t: number, dy: number[]): number {
    const [first, ...rest] = s.swap;
    const show = (n: number, at: number, ms = 140) => this.go(l.bits[n], [{ opacity: 0 }, { opacity: 1 }], ms, at, 'ease-out', 'forwards');
    if (!s.at) {
      s.swap.forEach((n) => show(n, t, 90)); // a clock goes on by itself
      return t + 500;
    }
    this.hand(s.at[0] * F, s.at[1] * F, s.at[0] * F, s.at[1] * F, t, 0);
    const hit = t + 200;
    if (s.press !== undefined) {
      const y = dy[s.press] * F;
      const sp = spring(0.35, 0.3);
      this.go(l.bits[s.press], [0, 0.4, 0.8, 1, 1, ...sp.map((p) => 1 - p)].map((p) => ({ transform: T(0, y, 1 - 0.045 * p) })), ((sp.length + 4) * 1000) / 60, hit - 50, 'linear', 'forwards');
    }
    if (s.gone) {
      s.gone.forEach((n) => {
        const y = dy[n] * F;
        this.go(l.bits[n], [{ transform: T(0, y), opacity: 1 }, { transform: T(-54, y), opacity: 0 }], 220, hit + 110, 'cubic-bezier(.4, 0, 1, .6)', 'forwards');
      });
      s.up!.forEach((n, j) => {
        const [was, now] = [dy[n] * F, (dy[n] - s.dy!) * F];
        dy[n] -= s.dy!;
        this.spring(l.bits[n], (p) => T(0, was + (now - was) * p), 0.42, 0.12, hit + 230 + j * 14, 'forwards');
      });
      s.swap.forEach((n) => show(n, hit + 200));
      return t + 980;
    }
    if (s.how === 'flip') {
      // The card turns over: the old one to its edge, the new one from its edge.
      const [, y, w, h] = a.bits[first];
      const old = l.bits.slice(0, a.n).filter((_, n) => a.bits[n][2] > w * 0.7 && Math.abs(a.bits[n][1] - y) < h * 0.2 && a.bits[n][3] > h * 0.6);
      const turn = (d: number) => `perspective(700px) rotateY(${d}deg)`;
      old.forEach((o) => this.go(o, [{ transform: turn(0) }, { transform: turn(-90) }], 170, hit + 60, 'cubic-bezier(.5, 0, 1, .6)', 'forwards'));
      show(first, hit + 230, 1);
      this.spring(l.bits[first], (p) => turn(90 * (1 - p)), 0.4, 0.2, hit + 230, 'forwards');
      old.forEach((o) => this.go(o, [{ opacity: 1 }, { opacity: 0 }], 1, hit + 232, 'linear', 'forwards'));
      rest.forEach((n) => show(n, hit + 60));
      return t + 1500;
    }
    if (s.how === 'roll') {
      this.roll(l.bits[first], hit + 60);
      rest.forEach((n) => show(n, hit + 80));
      return t + 760;
    }
    if (s.how === 'page') {
      show(first, hit + 40, 180);
      this.spring(l.bits[first], (p) => T(0, 16 * (1 - p)), 0.4, 0, hit + 40, 'forwards');
      rest.forEach((n) => show(n, hit + 40, 90));
      return t + 1500;
    }
    s.swap.forEach((n) => show(n, hit + 40));
    return t + 780;
  }
  private roll(e: HTMLElement, t: number): void {
    this.go(e, [{ opacity: 0 }, { opacity: 1 }], 120, t, 'ease-out', 'forwards');
    this.spring(e, (p) => T(0, 12 * (1 - p)), 0.4, 0.3, t, 'forwards');
  }
  /** The finger: it comes down, presses, and is gone; or it carries something to another place first. */
  private hand(x: number, y: number, x2: number, y2: number, t: number, ms: number): void {
    const h = this.hands;
    const at = (s: number, a = 0) => T(x + (x2 - x) * a, y + (y2 - y) * a, s);
    this.go(h, [{ transform: at(1.5) }, { transform: at(0.84) }], 200, t, 'cubic-bezier(.3, 0, .2, 1)', 'forwards');
    this.go(h, [{ opacity: 0 }, { opacity: 1 }], 130, t, 'ease-out', 'forwards');
    if (ms) this.go(h, Array.from({ length: 34 }, (_, j) => ({ transform: at(0.84, (j / 33) ** 2 * (3 - (2 * j) / 33)) })), ms, t + 170, 'linear', 'forwards');
    this.go(h, [{ transform: at(0.84, 1) }, { transform: at(1.25, 1) }], 220, t + ms + 240, 'ease-out', 'forwards');
    this.go(h, [{ opacity: 1 }, { opacity: 0 }], 200, t + ms + 250, 'ease-out', 'forwards');
  }

  // ---------- by hand ----------
  /** The one they asked for, by what they type or by a swipe. */
  show(i: number, dir = 0): void {
    if (i === this.want) return; // on its way already
    if (i === this.at) return void (this.want = -1);
    this.want = i;
    void warm(i).then(
      () => {
        if (this.want !== i || i === this.at) return;
        this.want = -1;
        this.clear();
        this.e.type.textContent = '';
        if (!moves() || calm()) {
          this.end();
          return this.fade(i);
        }
        this.play(i, true, dir);
      },
      () => undefined,
    );
  }
  /** The one that is on its way, or there. */
  get going(): number {
    return this.want >= 0 ? this.want : this.at;
  }
  /** Whether a change is going. */
  get moving(): boolean {
    return performance.now() < this.busy;
  }
}
const l_ = (i: number, j: number): [number, number] => [RISE_APPS[i].bits[j][0], Math.max(0, RISE_APPS[i].bits[j][1])];
