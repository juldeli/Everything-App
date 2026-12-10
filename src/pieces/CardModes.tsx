// The study modes people know from Quizlet, rebuilt for this app: Learn (pick the answer, then type it, until it
// sticks), Test (a marked paper with no hints until the end) and Match (pairs against the clock).
// Nothing typed here is ever sent anywhere: only which mode was used and the score.
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { type Mark, mark } from '../lib/answer';
import { canSay, say } from '../lib/say';
import { sfx } from '../lib/sound';
import { cx, shuffle } from '../lib/util';
import { I, IconBtn, Slab, confetti } from '../ui/kit';
import type { Item } from './Cards';

export type Kind = 'pick' | 'tf' | 'type';
// How one person likes to study, kept with the tool's data. `pace` (new cards a day, 0 for no limit) is left out until
// they set it, so a tool made with a pace keeps it. `voice` is which side of the card is in the language being learnt.
export type StudyOpt = { side: 'f' | 'b'; strict: boolean; type: boolean; starred: boolean; say: boolean; voice: 'f' | 'b'; pace?: number; test: { n: number; kinds: Kind[] } };
export const OPT0: StudyOpt = { side: 'f', strict: false, type: true, starred: false, say: false, voice: 'f', test: { n: 20, kinds: ['pick', 'tf', 'type'] } };
/** The voice to read each side of a card in, as the session shows it. */
export type Voice = { f: string; b: string; auto: boolean };

/** A small speaker beside a question. Hidden where the phone cannot read aloud. */
export function Hear({ text, lang, auto, id }: { text: string; lang: string; auto?: boolean; id?: string }) {
  useEffect(() => {
    if (auto) say(text, lang);
  }, [id ?? text, auto]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!canSay()) return null;
  return (
    <button type="button" className="fc-hear" aria-label="Hear it" onClick={() => say(text, lang)}>
      🔊
    </button>
  );
}

function Bar({ done, total, onStop, right }: { done: number; total: number; onStop: () => void; right?: ReactNode }) {
  return (
    <div className="scr-top">
      <IconBtn label="Stop" sound="back" onClick={onStop}>
        <I.close />
      </IconBtn>
      <div className="fc-prog" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
        <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>
      <span className="small num" style={{ minWidth: 44, textAlign: 'right' }}>
        {right}
      </span>
    </div>
  );
}

const long = (s: string) => s.length > 60;

/** Four answers, one right. With `quiet` (a test) it moves on without saying whether it was right. */
function Pick({ item, pool, quiet, voice, onAnswer }: { item: Item; pool: string[]; quiet?: boolean; voice: Voice; onAnswer: (ok: boolean) => void }) {
  const opts = useMemo(() => shuffle([item.card.b, ...shuffle(pool.filter((b) => b !== item.card.b)).slice(0, 3)]), [item.card.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [picked, setPicked] = useState<string | null>(null);
  const right = picked === item.card.b;
  return (
    <>
      <div className="fc-prompt">
        <span className="fc-side">
          Which one matches? <Hear text={item.card.f} lang={voice.f} auto={voice.auto} />
        </span>
        <span className={cx('fc-card-tx', long(item.card.f) && 'is-long')}>{item.card.f}</span>
      </div>
      <div className="fc-opts">
        {opts.map((o) => (
          <button
            key={o}
            type="button"
            className={cx('k-slab fc-opt', !quiet && picked && o === item.card.b && 'is-right', !quiet && picked === o && o !== item.card.b && 'is-wrong')}
            disabled={!!picked && o !== picked && o !== item.card.b}
            onClick={() => {
              if (picked) return;
              if (quiet) {
                sfx('tap');
                return onAnswer(o === item.card.b);
              }
              setPicked(o);
              sfx(o === item.card.b ? 'good' : 'bad');
            }}
          >
            <span className="fc-opt-tx" style={{ fontSize: o.length > 44 ? 13.5 : undefined }}>
              {o}
            </span>
          </button>
        ))}
        {!quiet && (
          <Slab tone="acc" size="lg" sound="tap" disabled={!picked} onClick={() => onAnswer(right)}>
            {!picked ? 'Pick one' : right ? 'Right. Next' : 'Got it. Next'}
          </Slab>
        )}
      </div>
    </>
  );
}

/** "Is this the right answer?" Only used in a test. */
function TrueFalse({ item, shown, onAnswer }: { item: Item; shown: string; onAnswer: (ok: boolean) => void }) {
  const truth = shown === item.card.b;
  return (
    <>
      <div className="fc-prompt">
        <span className={cx('fc-card-tx', long(item.card.f) && 'is-long')}>{item.card.f}</span>
        <span className="fc-side">Is this its match?</span>
        <span className={cx('fc-card-tx fc-tf', long(shown) && 'is-long')}>{shown}</span>
      </div>
      <div className="fc-ctl">
        <Slab size="lg" onClick={() => onAnswer(!truth)}>
          No
        </Slab>
        <Slab size="lg" onClick={() => onAnswer(truth)}>
          Yes
        </Slab>
      </div>
    </>
  );
}

/**
 * Typing the answer. Everything sits in the top half of the screen so the keyboard never covers it, and the same
 * box stays put from one question to the next so the keyboard does not jump up and down.
 */
function Type({ item, qid, strict, quiet, voice, onAnswer }: { item: Item; qid: string; strict: boolean; quiet?: boolean; voice: Voice; onAnswer: (ok: boolean) => void }) {
  const [text, setText] = useState('');
  const [res, setRes] = useState<null | Mark | 'skip'>(null);
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setText('');
    setRes(null);
    box.current?.focus();
  }, [qid]);
  const ok = res === 'right' || res === 'close';
  const go = () => {
    if (res) return onAnswer(ok);
    if (!text.trim()) return;
    const m = mark(text, item.card.b, strict);
    if (quiet) return onAnswer(m !== 'wrong');
    setRes(m);
    sfx(m === 'wrong' ? 'bad' : 'good');
  };
  return (
    <form
      className="fc-type"
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
    >
      <div className="fc-ask">
        <span className="fc-side">
          Type its match <Hear text={item.card.f} lang={voice.f} auto={voice.auto} id={qid} />
        </span>
        <span className={cx('fc-card-tx', long(item.card.f) && 'is-long')}>{item.card.f}</span>
      </div>
      <input
        ref={box}
        className={cx('k-input fc-in', res && (ok ? 'is-right' : 'is-wrong'))}
        value={text}
        onChange={(e) => !res && setText(e.target.value)}
        placeholder="Your answer"
        aria-label="Your answer"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint={res ? 'next' : 'done'}
        maxLength={300}
      />
      {res && (
        <div className={cx('fc-res', ok ? 'is-right' : 'is-wrong')} role="status">
          <b>{res === 'right' ? 'Right' : res === 'close' ? 'Right. Mind the accents' : res === 'skip' ? 'The answer' : 'Not quite. The answer'}</b>
          {res !== 'right' && <span>{item.card.b}</span>}
        </div>
      )}
      <div className="fc-type-ctl">
        {!res ? (
          <>
            <Slab sound="none" onClick={() => (quiet ? onAnswer(false) : (setRes('skip'), sfx('bad')))}>
              Don’t know
            </Slab>
            <Slab tone="acc" type="submit" sound="none" disabled={!text.trim()}>
              {quiet ? 'Next' : 'Check'}
            </Slab>
          </>
        ) : (
          <>
            {res === 'wrong' ? <Slab onClick={() => onAnswer(true)}>I was right</Slab> : <span />}
            <Slab tone="acc" type="submit">
              Next
            </Slab>
          </>
        )}
      </div>
      <div className="grow" />
    </form>
  );
}

/* ---------- Learn: each card is picked from four, then typed, and a miss comes back until it sticks ---------- */
type Step = { it: Item; stage: 0 | 1; missed: boolean };

export function Learn({ items, pool, opt, voice, onGrade, onClose }: { items: Item[]; pool: string[]; opt: StudyOpt; voice: Voice; onGrade: (it: Item, knew: boolean) => void; onClose: (knew: number, seen: number) => void }) {
  const canPick = pool.length >= 4;
  const steps = canPick && opt.type ? 2 : 1;
  const first: 0 | 1 = canPick ? 0 : 1;
  const [queue, setQueue] = useState<Step[]>(() => items.map((it) => ({ it, stage: first, missed: false })));
  const [done, setDone] = useState<Step[]>([]);
  const [tick, setTick] = useState(0);
  const total = items.length;
  const cur = queue[0];
  const clean = done.filter((s) => !s.missed).length;
  const progress = done.length * steps + (steps === 2 ? queue.filter((s) => s.stage === 1).length : 0);

  const answer = (ok: boolean) => {
    const [h, ...rest] = queue;
    setTick((n) => n + 1);
    if (ok && (h.stage === 1 || steps === 1)) {
      onGrade(h.it, !h.missed); // one mark a card: it counts as known only if it was never missed on the way
      setDone((d) => [...d, h]);
      setQueue(rest);
    } else if (ok) {
      setQueue([...rest, { ...h, stage: 1 }]); // picked right: it comes back to be typed
    } else {
      const at = Math.min(rest.length, 2); // missed: it comes back after two others
      setQueue([...rest.slice(0, at), { ...h, missed: true }, ...rest.slice(at)]);
    }
  };

  useEffect(() => {
    if (!cur && total > 0) {
      sfx('win');
      if (clean === total) confetti();
    }
  }, [cur]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cur)
    return (
      <div className="fc-sess">
        <div className="fc-end">
          <div className="big">
            {clean} of {total}
          </div>
          <p className="h2">{clean === total ? 'Every one, first time' : clean >= total / 2 ? 'Most of them, first time' : 'A tough set. It gets easier'}</p>
          <p className="muted">You got every card right before finishing. The ones you missed on the way come back today.</p>
        </div>
        <div className="scr-foot">
          <Slab tone="acc" size="lg" onClick={() => onClose(clean, total)}>
            Done
          </Slab>
        </div>
      </div>
    );

  return (
    <div className="fc-sess">
      <Bar done={progress} total={total * steps} onStop={() => onClose(clean, done.length)} right={`${done.length} of ${total}`} />
      {cur.stage === 0 ? (
        <Pick key={cur.it.card.id + tick} item={cur.it} pool={pool} voice={voice} onAnswer={answer} />
      ) : opt.type ? (
        <Type item={cur.it} qid={cur.it.card.id + tick} strict={opt.strict} voice={voice} onAnswer={answer} />
      ) : (
        <Pick key={cur.it.card.id + tick} item={cur.it} pool={pool} voice={voice} onAnswer={answer} />
      )}
    </div>
  );
}

/* ---------- Test: a marked paper. No hints on the way; the score and what was missed at the end ---------- */
type Q = { it: Item; kind: Kind; shown?: string };

/** Which kinds of question a set can carry: picking needs four different answers, yes or no needs two. */
export const kindsFor = (answers: number): Kind[] => [...(answers >= 4 ? (['pick'] as const) : []), ...(answers >= 2 ? (['tf'] as const) : []), 'type'];

function paper(items: Item[], pool: string[], asked: Kind[]): Q[] {
  const can = kindsFor(pool.length);
  const wanted = asked.filter((k) => can.includes(k));
  const kinds: Kind[] = wanted.length ? wanted : ['type'];
  const qs: Q[] = items.map((it, i) => {
    const kind = kinds[i % kinds.length];
    if (kind !== 'tf') return { it, kind };
    const others = pool.filter((b) => b !== it.card.b);
    return { it, kind, shown: Math.random() < 0.5 ? it.card.b : others[Math.floor(Math.random() * others.length)] };
  });
  // In sections, the way a paper is set, and so the typing questions keep the keyboard up.
  const order = { pick: 0, tf: 1, type: 2 };
  return qs.sort((a, b) => order[a.kind] - order[b.kind]);
}

export function Test({ items, pool, opt, voice, onGrade, onClose }: { items: Item[]; pool: string[]; opt: StudyOpt; voice: Voice; onGrade: (it: Item, knew: boolean) => void; onClose: (right: number, n: number, finished: boolean) => void }) {
  const [set, setSet] = useState<Item[]>(items);
  const qs = useMemo(() => paper(set, pool, opt.test.kinds), [set]); // eslint-disable-line react-hooks/exhaustive-deps
  const [marks, setMarks] = useState<boolean[]>([]);
  const cur = qs[marks.length];
  const right = marks.filter(Boolean).length;
  const missed = qs.filter((_, i) => marks[i] === false);
  const over = !cur;

  useEffect(() => {
    if (!over) return;
    sfx('win');
    if (right === qs.length) confetti();
    missed.forEach((q) => onGrade(q.it, false)); // what was missed comes back today; a right answer in a test changes nothing
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  if (over) {
    const pct = Math.round((right / qs.length) * 100);
    return (
      <div className="fc-sess">
        <div className="fc-end">
          <div className="big">{pct}%</div>
          <p className="h2">
            {right} of {qs.length} right
          </p>
          {missed.length > 0 ? (
            <div className="fc-missed">
              <span className="fc-side">What to look at again</span>
              {missed.slice(0, 4).map((q) => (
                <div key={q.it.card.id} className="fc-missed-row">
                  <b className="clip">{q.it.card.f}</b>
                  <span className="clip">{q.it.card.b}</span>
                </div>
              ))}
              {missed.length > 4 && <span className="small muted">and {missed.length - 4} more. They come back today.</span>}
            </div>
          ) : (
            <p className="muted">Nothing to look at again.</p>
          )}
        </div>
        <div className="scr-foot">
          {missed.length > 0 && (
            <Slab
              size="lg"
              onClick={() => {
                setSet(shuffle(missed.map((q) => q.it)));
                setMarks([]);
              }}
            >
              Test me on the {missed.length === 1 ? 'one' : missed.length} I missed
            </Slab>
          )}
          <Slab tone="acc" size="lg" onClick={() => onClose(right, qs.length, true)}>
            Done
          </Slab>
        </div>
      </div>
    );
  }

  const answer = (ok: boolean) => setMarks((m) => [...m, ok]);
  return (
    <div className="fc-sess">
      <Bar done={marks.length} total={qs.length} onStop={() => onClose(right, marks.length, false)} right={`${marks.length + 1} of ${qs.length}`} />
      {cur.kind === 'pick' && <Pick key={cur.it.card.id} item={cur.it} pool={pool} quiet voice={voice} onAnswer={answer} />}
      {cur.kind === 'tf' && <TrueFalse key={cur.it.card.id} item={cur.it} shown={cur.shown || cur.it.card.b} onAnswer={answer} />}
      {cur.kind === 'type' && <Type item={cur.it} qid={cur.it.card.id + marks.length} strict={opt.strict} quiet voice={voice} onAnswer={answer} />}
    </div>
  );
}

/* ---------- Match: tap a card and its other half, against the clock. A wrong pair costs a second ---------- */
type Tile = { id: string; pair: string; text: string };
const secs = (ms: number) => (ms / 1000).toFixed(1);

export function Match({ items, best, onTime, onClose }: { items: Item[]; best?: number; onTime: (ms: number, pairs: number) => void; onClose: () => void }) {
  const deal = (): Tile[] => {
    const seen = new Set<string>();
    const pairs = shuffle(items)
      .filter((x) => !seen.has(x.card.f) && !seen.has(x.card.b) && x.card.f !== x.card.b && !!seen.add(x.card.f) && !!seen.add(x.card.b))
      .slice(0, 6);
    return shuffle(pairs.flatMap((x) => [{ id: x.card.id + 'f', pair: x.card.id, text: x.card.f }, { id: x.card.id + 'b', pair: x.card.id, text: x.card.b }]));
  };
  const [tiles, setTiles] = useState<Tile[]>(deal);
  const [sel, setSel] = useState<string | null>(null);
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [bad, setBad] = useState<string[]>([]);
  const [t0, setT0] = useState(() => Date.now());
  const [fine, setFine] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [end, setEnd] = useState<number | null>(null);
  const [was, setWas] = useState(best); // the fastest before this game, so the end screen can say whether this one beat it
  const pairs = tiles.length / 2;

  useEffect(() => {
    if (end !== null) return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [end]);

  const tap = (t: Tile) => {
    if (gone.has(t.id) || bad.length || end !== null) return;
    if (!sel) return (sfx('tap'), setSel(t.id));
    if (sel === t.id) return setSel(null);
    const a = tiles.find((x) => x.id === sel)!;
    if (a.pair === t.pair) {
      sfx('good');
      const next = new Set(gone).add(a.id).add(t.id);
      setGone(next);
      setSel(null);
      if (next.size === tiles.length) {
        const ms = Date.now() - t0 + fine;
        setEnd(ms);
        onTime(ms, pairs);
        sfx('win');
        if (pairs === 6 && (was === undefined || ms < was)) confetti();
      }
    } else {
      sfx('bad');
      setBad([a.id, t.id]);
      setFine((n) => n + 1000);
      setTimeout(() => {
        setBad([]);
        setSel(null);
      }, 450);
    }
  };

  if (end !== null) {
    const record = pairs === 6 && (was === undefined || end < was);
    return (
      <div className="fc-sess">
        <div className="fc-end">
          <div className="big">{secs(end)}s</div>
          <p className="h2">{record ? 'Your fastest yet' : 'All matched'}</p>
          <p className="muted">{pairs === 6 && was !== undefined && !record ? `Your fastest is ${secs(was)}s.` : fine ? `That includes ${fine / 1000}s for wrong pairs.` : 'Not one wrong pair.'}</p>
        </div>
        <div className="scr-foot">
          <Slab
            size="lg"
            onClick={() => {
              setWas(best);
              setTiles(deal());
              setGone(new Set());
              setSel(null);
              setFine(0);
              setT0(Date.now());
              setNow(Date.now());
              setEnd(null);
            }}
          >
            Play again
          </Slab>
          <Slab tone="acc" size="lg" onClick={onClose}>
            Done
          </Slab>
        </div>
      </div>
    );
  }

  return (
    <div className="fc-sess">
      <Bar done={gone.size} total={tiles.length} onStop={onClose} right={`${secs(now - t0 + fine)}s`} />
      <div className="fc-match" style={{ gridTemplateRows: `repeat(${Math.ceil(tiles.length / 3)}, minmax(0, 1fr))` }}>
        {tiles.map((t) => (
          <button key={t.id} type="button" className={cx('fc-tile', sel === t.id && 'is-sel', bad.includes(t.id) && 'is-bad', gone.has(t.id) && 'is-gone')} disabled={gone.has(t.id)} onClick={() => tap(t)}>
            <span style={{ fontSize: t.text.length > 40 ? 12.5 : t.text.length > 18 ? 14 : 16 }}>{t.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
