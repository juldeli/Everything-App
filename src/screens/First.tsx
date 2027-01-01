// The question on its own: "What do you want help with?" (22 December 2026). Say it or type it, and the answer becomes three apps
// fitted to it, each moving; a tap makes one. It is the second of the two landing screens (screens/Land.tsx is the first), and what is
// left of the three first screens Julian turned down that day: this was the working half of version a. The words it suggests from are
// in lib/first-words.ts, the films on its cards in public/loops (made by tools/loops/record.py).
//
// Whatever they say travels to the build as one piece (wishOf), so nothing has to be asked again.
import '../first.css';
import { use, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { feels } from '../lib/feel';
import { wishOf } from '../lib/first';
import { justEnded, SLIDE, useDictate } from '../lib/dictate';
import { Ear } from '../ui/Ear';
import { VoiceGlow } from '../ui/VoiceGlow';
import { askForThree, carried, FILMS, filmsFor, FROM_VIDEO, namesCompany, SAID_MAX, sentTo, underAge, type Film, type Idea, type Three } from '../lib/first-words';
import { holdWish, takeWish } from '../lib/make';
import { useMaking } from '../lib/making';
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

// The same with a feel of its own (?feel=first, order H, 22 December 2026): the app fills the top of the phone, the words are
// said in the box, and the way out. All of it is in pieces/Back.tsx, its look in feelb.css, and both are only fetched then: First
// waits for them before it draws. Never with an await out here: one anywhere in the app makes the bundler cut everybody's main file
// into three (its chunkOptimization goes off).
const FEEL = feels('first');
const MORE = import.meta.env.VITE_NATIVE !== '1' && FEEL ? import('../pieces/Back') : null;
let F: typeof import('../pieces/Back') | null = null; // it, once it is here

// ---------- An app on a card ----------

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
    </span>
  );
}

// ---------- The box ----------

const MicIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);
const BackIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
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
  label: string;
  /** What the arrow does, for someone who cannot see it. */
  go: string;
  onGo: (spoken: boolean) => void;
  onTyping: (on: boolean) => void;
  onLive: (on: boolean) => void;
  /** With a feel of its own: where the letters of the example go, whether the box stands at its full height, that a finger is on it,
   *  and that its words are on their way. */
  feel?: { say: RefObject<Say>; tall: boolean; onTouch: () => void; onSend: () => void };
};
/**
 * One box, one coral button. Empty, the button is a microphone; with words in it, the button sends them. Where the phone
 * itself cannot listen to us (an iPhone, on the web link: see lib/dictate.ts) the microphone opens the keyboard and says where the
 * keyboard's own microphone is.
 */
function Box({ text, setText, area, hint, label, go: goLabel, onGo, onTyping, onLive, feel }: BoxProps) {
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
    if (!heard || d.sliding) return; // (a finger taking words back is not silence)
    const id = window.setTimeout(d.toggle, 2200);
    return () => window.clearTimeout(id);
  }, [heard, text, d.sliding]); // eslint-disable-line react-hooks/exhaustive-deps
  // As tall as the words need, up to six lines: everything they said stays in sight.
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    if (feel) return F?.grow(el, feel.tall ? 104 : 56);
    el.style.height = '0px';
    el.style.height = Math.min(168, Math.max(96, el.scrollHeight)) + 'px';
  }, [text, hint, feel?.tall]); // eslint-disable-line react-hooks/exhaustive-deps

  const talk = () => {
    sfx('tap');
    if (d.ear !== 'keyboard') return d.toggle();
    said.current = true;
    flushSync(() => setTip(true));
    const el = area.current;
    el?.focus({ preventScroll: true }); // in the same tap, or an iPhone will not bring its keyboard up
    el?.setSelectionRange(el.value.length, el.value.length);
  };
  const send = (btn: Element | null) => {
    if (!full || justEnded()) return;
    if (d.on) d.toggle();
    feel?.onSend();
    area.current?.blur();
    launch(btn, () => onGo(said.current));
  };
  const stay = (e: React.SyntheticEvent) => e.preventDefault(); // a tap on a button never takes the keyboard away first
  const now = d.on && !heard ? 'hear' : full || d.ear === 'none' ? 'send' : 'mic';
  const note = d.on
    ? d.quiet
      ? 'Nothing heard yet. Try again a bit closer, or type it.'
      : heard
        ? `Tap the arrow when done. ${SLIDE} ${d.where}`.trim()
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
          onChange={(e) => (d.typed(), setText(e.target.value))}
          onFocus={() => onTyping(true)}
          onBlur={() => onTyping(false)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            send(wrap.current?.querySelector('.fi-go') || null);
          }}
        />
        {feel ? F && !text && <F.Said words={hint} say={feel.say} /> : <canvas className="fi-beam" ref={cv} aria-hidden="true" />}
        <div className="fi-btns">
          {full && !d.on && d.ear !== 'none' && (
            <button type="button" className="fi-mic" aria-label="Add more by talking" onMouseDown={stay} onClick={talk}>
              <MicIcon />
            </button>
          )}
          {/* One button all the way, so each of its pictures can turn into the next: microphone, tick, arrow. */}
          <button
            type="button"
            className={cx('fi-go', now === 'send' ? 'h-send' : now === 'mic' && 'is-mic', d.on && 'is-hearing')}
            aria-label={now === 'send' ? goLabel : now === 'hear' ? 'Stop listening' : 'Say it out loud'}
            disabled={now === 'send' && !full}
            onMouseDown={stay}
            onClick={(e) => (now === 'send' ? send(e.currentTarget) : now === 'hear' ? d.toggle() : talk())}
          >
            <Ear
              now={now}
              size={24}
              send={
                <span className="h-arrows">
                  {arrow('h-ar h-ar-go')}
                  {arrow('h-ar h-ar-back')}
                </span>
              }
            />
          </button>
        </div>
        <VoiceGlow on={d.hears} level={d.level} back={d.back} settle={d.settle} />
      </div>
      {note && (
        <p className={cx('fi-note', d.on && 'is-on')} role="status">
          {note}
        </p>
      )}
    </div>
  );
}

// ---------- Beside the box ----------

/** Where the apps made here live, said before anybody makes one (Apple's words for it, decided on 22 December 2026). */
const WALL = 'Mini apps open and run only inside Everything App.';

/** The way in to the ready-made apps (screens/Ready.tsx), which open in one tap with no AI and no signal, in the corner. */
function ReadyNow({ typed }: { typed: string }) {
  return (
    <button
      type="button"
      className="fi-ready is-corner"
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => {
        sfx('tap');
        track('first_ready');
        if (typed) holdWish(typed); // what they had said goes with them, and starts the search there
        go('ready');
      }}
    >
      <span>
        Pick an app
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </span>
    </button>
  );
}

// ---------- The screen ----------

type Step = 'ask' | 'look' | 'pick' | 'more' | 'care' | 'no';
const QUESTION = 'What do you want help with?';

/** `onBack` goes back to the app that brought them here (screens/Land.tsx). */
export default function First({ from, onBack }: { from: string; onBack?: () => void }) {
  if (MORE) F = use(MORE);
  useCalmFrame();
  const tools = useTools();
  const [teen] = useState(underAge); // under 18: nothing here about calories, weight or fasting (lib/first-words.ts)
  // Someone sent by a video sees its app first, and its words as the headline.
  const first = sentTo(from, teen);
  const lead = first && FROM_VIDEO[first];
  const films = useMemo(() => [...filmsFor(teen)].sort((x, y) => Number(y.kind === first) - Number(x.kind === first)), [first, teen]);

  // What they had typed comes back with them from the ready-made apps.
  const [text, setText] = useState(takeWish);
  const making = useMaking();
  const latest = useRef(text);
  latest.current = text;
  const [step, setStep] = useState<Step>('ask');
  const [day, setDay] = useState(false);
  const [three, setThree] = useState<Three | null>(null);
  const [said, setSaid] = useState('');
  const [typing, setTyping] = useState(false);
  const [live, setLive] = useState(false);
  const [shown, setShown] = useState<Film>(films[0]); // the example in the empty box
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
    track('first_look', { from: first || '' });
    return () => asked.current?.abort();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Off to the build, with everything they said. Only counts are kept: never a word of it, nor what it was about. */
  const begin = (wish: string, by: string, more: Record<string, string | number | boolean> = {}) => {
    if (!getSettings().seen) patchSettings({ seen: true });
    track('first_sent', { by, from: first || '', secs: Math.round((Date.now() - t0.current) / 1000), taps: taps.current, size: Math.min(9, Math.ceil(wish.length / 60)), ...more });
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

  // The answer becomes three apps.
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

  const send = (spoken: boolean) => {
    const t = text.trim();
    if (!t) return;
    // Not possible just now: asked once more, and if it still is not, the words stay and the line by the box says why.
    if (!making.can) return void making.again().then((ok) => (ok ? void ask(latest.current.trim() || t, spoken) : arrived()));
    void ask(t, spoken);
  };
  const back = () => {
    asked.current?.abort();
    arrived();
    setText(said || text);
    setStep(turned.current.length ? 'more' : 'ask');
  };

  // Which words are the headline: the video's own, for someone it sent; then the question.
  let head = lead || QUESTION;
  let under = lead ? QUESTION : '';
  if (step === 'more') [head, under] = ['Tell us a bit more', 'Who it’s for, or what goes wrong.'];
  else if (day) [head, under] = ['Tell us about your day', 'Two sentences are plenty.'];

  // What somebody might say, in grey in the empty box: another every few seconds, for as long as nobody is in it.
  const empty = !text && !typing && !live;
  useEffect(() => {
    if (FEEL || !empty || step !== 'ask') return;
    const id = window.setInterval(() => !document.hidden && setShown((f) => films[(films.indexOf(f) + 1) % films.length]), 4000);
    return () => window.clearInterval(id);
  }, [empty, step, films]);
  const example = (x: Film): string => x.says;
  const hint = day ? 'I’m up at six, get the kids to school, work till four and never know what’s for tea' : example(shown);
  // With a feel of its own the window turns to the apps suggested to them too, where one of the six films is of that app.
  const stage = useMemo(() => {
    const theirs = FEEL && step === 'pick' && three ? films.filter((x) => three.ideas.some((i) => i.model === x.kind)) : [];
    return theirs.length ? theirs : films;
  }, [step, three, films]);

  const echo = carried(said, teen); // said back to them above the three, and sent on with the one they tap
  const answering = step === 'ask' || step === 'more';
  const typed = (answering ? text.trim() : said).slice(0, 1200);
  const top = (
    <div className="h-top">
      {onBack && answering ? (
        <button type="button" className="fi-back" aria-label="Back" onClick={onBack}>
          <BackIcon />
        </button>
      ) : (
        <span className="h-brand">
          Everything<i aria-hidden="true" />
        </span>
      )}
      {step !== 'care' && <ReadyNow typed={typed} />}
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
          <div className="fi-say">
            <h1 className="fi-head">{head}</h1>
            {under && <p className="fi-under">{under}</p>}
            {FEEL && step === 'ask' && !day && <p className="fi-wall">{WALL}</p>}
          </div>
          <Box
            text={text}
            setText={setText}
            area={area}
            hint={hint}
            label={under ? `${head}. ${under}` : head}
            go="Show me three apps"
            onGo={send}
            onTyping={(on) => {
              // On a phone the box moves to the top while the keyboard is up. Leaving waits a moment, so a tap on a button
              // that takes the keyboard away still lands on that button.
              if (!FEEL && !touch()) return;
              if (on) setTyping(true);
              else window.setTimeout(() => document.activeElement !== area.current && !sent.current && setTyping(false), 220);
            }}
            onLive={setLive}
            feel={FEEL ? { say: letters, tall: typing || day || step === 'more', onTouch: () => setTouched((n) => n + 1), onSend: () => (sent.current = true) } : undefined}
          />
          <MakingLine making={making} />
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
          {!FEEL && step === 'ask' && <p className="fi-wall">{WALL}</p>}
        </div>
      ) : (
        <div className="scr-body" key="pick">
          {top}
          <div className="fi-told">
            <button type="button" className="fi-back" aria-label="Change what I said" onClick={back}>
              <BackIcon />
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
              <p>If things are hard at the moment, talking to someone can help. If someone is in danger right now, call 999. Outside the UK, call your local emergency number.</p>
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
      className={cx('scr h-v2 fi', onBack && 'has-way', typing && 'is-typing', lead && 'has-lead', making.why && 'has-why', FEEL && 'ff', FEEL && (step === 'care' || step === 'no') && 'is-quiet')}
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
          onFilm={setShown}
          onTap={() => fillBox(text, true)}
          arrives={step === 'pick' ? 'three' : ''}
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
