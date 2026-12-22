// Three first screens on trial (orders F, 22 December 2026). lib/first.ts has the links that show them; the words they say
// and suggest are in lib/first-words.ts, the films at the top in public/loops (made by tools/loops/record.py).
//
// All three have the same bones: a real app being made and used at the top, one headline, one box to type or talk into.
//   a   asks one open question. The answer becomes three apps fitted to it, each moving; a tap makes one.
//   b   starts a sentence. A tapped ending fills the box and leaves the cursor at its end, for something about them.
//   c   the control: the promise, the box, four starts.
// Whatever they say travels to the build as one piece (wishOf), so nothing has to be asked again.
import '../first.css';
import { use, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { feels } from '../lib/feel';
import { wishOf, type Version } from '../lib/first';
import { useDictate } from '../lib/dictate';
import { askForThree, carried, endsFor, FILMS, filmsFor, FROM_VIDEO, namesCompany, SAID_MAX, sentTo, underAge, type Film, type Idea, type Three } from '../lib/first-words';
import { holdWish, takeWish } from '../lib/make';
import { useMaking } from '../lib/making';
import { PROMISE, STEPS } from '../lib/promise';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useTools } from '../lib/tools';
import { getSettings, patchSettings, track } from '../lib/track';
import { cx, uid } from '../lib/util';
import { EMark } from '../ui/mark';
import type { Say } from '../pieces/Back';
import { MakingLine } from '../pieces/Making';
import { launch, useBeam } from './Home';
import { useCalmFrame } from './Journey';

const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A finger, not a mouse: tapping a text box brings a keyboard up over the bottom of the screen. */
const touch = (): boolean => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const vars = (o: Record<string, string>): CSSProperties => o as CSSProperties;
const film = (kind: string): string => `loops/${kind}.mp4`;
const still = (kind: string): string => `loops/${kind}.webp`;

// The same three with a feel of their own (?feel=first, order H, 22 December 2026): the app fills the top of the phone, the words are
// said in the box, and the way out. All of it is in pieces/Back.tsx, its look in feelb.css, and both are only fetched then: First
// waits for them before it draws. Never with an await out here: one anywhere in the app makes the bundler cut everybody's main file
// into three (its chunkOptimization goes off).
const FEEL = feels('first');
const MORE = FEEL ? import('../pieces/Back') : null;
let F: typeof import('../pieces/Back') | null = null; // it, once it is here
const FITS = { rows: 9, corner: false, pairs: false }; // without it, everything under the box fits (first.css sees to that)

// The three beats of every film, in seconds (the same numbers as T in tools/loops/stage.html): it is said, it is made, it
// is used. The film has no phone, clock or island in it: the page draws those, so the same film can fill a screen too.
const SAID = 2.06;
const MADE = 3.65;

// ---------- The film at the top ----------

/**
 * A drawn iPhone with the films playing in it one after another. Each starts and ends on the same white page, so going from
 * one to the next never shows a join. Where a film will not play (Low Power Mode, less motion asked for, no signal) its
 * still is shown, the app in use, and the next one fades in every few seconds. A tap pauses it and starts it again. Given
 * only one film, it plays that one again and again.
 */
function Films({ films, hold, onSay }: { films: readonly Film[]; hold: boolean; onSay: (f: Film, words: number) => void }) {
  const one = useRef<HTMLVideoElement>(null);
  const two = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const [n, setN] = useState(0); // which film is on; the other player has the next one ready
  const [flat, setFlat] = useState<'' | 'calm' | 'refused' | 'broken'>(calm() ? 'calm' : '');
  const [paused, setPaused] = useState(false);
  const [beat, setBeat] = useState(2);
  const on = films[n % films.length];
  const player = (k: number) => (k % 2 ? two : one).current;
  const say = useRef(onSay);
  say.current = onSay;

  useEffect(() => {
    const v = player(n);
    if (flat || !v) {
      say.current(on, 99);
      return;
    }
    if (hold || paused) {
      v.pause();
      say.current(on, 99);
      return;
    }
    let gone = false;
    v.play().catch((e: { name?: string }) => {
      if (gone) return;
      // "Not allowed" is a phone saving its battery, or a browser that never plays by itself. "Not supported" is a film that could
      // not be fetched: with no signal that comes before this page is up, when onError below has nobody to tell, and the phone
      // stayed empty (22 December 2026). Anything else is just us pausing it while it was starting.
      if (e?.name === 'NotAllowedError') setFlat('refused');
      if (e?.name === 'NotSupportedError') setFlat('broken');
    });
    // The bars under the phone and the words in the box keep time with the film.
    const count = on.says.split(' ').length;
    const each = Math.min(190, 1480 / count) / 1000;
    let raf = 0;
    let was = -1;
    const tick = () => {
      const t = v.currentTime;
      if (t > 0 || !v.paused) {
        const end = v.duration || 7.85;
        const part = [t / SAID, (t - SAID) / (MADE - SAID), (t - MADE) / (end - MADE)];
        bars.current.forEach((b, i) => b && (b.style.transform = `scaleX(${Math.min(1, Math.max(0, part[i]))})`));
        setBeat(t < SAID ? 0 : t < MADE ? 1 : 2);
        const heard = Math.max(0, Math.min(count, Math.floor((t - 0.19) / each) + 1));
        if (heard !== was) {
          was = heard;
          say.current(on, heard);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
    };
  }, [n, on.kind, hold, paused, flat]); // eslint-disable-line react-hooks/exhaustive-deps

  // Stills, one after another, when films will not play. The first touch of the screen is allowed to start them.
  useEffect(() => {
    if (!flat) return;
    setBeat(2);
    bars.current.forEach((b) => b && (b.style.transform = 'scaleX(1)'));
    const id = hold ? 0 : window.setInterval(() => setN((k) => k + 1), 5000);
    const wake = () => flat === 'refused' && setFlat('');
    window.addEventListener('pointerup', wake, { once: true });
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pointerup', wake);
    };
  }, [flat, hold]);

  return (
    <div className="fi-top">
      <div className="fi-glow" aria-hidden="true" style={vars({ '--g': on.glow })} />
      <div className="fi-stage">
        {/* The window onto the phone is what can be tapped: the phone itself may run on, unseen, behind the words. */}
        <button
          type="button"
          className="fi-reel"
          data-film={on.kind}
          aria-label={flat === 'calm' ? 'Play the film' : paused ? 'Carry on with the film' : 'Pause the film'}
          onClick={() => (flat ? setFlat('') : setPaused((p) => !p))}
        >
          <span className="fi-phone" data-phone>
            <span className="fi-screen">
              {flat ? (
                <img key={on.kind} src={still(on.kind)} alt="" />
              ) : (
                [0, 1].map((side) => {
                  const k = n % 2 === side ? n : n + 1;
                  const f = films[k % films.length];
                  return (
                    <video
                      key={side}
                      ref={side ? two : one}
                      className={cx(k === n && 'is-on')}
                      src={film(f.kind)}
                      poster={k === 0 ? still(f.kind) : undefined}
                      muted
                      playsInline
                      preload="auto"
                      disablePictureInPicture
                      onEnded={() => k === n && setN(n + 1)}
                      onError={() => k === n && setFlat('broken')}
                    />
                  );
                })
              )}
            </span>
            <i className="fi-island" aria-hidden="true" />
            {(paused || flat === 'calm') && (
              <i className="fi-play" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor">
                  <path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.4-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6Z" />
                </svg>
              </i>
            )}
          </span>
        </button>
      </div>
      <ol className="fi-beats" aria-label="How it works">
        {STEPS.map((s, i) => (
          <li key={s} className={cx(beat === i && 'is-on')}>
            <i aria-hidden="true">
              <b ref={(el) => void (bars.current[i] = el)} />
            </i>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A few seconds of an app in use, in a small drawn iPhone. One with no ready-made app is shown being put together. */
function Peek({ model, name, from }: { model: Idea['model']; name: string; from: number }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const m = v.current;
    if (!m || calm()) return; // its still stays when it will not play
    // Each of the three begins at a different part of its film. Three ways of one app would move as one otherwise, and three
    // different ones would all come to the bare page they start and end on at the same moment.
    const start = () => {
      if (from) m.currentTime = from * (m.duration || 0);
      m.play().catch(() => undefined);
    };
    if (m.readyState > 0) start();
    else m.addEventListener('loadedmetadata', start, { once: true });
    return () => m.removeEventListener('loadedmetadata', start);
  }, [model, from]);
  return (
    <span className="fi-phone fi-small" data-phone={!FEEL || undefined} aria-hidden="true">
      <span className="fi-screen">
        {model ? (
          <video ref={v} className="is-on" src={film('s-' + model)} poster={still('s-' + model)} muted loop playsInline preload="auto" disablePictureInPicture />
        ) : (
          <span className="fi-new">
            <b data-own>{name}</b>
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
      </span>
      <i className="fi-island" />
    </span>
  );
}

// ---------- The box ----------

const MicIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);
const arrow = (cls: string) => (
  <svg className={cls} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
  </svg>
);

type BoxProps = {
  text: string;
  setText: (t: string) => void;
  area: RefObject<HTMLTextAreaElement | null>;
  /** An example of an answer, in grey while the box is empty. */
  hint: string;
  /** Carries on in grey after what is in the box: "add anything about you". */
  after?: string;
  label: string;
  /** What the arrow does, for someone who cannot see it. */
  go: string;
  onGo: (spoken: boolean) => void;
  onTyping: (on: boolean) => void;
  onLive: (on: boolean) => void;
  /** With a feel of its own: where the letters of the example go, whether the box stands at its full height, that a finger is on it,
   *  that its words are on their way, and whether they leave this screen (the arrow then flies while the block is already rising). */
  feel?: { say: RefObject<Say>; tall: boolean; onTouch: () => void; onSend: () => void; leaves: boolean };
};
/**
 * One box, one coral button. Empty, the button is a microphone; with words in it, the button sends them. Where the phone
 * itself cannot listen to us (an iPhone, for now: see lib/dictate.ts) the microphone opens the keyboard and says where the
 * keyboard's own microphone is.
 */
function Box({ text, setText, area, hint, after, label, go: goLabel, onGo, onTyping, onLive, feel }: BoxProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const said = useRef(false);
  const d = useDictate(text, setText, SAID_MAX);
  const [tip, setTip] = useState(false);
  const full = text.trim().length > 0;
  useBeam(
    () => wrap.current,
    () => cv.current,
  );
  const before = useRef(''); // what was in the box when they started talking
  useEffect(() => {
    if (d.on) {
      said.current = true;
      before.current = text;
    }
    onLive(d.on);
  }, [d.on]); // eslint-disable-line react-hooks/exhaustive-deps
  const heard = d.on && text !== before.current;
  // They have stopped talking: it stops listening by itself, and the arrow is already there. One tap fewer.
  useEffect(() => {
    if (!heard) return;
    const id = window.setTimeout(d.toggle, 2200);
    return () => window.clearTimeout(id);
  }, [heard, text]); // eslint-disable-line react-hooks/exhaustive-deps
  // As tall as the words need, up to six lines: everything they said stays in sight.
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    if (feel) return F?.grow(el, feel.tall ? 104 : 56);
    el.style.height = '0px';
    el.style.height = Math.min(168, Math.max(96, el.scrollHeight)) + 'px';
  }, [text, hint, after, feel?.tall]); // eslint-disable-line react-hooks/exhaustive-deps

  const talk = () => {
    sfx('tap');
    if (d.ear !== 'keyboard') return d.toggle();
    said.current = true;
    flushSync(() => setTip(true));
    const el = area.current;
    el?.focus({ preventScroll: true }); // in the same tap, or an iPhone will not bring its keyboard up
    el?.setSelectionRange(el.value.length, el.value.length);
  };
  const left = useRef(0);
  const send = (btn: Element | null) => {
    if (!full) return;
    if (feel?.leaves && performance.now() - left.current < 900 && left.current) return; // two taps send it once
    left.current = performance.now();
    if (d.on) d.toggle();
    feel?.onSend();
    area.current?.blur();
    if (feel?.leaves) {
      launch(btn, () => undefined);
      window.setTimeout(() => onGo(said.current), 120);
      return;
    }
    launch(btn, () => onGo(said.current));
  };
  const stay = (e: React.SyntheticEvent) => e.preventDefault(); // a tap on a button never takes the keyboard away first
  const note = d.on
    ? d.quiet
      ? 'Nothing heard yet. Try again a bit closer, or type it.'
      : heard
        ? 'Listening. Carry on, or tap the arrow. ' + d.where
        : d.say
    : tip && !full
      ? 'Tap the microphone on your keyboard, then talk. Your words land here.'
      : d.note;
  return (
    <div className="fi-ask">
      <div className={cx('fi-box', full && 'is-full', d.on && 'is-live', feel?.tall && 'is-tall')} ref={wrap} onPointerDown={feel?.onTouch}>
        <textarea
          ref={area}
          className="fi-area"
          value={text}
          maxLength={SAID_MAX}
          placeholder={feel ? undefined : hint}
          aria-placeholder={feel ? hint : undefined}
          aria-label={label}
          enterKeyHint="send"
          autoComplete="off"
          rows={2}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => onTyping(true)}
          onBlur={() => onTyping(false)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send(wrap.current?.querySelector('.fi-go') || null);
          }}
        />
        {after && (
          <div className="fi-after" aria-hidden="true">
            <span data-own>{text}</span> <i>{after}</i>
          </div>
        )}
        {feel ? F && !text && <F.Said words={hint} say={feel.say} /> : <canvas className="fi-beam" ref={cv} aria-hidden="true" />}
        <div className="fi-btns">
          {full && !d.on && d.ear !== 'none' && (
            <button type="button" className="fi-mic" aria-label="Add more by talking" onMouseDown={stay} onClick={talk}>
              <MicIcon />
            </button>
          )}
          {d.on && !heard ? (
            <button type="button" className="fi-go is-hearing" aria-label="Stop listening" onMouseDown={stay} onClick={d.toggle}>
              <i />
            </button>
          ) : full || d.ear === 'none' ? (
            <button type="button" className={cx('fi-go h-send', d.on && 'is-hearing')} aria-label={goLabel} disabled={!full} onMouseDown={stay} onClick={(e) => send(e.currentTarget)}>
              <span className="h-arrows">
                {arrow('h-ar h-ar-t3')}
                {arrow('h-ar h-ar-t2')}
                {arrow('h-ar h-ar-t1')}
                {arrow('h-ar h-ar-go')}
                {arrow('h-ar h-ar-back')}
              </span>
            </button>
          ) : (
            <button type="button" className="fi-go is-mic" aria-label="Say it out loud" onMouseDown={stay} onClick={talk}>
              <MicIcon />
            </button>
          )}
        </div>
      </div>
      {note && (
        <p className={cx('fi-note', d.on && 'is-on')} role="status">
          {note}
        </p>
      )}
    </div>
  );
}

// ---------- What every one of the three has ----------

/** Where the apps made here live, said before anybody makes one (Apple's words for it, decided on 22 December 2026). */
const WALL = 'Mini apps open and run only inside Everything App.';

/** The way in to the ready-made apps (screens/Ready.tsx), which open in one tap with no AI and no signal. Each version has
 *  it in the place that suits it: a in the corner, b as one more end to the sentence, c beside its four starts. */
function ReadyNow({ v, words, typed, className }: { v: Version; words: string; typed: string; className?: string }) {
  return (
    <button
      type="button"
      className={cx('fi-ready', className)}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        sfx('tap');
        track('first_ready', { v });
        if (typed) holdWish(typed); // what they had said goes with them, and starts the search there
        go('ready');
      }}
    >
      <span>
        {words}
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </span>
    </button>
  );
}

// ---------- The screen ----------

type Step = 'ask' | 'look' | 'pick' | 'more' | 'care' | 'no';
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export default function First({ v, from }: { v: Version; from: string }) {
  if (MORE) F = use(MORE);
  useCalmFrame();
  const tools = useTools();
  const [teen] = useState(underAge); // under 18: nothing here about calories, weight or fasting (lib/first-words.ts)
  // Someone sent by a video sees its app first, and its words as the headline.
  const first = sentTo(from, teen);
  const lead = first && FROM_VIDEO[first];
  const [films, ends] = useMemo(() => {
    const up = <T extends { kind: string }>(all: readonly T[]): T[] => [...all].sort((x, y) => Number(y.kind === first) - Number(x.kind === first));
    // Five endings under a video's headline, which takes two lines more: the phone at the top keeps a size that can be read.
    return [up(filmsFor(teen)), up(endsFor(teen)).slice(0, first ? 5 : 6)];
  }, [first, teen]);

  // What they had typed comes back with them from the ready-made apps (in b, only the end of the sentence is theirs).
  const [text, setText] = useState(() => takeWish().replace(v === 'b' ? /^An app that / : /^$/, ''));
  const making = useMaking();
  const latest = useRef(text);
  latest.current = text;
  const [step, setStep] = useState<Step>('ask');
  const [day, setDay] = useState(false);
  const [three, setThree] = useState<Three | null>(null);
  const [said, setSaid] = useState('');
  const [typing, setTyping] = useState(false);
  const [live, setLive] = useState(false);
  const [shown, setShown] = useState<{ f: Film; words: number }>({ f: films[0], words: 99 });
  const turned = useRef<string[]>([]); // the names they said no to
  const area = useRef<HTMLTextAreaElement>(null);
  const asked = useRef<AbortController | null>(null);
  const t0 = useRef(Date.now());
  const taps = useRef(0);
  // Only with a feel of its own: the page, the letters in the empty box, a finger that has just touched it.
  const scr = useRef<HTMLDivElement>(null);
  const letters = useRef<Say>({ n: lead || calm() ? 999 : 0, hear: null });
  const [touched, setTouched] = useState(0);
  const sent = useRef(false); // their words are on their way: the window stays as it is until the answer is here, and moves once
  const arrived = () => {
    if (!FEEL) return;
    sent.current = false;
    setTyping(false);
  };
  useEffect(() => {
    if (!touched) return;
    const id = window.setTimeout(() => setTouched(0), 700); // it was only a touch: the rounds go on
    return () => window.clearTimeout(id);
  }, [touched]);

  useEffect(() => {
    track('first_look', { v, from: first || '' });
    return () => asked.current?.abort();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Off to the build, with everything they said. Only counts are kept: never a word of it, nor what it was about. */
  const begin = (wish: string, by: string, more: Record<string, string | number | boolean> = {}) => {
    if (!getSettings().seen) patchSettings({ seen: true });
    track('first_sent', { v, by, from: first || '', secs: Math.round((Date.now() - t0.current) / 1000), taps: taps.current, size: Math.min(9, Math.ceil(wish.length / 60)), ...more });
    holdWish(wish.trim().slice(0, 1200));
    if (F) return F.lift(scr.current, () => go('make', { k: uid() }));
    go('make', { k: uid() });
  };

  /** Puts words in the box with the cursor after them. On a phone the keyboard comes up with it, in the same tap. */
  const fillBox = (words: string, focus: boolean) => {
    flushSync(() => {
      setText(words);
      if (focus && (FEEL || touch())) setTyping(true);
    });
    const el = area.current;
    if (!focus || !el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  };

  // Version a: the answer becomes three apps.
  const ask = async (words: string, spoken: boolean) => {
    asked.current?.abort();
    const ctl = new AbortController();
    asked.current = ctl;
    setSaid(words);
    setStep('look');
    const got = await askForThree(words, { day, not: turned.current, first, signal: ctl.signal });
    if (ctl.signal.aborted) return;
    arrived();
    if (got.ok) {
      setThree(got.three);
      setStep('pick');
      track('first_three', { by: got.by, mode: got.three.mode, day, spoken, again: turned.current.length > 0 });
      return;
    }
    if (got.why === 'none') return begin(words, 'own', { spoken }); // nothing here fits better than their own words
    track('first_three', { by: got.why === 'care' ? 'no' : got.why }); // never that their words worried us
    setStep(got.why === 'care' ? 'care' : got.why === 'no' ? 'no' : turned.current.length ? 'more' : 'ask');
  };

  /** What is in the box, as somebody would ask for it: b's box holds only the end of the sentence. */
  const plainly = (t: string): string => (v === 'b' && t && !/^(?:an?|i|i[’']m|my|we|the|make|something|like)\b/i.test(t) ? `An app that ${t}` : t);
  const send = (spoken: boolean) => {
    const t = text.trim();
    if (!t) return;
    // Not possible just now: asked once more, and if it still is not, the words stay and the line by the box says why.
    if (!making.can) return void making.again().then((ok) => (ok ? sendNow(latest.current.trim() || t, spoken) : arrived()));
    sendNow(t, spoken);
  };
  const sendNow = (t: string, spoken: boolean) => {
    if (v === 'a') return void ask(t, spoken);
    // Words that start with what a tap put there: that is the app, and the rest is about them.
    const starts = v === 'b' ? ends.map((f) => ({ put: f.ending, app: `An app that ${f.ending}.` })) : films.filter((f) => f.start).map((f) => ({ put: f.start as string, app: f.start + '.' }));
    const hit = starts.find((s) => t.toLowerCase().startsWith(s.put.toLowerCase()));
    const rest = hit ? t.slice(hit.put.length).replace(/^[\s,.;:]+/, '').replace(/^(?:and|but|because|so)\s+(?=i\b|i[’']m\b|my\b)/i, '') : '';
    if (hit) return begin(wishOf(hit.app, rest ? capital(rest) : ''), 'tapped', { spoken, added: rest.length > 0 });
    begin(plainly(t), 'own', { spoken });
  };

  const back = () => {
    asked.current?.abort();
    arrived();
    setText(said || text);
    setStep(turned.current.length ? 'more' : 'ask');
  };

  // Which words are the headline: the video's own, for someone it sent; then the version's.
  const heads: Record<Version, string> = { a: 'What do you want help with?', b: 'I want an app that…', c: PROMISE };
  let head = lead || heads[v];
  let under = lead ? heads[v] : '';
  if (v === 'a' && step === 'more') [head, under] = ['Tell us a bit more', 'Who it’s for, or what goes wrong.'];
  else if (v === 'a' && day) [head, under] = ['Tell us about your day', 'Two sentences are plenty.'];

  // The example in the empty box is what the film is saying, word by word as it says it.
  const f = shown.f;
  const example = (x: Film): string => (v === 'a' ? x.says : v === 'b' ? x.ending : `${x.start || capital(x.ending)}`);
  const saying = example(f);
  const parts = saying.split(' ');
  const hint = day ? 'I’m up at six, get the kids to school, work till four and never know what’s for tea' : v === 'a' ? parts.slice(0, shown.words).join(' ') || ' ' : saying;
  const picked = v === 'b' && ends.some((x) => x.ending === text);
  // c: the start they picked is the app the phone above goes on showing, for as long as it is in the box.
  const start = v === 'c' ? films.find((x) => x.start && text.startsWith(x.start)) : undefined;
  const reel = useMemo(() => (start ? [start] : films), [start, films]);
  // With a feel of its own the window turns to the apps suggested to them too, where one of the six films is of that app.
  const stage = useMemo(() => {
    const theirs = FEEL && step === 'pick' && three ? films.filter((x) => three.ideas.some((i) => i.model === x.kind)) : [];
    return theirs.length ? theirs : reel;
  }, [step, three, reel, films]);
  const fit = F ? F.useRows(scr, step === 'ask' && v !== 'a', v === 'b' ? ends.length : 4, v === 'c' ? 40 : 0) : FITS;

  const echo = carried(said, teen); // said back to them above the three, and sent on with the one they tap
  const answering = step === 'ask' || step === 'more';
  const typed = plainly(answering ? text.trim() : said).slice(0, 1200);
  const top = (
    <div className="h-top">
      <span className="h-brand">
        Everything<i aria-hidden="true" />
      </span>
      {(FEEL ? v === 'a' || (answering && fit.corner) : v === 'a' || v === 'b') && step !== 'care' && <ReadyNow v={v} words="Ready now" typed={typed} className="is-corner" />}
      {tools.length > 0 && (
        <button type="button" className="h-lib" aria-label="Your apps" title="Your apps" onClick={() => go('', undefined, true)}>
          <span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" />
              <rect x="13.5" y="3.5" width="7" height="7" rx="2.2" />
              <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" />
              <rect x="13.5" y="13.5" width="7" height="7" rx="2.2" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );

  const page = (
    <>
      {answering ? (
        <div className="scr-body" key="ask">
          {top}
          {!FEEL && <Films films={reel} hold={typing || live} onSay={(film_, words) => setShown({ f: film_, words })} />}
          <div className="fi-say">
            <h1 className="fi-head">{head}</h1>
            {under && <p className="fi-under">{under}</p>}
            {step === 'ask' && !day && <p className="fi-wall">{WALL}</p>}
          </div>
          <Box
            text={text}
            setText={setText}
            area={area}
            hint={hint}
            after={picked ? 'add anything about you' : undefined}
            label={under ? `${head}. ${under}` : head}
            go={v === 'a' ? 'Show me three apps' : 'Make it'}
            onGo={send}
            onTyping={(on) => {
              // On a phone the box moves to the top while the keyboard is up. Leaving waits a moment, so a tap on a button
              // that takes the keyboard away still lands on that button.
              if (!FEEL && !touch()) return;
              if (on) setTyping(true);
              else window.setTimeout(() => document.activeElement !== area.current && !sent.current && setTyping(false), 220);
            }}
            onLive={setLive}
            feel={FEEL ? { say: letters, tall: typing || day || step === 'more', onTouch: () => setTouched((n) => n + 1), onSend: () => (sent.current = true), leaves: v !== 'a' } : undefined}
          />
          <MakingLine making={making} />
          {v === 'a' && (
            <div className="fi-quiet">
              {step === 'more' ? (
                <button type="button" disabled={!text.trim()} onClick={() => begin(text, 'own', { after: 'none' })}>
                  Just make what I said
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sfx('tap');
                    flushSync(() => setDay(!day));
                    if (!day) fillBox(text, true);
                  }}
                >
                  {day ? 'I know what I want' : 'Not sure? Tell us about your day'}
                </button>
              )}
            </div>
          )}
          {v === 'b' && (
            <div className="fi-ends" role="group" aria-label="Ways to finish the sentence">
              {ends.map((x, i) => (
                <button
                  key={x.kind}
                  type="button"
                  hidden={FEEL && i >= fit.rows}
                  className={cx(text.startsWith(x.ending) && 'is-on')}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    sfx('pick');
                    track('first_tap', { v, place: ends.indexOf(x) + 1 });
                    fillBox(x.ending, true);
                  }}
                >
                  <span>{x.ending}</span>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M18 18 7 7M7 15.5V7h8.5" />
                  </svg>
                </button>
              ))}
              {!(FEEL && fit.corner) && <ReadyNow v={v} words="is ready now" typed={typed} />}
            </div>
          )}
          {v === 'c' && !(FEEL && fit.corner) && (
            <div className="fi-or">
              <span>Or start with one of these</span>
              <ReadyNow v={v} words="Ready now" typed={typed} />
            </div>
          )}
          {v === 'c' && (
            <div className={cx('fi-starts', FEEL && fit.pairs && 'is-pairs')} role="group" aria-label="Start with one of these">
              {films
                .filter((x) => x.start)
                .map((x, i) => (
                  <button
                    key={x.kind}
                    type="button"
                    hidden={FEEL && i >= fit.rows}
                    className={cx(x === start && 'is-on')}
                    aria-label={x.start}
                    onClick={() => {
                      sfx('pick');
                      track('first_tap', { v, place: i + 1 });
                      fillBox(x.start as string, false);
                    }}
                  >
                    <span className="fi-pic" style={vars({ '--g': x.glow, ...F?.spot(x.kind) })}>
                      <span className="fi-phone fi-mini" data-phone={!FEEL || undefined} aria-hidden="true">
                        <span className="fi-screen">
                          <img src={still(x.kind)} alt="" />
                        </span>
                        <i className="fi-island" />
                      </span>
                    </span>
                    <span>{x.label}</span>
                  </button>
                ))}
            </div>
          )}
        </div>
      ) : (
        <div className="scr-body" key="pick">
          {top}
          <div className="fi-told">
            <button type="button" className="fi-back" aria-label="Change what I said" onClick={back}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            {step !== 'care' && <p data-own>{echo && echo.length <= 96 && !namesCompany(echo) ? `“${echo}”` : 'Thanks, that helps.'}</p>}
          </div>
          {step === 'look' && (
            <div className="fi-wait" role="status">
              <EMark size={56} />
              <p>Finding three that would help</p>
            </div>
          )}
          {step === 'pick' && three && (
            <>
              <div className="fi-say">
                <h1 className="fi-head">{three.mode === 'app' ? 'Three ways to make it' : 'These would help'}</h1>
                <p className="fi-under">Tap one and it gets made.</p>
              </div>
              <div className="fi-cards">
                {three.ideas.map((x, i) => (
                  <button
                    key={x.name}
                    type="button"
                    className="fi-card"
                    style={vars({ '--i': String(i), '--g': FILMS.find((y) => y.kind === x.model)?.glow || GLOW[i] })}
                    onClick={() => {
                      sfx('pick');
                      begin(wishOf(x.wish + (/[.?!]$/.test(x.wish) ? '' : '.'), echo), 'three', { place: i + 1, mode: three.mode });
                    }}
                  >
                    <span className="fi-card-words" data-own>
                      <b>{x.name}</b>
                      <span>{x.line}</span>
                    </span>
                    <Peek model={x.model} name={x.name} from={i / 3} />
                  </button>
                ))}
              </div>
              <div className="fi-quiet">
                <button
                  type="button"
                  onClick={() => {
                    sfx('tap');
                    track('first_none', { mode: three.mode });
                    turned.current = [...turned.current, ...three.ideas.map((x) => x.name)].slice(-6);
                    flushSync(() => {
                      setText(said);
                      setStep('more');
                    });
                    fillBox(said, true);
                  }}
                >
                  None of these
                </button>
              </div>
            </>
          )}
          {step === 'care' && (
            <div className="fi-care" data-private>
              <h1 className="fi-head">You don’t have to sort this out alone</h1>
              <p>If things are hard at the moment, talking to someone can help. If someone is in danger right now, call 999.</p>
              <a className="fi-call" href="tel:116123">
                <b>Samaritans, 116 123</b>
                <span>Free in the UK, any time, day or night</span>
              </a>
              <a className="fi-call" href="tel:08001111">
                <b>Childline, 0800 1111</b>
                <span>Free, if you are under 19</span>
              </a>
              <button type="button" className="fi-slab" onClick={() => begin(said, 'own')}>
                Make something that helps
              </button>
              <button type="button" className="fi-slab is-quiet" onClick={back}>
                Say something else
              </button>
            </div>
          )}
          {step === 'no' && (
            <div className="fi-care">
              <h1 className="fi-head">That is not something this app will build</h1>
              <button type="button" className="fi-slab" onClick={back}>
                Say something else
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
  return (
    <div
      ref={scr}
      className={cx('scr h-v2 fi', 'fi-' + v, typing && 'is-typing', lead && 'has-lead', making.why && 'has-why', FEEL && 'ff', FEEL && (step === 'care' || step === 'no') && 'is-quiet')}
      data-step={step}
      onPointerDownCapture={() => (taps.current += 1)}
    >
      {F ? (
        <F.Stage
          films={stage}
          opened={!!lead}
          hold={answering && (typing || live || touched > 0 || text.trim() !== '')}
          quiet={step === 'care' || step === 'no'}
          words={example}
          say={letters}
          onFilm={(film_) => setShown({ f: film_, words: 99 })}
          onTap={() => fillBox(text, true)}
          arrives={step === 'pick' ? 'three' : v !== 'a' && step === 'ask' ? 'ends' : ''}
        >
          {page}
        </F.Stage>
      ) : (
        page
      )}
    </div>
  );
}
/** The light behind a card whose app has no film of its own at the top. */
const GLOW = ['#9db7e6', '#e6b98f', '#a9d3b0'];
