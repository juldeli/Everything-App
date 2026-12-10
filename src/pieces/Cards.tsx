// Flashcards: flip and swipe, or pick from four. Cards you know come back
// later and later (1, 2, 4, 8, 16 days); cards you miss come back today.
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { type MoState, momentum, sameMo } from '../lib/momentum';
import { sfx } from '../lib/sound';
import { useData } from '../lib/tools';
import { track } from '../lib/track';
import { addDays, cx, dayKey, plural, shuffle, uid } from '../lib/util';
import { DECKS } from '../recipe/decks';
import type { CardsCfg, Tool } from '../recipe/types';
import { canSay, langOf, say } from '../lib/say';
import { Hear, type Kind, Learn, Match, OPT0, type StudyOpt, Test, type Voice, kindsFor } from './CardModes';
import { I, IconBtn, Momentum, PagedList, Sheet, Slab, TextSheet, confetti, toast } from '../ui/kit';

export type Card = { id: string; f: string; b: string; box: number; due: string; seen: boolean; star?: boolean };
type Deck = { id: string; name: string; cards: Card[] };
// `test` is the last finished test, `best` the fastest full game of Match in milliseconds, `opt` how this person likes to study.
type Data = { decks: Deck[]; log: Record<string, number>; fresh?: Record<string, number>; mo?: MoState; test?: { day: string; right: number; n: number }; best?: number; tests?: Record<string, { day: string; right: number; n: number }>; bests?: Record<string, number>; opt?: Partial<StudyOpt>; hello?: 'paste' | 'type' };
const D0: Data = { decks: [], log: {} };
const GAPS = [0, 1, 2, 4, 8, 16];
export type Item = { deck: string; card: Card };
type Mode = 'flip' | 'choice' | 'learn' | 'test' | 'match';

/** "front - back" per line. Also takes a tab, a semicolon or a comma between the sides. */
export function parseList(text: string): [string, string][] {
  const out: [string, string][] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    // A tab is what Quizlet, Anki and a spreadsheet put between the sides, so a line with one is split there and nowhere
    // else: a comma or a dash inside either side stays where it is.
    const m = line.includes('\t') ? line.match(/^([^\t]+)\t+(.+)$/) : line.match(/^(.+?)(?:\s+[-–—]\s+|\s*;\s*|\s*=\s*|\s*,\s*)(.+)$/);
    if (m && m[1].trim() && m[2].trim()) out.push([m[1].trim().slice(0, 200), m[2].trim().slice(0, 300)]);
  }
  return out.slice(0, 300);
}

export function Cards({ tool, cfg }: { tool: Tool; cfg: CardsCfg }) {
  const [data, setData] = useData<Data>(tool.id, D0);
  const [scope, setScope] = useState('all');
  const [sess, setSess] = useState<null | { mode: Mode; items: Item[] }>(null);
  const [testLen, setTestLen] = useState(false);
  const [opts, setOpts] = useState(false);
  const [hello, setHello] = useState<'paste' | 'type' | null>(null);
  const opt: StudyOpt = { ...OPT0, ...(data.opt || {}), test: { ...OPT0.test, ...(data.opt?.test || {}) } };
  const [openDeck, setOpenDeck] = useState<string | null>(null);
  const [newDeck, setNewDeck] = useState(false);
  const today = dayKey();

  const decks = data.decks;
  const inScope = decks.filter((d) => scope === 'all' || d.id === scope);
  const every: Item[] = useMemo(() => inScope.flatMap((d) => d.cards.map((card) => ({ deck: d.id, card }))), [decks, scope]); // eslint-disable-line react-hooks/exhaustive-deps
  const stars = every.filter((x) => x.card.star).length;
  // "Starred only" narrows everything on this screen to the starred cards, while there are any.
  const narrowed = opt.starred && stars > 0;
  const all: Item[] = narrowed ? every.filter((x) => x.card.star) : every;
  const pace = opt.pace ?? cfg.pace; // 0 is no limit
  // Which voice reads which side. Only a language tool has a voice of its own; the other side is read in the phone's language.
  const tongue = langOf(cfg.subject);
  const voice: Voice = { f: (opt.voice === 'f') === (opt.side === 'f') ? tongue : '', b: (opt.voice === 'f') === (opt.side === 'f') ? '' : tongue, auto: opt.say };

  // A new tool opens straight on what was asked for when it was made: pasting a set in, or typing the first card.
  useEffect(() => {
    if (!data.hello || !data.decks[0]) return;
    setHello(data.hello);
    setScope(data.decks[0].id);
    setOpenDeck(data.decks[0].id);
    setData((d) => ({ ...d, hello: undefined }));
  }, [data.hello]); // eslint-disable-line react-hooks/exhaustive-deps
  const setOpt = (next: Partial<StudyOpt>) => setData((d) => ({ ...d, opt: { ...(d.opt || {}), ...next } }));
  const star = (id: string) => setData((d) => ({ ...d, decks: d.decks.map((k) => ({ ...k, cards: k.cards.map((c) => (c.id === id ? { ...c, star: !c.star } : c)) })) }));
  const due = all.filter((x) => x.card.seen && x.card.due <= today);
  const freshLeft = pace === 0 ? Infinity : Math.max(0, pace - (data.fresh?.[today] || 0));
  const fresh = all.filter((x) => !x.card.seen).slice(0, freshLeft);
  const todo = due.length + fresh.length;
  // "Show the back" turns every card round for the whole session: what is asked, what is answered and the wrong answers on offer.
  const turn = (x: Item): Item => (opt.side === 'b' ? { deck: x.deck, card: { ...x.card, f: x.card.b, b: x.card.f } } : x);
  const backs = new Set(all.map((x) => turn(x).card.b));

  const goodDays = useMemo(() => Object.keys(data.log).filter((d) => data.log[d] > 0), [data.log]);
  const mo = useMemo(() => momentum(data.mo, { good: (d) => goodDays.includes(d), due: () => true, first: dayKey(new Date(tool.made)), goodDays }, today), [data.mo, goodDays, tool.made, today]);
  useEffect(() => {
    if (cfg.mo !== 'plain' && !sameMo(data.mo, mo.state)) setData((d) => ({ ...d, mo: mo.state }));
  }, [cfg.mo, data.mo, mo.state, setData]);

  const grade = (it: Item, knew: boolean) => {
    setData((d) => ({
      ...d,
      decks: d.decks.map((dk) =>
        dk.id !== it.deck
          ? dk
          : {
              ...dk,
              cards: dk.cards.map((c) => {
                if (c.id !== it.card.id) return c;
                const box = knew ? Math.min(5, c.box + 1) : 0;
                return { ...c, box, seen: true, due: addDays(today, knew ? GAPS[box] : 0) };
              }),
            },
      ),
      log: { ...d.log, [today]: (d.log[today] || 0) + 1 },
      fresh: it.card.seen ? d.fresh : { ...(d.fresh || {}), [today]: (d.fresh?.[today] || 0) + 1 },
    }));
  };

  const start = (mode: Mode, anyway = false, n = 0) => {
    // Flipping and the quiz take what is due today. Learn takes a small round of it, because each card is asked twice.
    // A test and a game of Match draw on every card, due or not.
    const today_ = anyway ? shuffle(all).slice(0, deck ? 30 : 10) : [...shuffle(due), ...fresh].slice(0, 20);
    const items = (mode === 'test' ? shuffle(all).slice(0, n || all.length) : mode === 'match' ? all : mode === 'learn' ? today_.slice(0, 8) : today_).map(turn);
    if (!items.length) return;
    track('tool_action', { def: tool.def, kind: 'cards', action: 'session_start', mode, cards: items.length });
    setSess({ mode, items });
  };

  // The set whose page is open; none on the home screen, where everything is studied together.
  const deck = decks.find((d) => d.id === scope) || null;
  const openSet = (id: string) => {
    setScope(id);
    track('tool_tab', { def: tool.def, tab: 'set' });
  };
  const know = { known: all.filter((x) => x.card.box >= 3).length, learning: all.filter((x) => x.card.seen && x.card.box < 3).length, fresh: all.filter((x) => !x.card.seen).length };
  // The last test and the fastest game are kept for each set, and for "everything" on the home screen.
  const lastTest = data.tests?.[scope] ?? (scope === 'all' ? data.test : undefined);
  const bestTime = data.bests?.[scope] ?? (scope === 'all' ? data.best : undefined);
  const total = all.length;
  const testN = opt.test.n && opt.test.n < total ? opt.test.n : 0; // 0 is every card
  const testKinds = opt.test.kinds.filter((k) => kindsFor(backs.size).includes(k)).length ? opt.test.kinds : kindsFor(backs.size);

  return (
    <>
      {!deck ? (
        <>
          {/* Home is the library, the way Quizlet's is: today's cards across every set on top, then the sets. */}
          <div className="scr-body">
            <div className="fc-home">
              {/* Today's cards across every set, as one slim row: the sets are the main thing on this screen. */}
              <div className="fc-today">
                <div className="fc-todayrow">
                  <div className="fc-due">
                    <span className="big">{todo}</span>
                    <span style={{ fontWeight: 640 }}>
                      to study today
                      <span className="small muted" style={{ display: 'block' }}>
                        {total === 0 ? 'No cards yet' : todo === 0 ? 'All caught up' : `${plural(due.length, 'review')}, ${fresh.length} new`}
                        {narrowed ? '. Starred cards only' : ''}
                      </span>
                    </span>
                  </div>
                  {total > 0 && (
                    <Slab tone={todo ? 'acc' : 'card'} sound="pick" className="fc-go" onClick={() => start('flip', todo === 0)}>
                      {todo ? 'Study' : 'A few anyway'}
                    </Slab>
                  )}
                </div>
                <Momentum style={cfg.mo} view={mo} />
              </div>
              <span className="fc-side">Your sets</span>
              <PagedList
                items={decks}
                rowH={64}
                keyOf={(d) => d.id}
                empty="No sets yet. Make one below."
                render={(d) => {
                  const known = d.cards.filter((c) => c.box >= 3).length;
                  return (
                    <button type="button" className="r-row fc-setrow" onClick={() => openSet(d.id)}>
                      <span className="r-thumb">{tool.look.emoji}</span>
                      <span className="r-main">
                        <span className="r-title">{d.name}</span>
                        <span className="r-sub">
                          {plural(d.cards.length, 'card')}, {known} known
                        </span>
                        <span className="fc-bar" aria-hidden="true">
                          <i style={{ width: `${d.cards.length ? (known / d.cards.length) * 100 : 0}%` }} />
                        </span>
                      </span>
                      <I.next />
                    </button>
                  );
                }}
              />
            </div>
          </div>
          <div className="scr-foot fc-foot2">
            <Slab tone={total ? 'card' : 'acc'} size="lg" onClick={() => setNewDeck(true)}>
              New set
            </Slab>
            <Slab size="lg" onClick={() => setOpts(true)}>
              How you study
            </Slab>
          </div>
        </>
      ) : (
        <>
          {/* One set, laid out like a set page: its name, the ways to study it, how much of it you know, its cards. */}
          <div className="scr-body">
            <div className="fc-home">
              <div className="fc-sethead">
                <button type="button" className="fc-back" onClick={() => (sfx('back'), setScope('all'))}>
                  ‹ Sets
                </button>
                <h2 className="h2 clip">{deck.name}</h2>
                <span className="small muted">
                  {plural(total, 'card')}
                  {narrowed ? ', starred only' : ''}
                  {total ? `, ${todo} to study today` : ''}
                </span>
              </div>
              {total === 0 ? (
                <div className="k-empty">
                  <div>
                    <p style={{ marginBottom: 12 }}>This set is empty.</p>
                    <Slab tone="acc" onClick={() => setOpenDeck(deck.id)}>
                      Add cards
                    </Slab>
                  </div>
                </div>
              ) : (
                <>
                  <div className="fc-grid4">
                    <Slab className="fc-mini" tone="acc" sound="pick" onClick={() => start('flip', todo === 0)}>
                      <span aria-hidden="true">🔄</span>
                      <b>Flashcards</b>
                      <span className="small">Flip and swipe</span>
                    </Slab>
                    <Slab className="fc-mini" sound="pick" onClick={() => start('learn', todo === 0)}>
                      <span aria-hidden="true">🧠</span>
                      <b>Learn</b>
                      <span className="small muted">{backs.size >= 4 && opt.type ? 'Pick it, then type it' : opt.type ? 'Type it until it sticks' : 'Pick it until it sticks'}</span>
                    </Slab>
                    <Slab className="fc-mini" sound="pick" disabled={total < 2} onClick={() => setTestLen(true)}>
                      <span aria-hidden="true">📝</span>
                      <b>Test</b>
                      <span className="small muted">{lastTest ? `Last: ${Math.round((lastTest.right / lastTest.n) * 100)}%` : 'Marked at the end'}</span>
                    </Slab>
                    <Slab className="fc-mini" sound="pick" disabled={total < 3} onClick={() => start('match')}>
                      <span aria-hidden="true">⚡</span>
                      <b>Match</b>
                      <span className="small muted">{bestTime !== undefined ? `Best: ${(bestTime / 1000).toFixed(1)}s` : 'Against the clock'}</span>
                    </Slab>
                  </div>
                  <div className="fc-know" aria-label="How much of this set you know">
                    <span className="fc-know-bar" aria-hidden="true">
                      <i className="is-known" style={{ flexGrow: know.known }} />
                      <i className="is-learning" style={{ flexGrow: know.learning }} />
                      <i style={{ flexGrow: know.fresh }} />
                    </span>
                    <span className="small">
                      <b>{know.known}</b> known
                    </span>
                    <span className="small">
                      <b>{know.learning}</b> learning
                    </span>
                    <span className="small muted">
                      <b>{know.fresh}</b> not started
                    </span>
                  </div>
                  <PagedList
                    items={deck.cards}
                    rowH={50}
                    keyOf={(c) => c.id}
                    render={(c) => (
                      <div className="fc-cardrow">
                        <button type="button" className="r-row" onClick={() => setOpenDeck(deck.id)}>
                          <span className="r-main">
                            <span className="r-title">{c.f}</span>
                            <span className="r-sub">{c.b}</span>
                          </span>
                        </button>
                        <button type="button" className={cx('fc-star', c.star && 'is-on')} aria-label={c.star ? 'Take the star off' : 'Star this card'} aria-pressed={!!c.star} onClick={() => (sfx('tap'), star(c.id))}>
                          {c.star ? '★' : '☆'}
                        </button>
                      </div>
                    )}
                  />
                </>
              )}
            </div>
          </div>
          <div className="scr-foot fc-foot2">
            <Slab size="lg" onClick={() => setOpenDeck(deck.id)}>
              Add cards
            </Slab>
            <Slab size="lg" onClick={() => setOpts(true)}>
              How you study
            </Slab>
          </div>
        </>
      )}

      {sess && (sess.mode === 'flip' || sess.mode === 'choice') && (
        <Session
          key={sess.items.map((x) => x.card.id).join('') + sess.mode}
          mode={sess.mode}
          items={sess.items}
          pool={Array.from(backs)}
          voice={voice}
          starred={new Set(every.filter((x) => x.card.star).map((x) => x.card.id))}
          onStar={star}
          onGrade={grade}
          onClose={(knew, seen) => {
            track('tool_action', { def: tool.def, kind: 'cards', action: 'session_end', mode: sess.mode, knew, seen });
            setSess(null);
          }}
        />
      )}
      {sess?.mode === 'learn' && (
        <Learn
          key={sess.items.map((x) => x.card.id).join('')}
          items={sess.items}
          pool={Array.from(backs)}
          opt={opt}
          voice={voice}
          onGrade={grade}
          onClose={(knew, seen) => {
            track('tool_action', { def: tool.def, kind: 'cards', action: 'session_end', mode: 'learn', knew, seen });
            setSess(null);
          }}
        />
      )}
      {sess?.mode === 'test' && (
        <Test
          key={sess.items.map((x) => x.card.id).join('')}
          items={sess.items}
          pool={Array.from(backs)}
          opt={opt}
          voice={voice}
          onGrade={grade}
          onClose={(right, n, finished) => {
            track('tool_action', { def: tool.def, kind: 'cards', action: 'session_end', mode: 'test', knew: right, seen: n, finished });
            if (finished) setData((d) => ({ ...d, tests: { ...(d.tests || {}), [scope]: { day: today, right, n } } }));
            setSess(null);
          }}
        />
      )}
      {sess?.mode === 'match' && (
        <Match
          items={sess.items}
          best={bestTime}
          onTime={(ms, pairs) => {
            track('tool_action', { def: tool.def, kind: 'cards', action: 'session_end', mode: 'match', secs: Math.round(ms / 1000), pairs });
            if (pairs === 6) setData((d) => ({ ...d, bests: { ...(d.bests || {}), [scope]: Math.min(ms, d.bests?.[scope] ?? (scope === 'all' ? d.best : undefined) ?? ms) } }));
          }}
          onClose={() => setSess(null)}
        />
      )}

      <Sheet open={testLen} onClose={() => setTestLen(false)} title="Set up your test">
        <div className="t-menu">
          <span className="fc-side">How many questions</span>
          <div className="fc-chips">
            {[...[10, 20, 40].filter((n) => n < total), 0].map((n) => (
              <Slab key={n} className={cx('fc-chip', testN === n && 'is-on')} aria-pressed={testN === n} onClick={() => setOpt({ test: { ...opt.test, n } })}>
                {n || `All ${total}`}
              </Slab>
            ))}
          </div>
          <span className="fc-side">Kinds of question</span>
          {(
            [
              ['pick', '🔘 Pick the answer from four', 'Needs 4 cards'],
              ['tf', '👍 Yes or no', 'Needs 2 cards'],
              ['type', '⌨️ Type the answer', ''],
            ] as [Kind, string, string][]
          ).map(([k, label, needs]) => {
            const can = kindsFor(backs.size).includes(k);
            const on = can && testKinds.includes(k);
            return (
              <Slab
                key={k}
                className="fc-optrow"
                aria-pressed={on}
                disabled={!can}
                onClick={() => {
                  const next = on ? testKinds.filter((x) => x !== k) : [...testKinds, k];
                  if (next.length) setOpt({ test: { ...opt.test, kinds: next } }); // one kind always stays on
                }}
              >
                <span>{label}</span>
                <span className={cx('fc-onoff', on && 'is-on')}>{!can ? needs : on ? 'On' : 'Off'}</span>
              </Slab>
            );
          })}
          <Slab
            tone="acc"
            size="lg"
            sound="pick"
            onClick={() => {
              setTestLen(false);
              start('test', false, testN);
            }}
          >
            Start the test
          </Slab>
        </div>
      </Sheet>

      <Sheet open={opts} onClose={() => setOpts(false)} title="How you study">
        <div className="t-menu">
          {(
            [
              ['side', opt.side === 'f' ? '🔀 You see the front and answer with the back' : '🔀 You see the back and answer with the front', { side: opt.side === 'f' ? 'b' : 'f' }],
              ['pace', pace === 0 ? '📥 New cards a day: no limit' : `📥 New cards a day: ${pace}`, { pace: pace === 0 ? 10 : pace < 20 ? 20 : 0 }],
              ['starred', narrowed ? `⭐ Only your ${plural(stars, 'starred card')}` : stars ? '⭐ Every card, starred or not' : '⭐ Star a card to study only those', stars ? { starred: !narrowed } : null],
              ['type', opt.type ? '⌨️ Typing answers is on' : '⌨️ Typing answers is off: tapping only', { type: !opt.type }],
              ['strict', opt.strict ? '🎯 A missing accent counts as wrong' : '🎯 A missing accent is forgiven', { strict: !opt.strict }],
              ...(canSay() ? [['say', opt.say ? '🔊 Cards are read aloud by themselves' : '🔊 Cards are read aloud when you tap the speaker', { say: !opt.say }]] : []),
              ...(canSay() && tongue ? [['voice', `🗣️ The ${cfg.subject} is on the ${opt.voice === 'f' ? 'front' : 'back'}`, { voice: opt.voice === 'f' ? 'b' : 'f' }]] : []),
            ] as [string, string, Partial<StudyOpt> | null][]
          ).map(([id, label, next]) => (
            <Slab
              key={id}
              className="fc-optrow"
              disabled={!next}
              onClick={() => {
                if (!next) return;
                setOpt(next);
                track('tool_action', { def: tool.def, kind: 'cards', action: 'study_option', option: id });
              }}
            >
              <span>{label}</span>
              {next && <span className="small muted">Change</span>}
            </Slab>
          ))}
        </div>
      </Sheet>

      <DeckSheet
        deck={decks.find((d) => d.id === openDeck) || null}
        first={hello}
        onStar={star}
        onClose={() => {
          setOpenDeck(null);
          setHello(null); // after bringing the first cards in, the set's own page is underneath
        }}
        onChange={(next) => setData((d) => ({ ...d, decks: d.decks.map((x) => (x.id === next.id ? next : x)) }))}
        onRemove={(id) => {
          setData((d) => ({ ...d, decks: d.decks.filter((x) => x.id !== id) }));
          setOpenDeck(null);
          setScope('all');
          toast('Set removed');
        }}
        today={today}
      />
      <NewDeck
        open={newDeck}
        subject={cfg.subject}
        have={decks.map((d) => d.name)}
        onClose={() => setNewDeck(false)}
        onAdd={(name, cards) => {
          const id = uid();
          setData((d) => ({ ...d, decks: [...d.decks, { id, name, cards: cards.map(([f, b]) => ({ id: uid(), f, b, box: 0, due: today, seen: false })) }] }));
          track('tool_action', { def: tool.def, kind: 'cards', action: 'deck_add', ready: cards.length > 0 });
          setNewDeck(false);
          setScope(id); // a new set opens on its own page
          if (!cards.length) setOpenDeck(id);
          else toast('Set added');
        }}
      />
    </>
  );
}

/* ---------- a study session (full screen) ---------- */
function Session({ mode, items, pool, voice, starred, onStar, onGrade, onClose }: { mode: 'flip' | 'choice'; items: Item[]; pool: string[]; voice: Voice; starred: Set<string>; onStar: (id: string) => void; onGrade: (it: Item, knew: boolean) => void; onClose: (knew: number, seen: number) => void }) {
  const [queue, setQueue] = useState<Item[]>(items);
  const [again, setAgain] = useState<Set<string>>(new Set());
  const [knew, setKnew] = useState(0);
  const [seen, setSeen] = useState(0);
  const total = items.length;
  const cur = queue[0];
  const doneCount = total - new Set(queue.map((q) => q.card.id)).size;

  // First answer for a card is the one that counts. A miss comes round once more at the end.
  const answer = (it: Item, ok: boolean) => {
    const repeat = again.has(it.card.id);
    if (!repeat) {
      onGrade(it, ok);
      setSeen((n) => n + 1);
      if (ok) setKnew((n) => n + 1);
    }
    setQueue((q) => {
      const rest = q.slice(1);
      return !ok && !repeat ? [...rest, it] : rest;
    });
    if (!ok && !repeat) setAgain((s) => new Set(s).add(it.card.id));
  };

  useEffect(() => {
    if (!cur && total > 0) {
      sfx('win');
      if (knew === total) confetti();
    }
  }, [cur]); // eslint-disable-line react-hooks/exhaustive-deps

  const bar = (
    <div className="scr-top">
      <IconBtn label="Stop" sound="back" onClick={() => onClose(knew, seen)}>
        <I.close />
      </IconBtn>
      <div className="fc-prog" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneCount}>
        <i style={{ width: `${(doneCount / total) * 100}%` }} />
      </div>
      <span className="small num" style={{ minWidth: 44, textAlign: 'right' }}>
        {Math.min(doneCount + 1, total)} of {total}
      </span>
      {cur && (
        <button type="button" className={cx('fc-star', starred.has(cur.card.id) && 'is-on')} aria-label={starred.has(cur.card.id) ? 'Take the star off' : 'Star this card'} aria-pressed={starred.has(cur.card.id)} onClick={() => (sfx('tap'), onStar(cur.card.id))}>
          {starred.has(cur.card.id) ? '★' : '☆'}
        </button>
      )}
    </div>
  );

  if (!cur)
    return (
      <div className="fc-sess">
        <div className="fc-end">
          <div className="big">
            {knew} of {total}
          </div>
          <p className="h2">{knew === total ? 'You knew every one' : knew >= total / 2 ? 'Most of them stuck' : 'A tough set. They will come back'}</p>
          <p className="muted">The ones you knew come back in a few days. The rest come back today.</p>
        </div>
        <div className="scr-foot">
          <Slab tone="acc" size="lg" onClick={() => onClose(knew, seen)}>
            Done
          </Slab>
        </div>
      </div>
    );

  return (
    <div className="fc-sess">
      {bar}
      {mode === 'flip' ? <Flip key={cur.card.id + queue.length} item={cur} next={queue[1]} voice={voice} onAnswer={(ok) => answer(cur, ok)} /> : <Choice key={cur.card.id + queue.length} item={cur} pool={pool} onAnswer={(ok) => answer(cur, ok)} />}
    </div>
  );
}

function Flip({ item, next, voice, onAnswer }: { item: Item; next?: Item; voice: Voice; onAnswer: (ok: boolean) => void }) {
  const [flipped, setFlipped] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const yesRef = useRef<HTMLSpanElement>(null);
  const noRef = useRef<HTMLSpanElement>(null);
  const drag = useRef<null | { id: number; x0: number; y0: number; dx: number; t0: number; moved: boolean }>(null);
  const leaving = useRef(false);

  const paint = (dx: number, anim: boolean) => {
    const el = cardRef.current;
    if (!el) return;
    el.classList.toggle('is-anim', anim);
    el.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 22}deg)` : '';
    if (yesRef.current) yesRef.current.style.opacity = String(Math.max(0, Math.min(1, dx / 90)));
    if (noRef.current) noRef.current.style.opacity = String(Math.max(0, Math.min(1, -dx / 90)));
  };
  // A half-finished swipe is always cleared, so swiping can never get stuck
  // (for example after switching apps mid-drag).
  const reset = () => {
    if (leaving.current) return;
    drag.current = null;
    paint(0, true);
  };
  useEffect(() => {
    const onHide = () => reset();
    window.addEventListener('blur', onHide);
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('blur', onHide);
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = (ok: boolean) => {
    if (leaving.current) return;
    leaving.current = true;
    drag.current = null;
    sfx(ok ? 'good' : 'tap');
    const w = cardRef.current?.offsetWidth || 320;
    paint((ok ? 1 : -1) * (w + 80), true);
    window.setTimeout(() => onAnswer(ok), 200);
  };

  const long = (flipped ? item.card.b : item.card.f).length > 60;
  return (
    <>
      <div
        className="fc-stage"
        onPointerDown={(e) => {
          if (leaving.current) return;
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          // A new touch always replaces a leftover one.
          drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, t0: e.timeStamp, moved: false };
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* some browsers refuse capture: dragging still works inside the stage */
          }
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          d.dx = e.clientX - d.x0;
          if (Math.abs(d.dx) > 8 || Math.abs(e.clientY - d.y0) > 8) d.moved = true;
          if (d.moved) paint(d.dx, false);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          drag.current = null;
          const w = e.currentTarget.offsetWidth;
          const fast = Math.abs(d.dx) / Math.max(1, e.timeStamp - d.t0) > 0.5 && Math.abs(d.dx) > 30;
          if (!d.moved) {
            sfx('tap');
            setFlipped((f) => !f);
            paint(0, true);
          } else if (Math.abs(d.dx) > Math.min(110, w * 0.3) || fast) commit(d.dx > 0);
          else paint(0, true);
        }}
        onPointerCancel={reset}
        onLostPointerCapture={() => {
          if (drag.current) reset();
        }}
      >
        {next && (
          <div className="fc-card is-under" aria-hidden="true">
            <span className="fc-card-tx">{next.card.f}</span>
          </div>
        )}
        <div className="fc-card" ref={cardRef} role="button" tabIndex={0} aria-label={flipped ? `Answer: ${item.card.b}` : `Card: ${item.card.f}. Tap to see the answer`} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setFlipped((f) => !f)}>
          <span className="fc-stamp yes" ref={yesRef} aria-hidden="true">
            Knew it
          </span>
          <span className="fc-stamp no" ref={noRef} aria-hidden="true">
            Not yet
          </span>
          <span className="fc-side">{flipped ? 'Answer' : 'Tap to flip'}</span>
          <span className={cx('fc-card-tx', long && 'is-long')}>{flipped ? item.card.b : item.card.f}</span>
        </div>
      </div>
      {/* The speaker sits outside the card, so a tap on it can never start a swipe. It reads the side that is showing. */}
      <div className="fc-hearrow">
        <Hear text={flipped ? item.card.b : item.card.f} lang={flipped ? voice.b : voice.f} auto={voice.auto} id={item.card.id + (flipped ? 'b' : 'f')} />
      </div>
      <div className="fc-ctl">
        <Slab size="lg" sound="none" onClick={() => commit(false)}>
          Not yet
        </Slab>
        <Slab size="lg" tone="acc" sound="none" onClick={() => commit(true)}>
          Knew it
        </Slab>
      </div>
    </>
  );
}

function Choice({ item, pool, onAnswer }: { item: Item; pool: string[]; onAnswer: (ok: boolean) => void }) {
  const opts = useMemo(() => shuffle([item.card.b, ...shuffle(pool.filter((b) => b !== item.card.b)).slice(0, 3)]), [item.card.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [picked, setPicked] = useState<string | null>(null);
  const right = picked === item.card.b;
  return (
    <>
      <div className="fc-prompt">
        <span className="fc-side">Which one matches?</span>
        <span className={cx('fc-card-tx', item.card.f.length > 60 && 'is-long')}>{item.card.f}</span>
      </div>
      <div className="fc-opts">
        {opts.map((o) => (
          <button
            key={o}
            type="button"
            className={cx('k-slab fc-opt', picked && o === item.card.b && 'is-right', picked === o && o !== item.card.b && 'is-wrong')}
            disabled={!!picked && o !== picked && o !== item.card.b}
            onClick={() => {
              if (picked) return;
              setPicked(o);
              sfx(o === item.card.b ? 'good' : 'bad');
            }}
          >
            <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: o.length > 44 ? 13.5 : undefined, lineHeight: 1.2 }}>{o}</span>
          </button>
        ))}
        <Slab tone="acc" size="lg" sound="tap" disabled={!picked} onClick={() => onAnswer(right)}>
          {!picked ? 'Pick one' : right ? 'Right. Next' : 'Got it. Next'}
        </Slab>
      </div>
    </>
  );
}

/* ---------- managing decks ---------- */
function DeckSheet({ deck, first, onStar, onClose, onChange, onRemove, today }: { deck: Deck | null; first: 'paste' | 'type' | null; onStar: (id: string) => void; onClose: () => void; onChange: (d: Deck) => void; onRemove: (id: string) => void; today: string }) {
  const [adding, setAdding] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [edit, setEdit] = useState<Card | null>(null);
  const [f, setF] = useState('');
  const [b, setB] = useState('');
  const [sure, setSure] = useState(false);
  useEffect(() => {
    setSure(false);
    if (!deck) return;
    if (first === 'paste') setPasting(true);
    if (first === 'type') {
      setEdit(null);
      setAdding(true);
    }
  }, [deck?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!deck) return null;
  const blank = (front: string, back: string): Card => ({ id: uid(), f: front, b: back, box: 0, due: today, seen: false });
  const openAdd = (c: Card | null) => {
    setEdit(c);
    setF(c?.f || '');
    setB(c?.b || '');
    setAdding(true);
  };
  const save = () => {
    const front = f.trim();
    const back = b.trim();
    if (!front || !back) return;
    if (edit) {
      onChange({ ...deck, cards: deck.cards.map((c) => (c.id === edit.id ? { ...c, f: front, b: back } : c)) });
      setAdding(false);
    } else {
      onChange({ ...deck, cards: [...deck.cards, blank(front, back)] });
      setF('');
      setB('');
      toast('Added. Keep going or close.');
    }
    sfx('good');
  };
  return (
    <>
      <Sheet open onClose={onClose} title={deck.name} full>
        <div className="row">
          <Slab wide tone="acc" onClick={() => openAdd(null)}>
            Add a card
          </Slab>
          <Slab wide onClick={() => setPasting(true)}>
            Paste a list
          </Slab>
        </div>
        <PagedList
          items={deck.cards}
          rowH={52}
          keyOf={(c) => c.id}
          empty="No cards yet. Add one, or paste a list from your notes."
          render={(c) => (
            <div className="fc-cardrow">
              <button type="button" className="r-row" onClick={() => openAdd(c)}>
                <span className="r-main">
                  <span className="r-title">{c.f}</span>
                  <span className="r-sub">{c.b}</span>
                </span>
              </button>
              <button type="button" className={cx('fc-star', c.star && 'is-on')} aria-label={c.star ? 'Take the star off' : 'Star this card'} aria-pressed={!!c.star} onClick={() => (sfx('tap'), onStar(c.id))}>
                {c.star ? '★' : '☆'}
              </button>
            </div>
          )}
        />
        <Slab tone="flat" size="sm" sound="back" onClick={() => (sure ? onRemove(deck.id) : setSure(true))}>
          {sure ? `Tap again to remove ${plural(deck.cards.length, 'card')}` : 'Remove this set'}
        </Slab>
      </Sheet>
      <Sheet open={adding} onClose={() => setAdding(false)} title={edit ? 'Change the card' : 'New card'} top>
        <input className="k-input" autoFocus value={f} maxLength={200} placeholder="Front: the question or word" onChange={(e) => setF(e.target.value)} aria-label="Front" />
        <input className="k-input" value={b} maxLength={300} placeholder="Back: the answer" enterKeyHint="done" onChange={(e) => setB(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} aria-label="Back" />
        <div className="row">
          {edit && (
            <Slab
              wide
              sound="back"
              onClick={() => {
                onChange({ ...deck, cards: deck.cards.filter((c) => c.id !== edit.id) });
                setAdding(false);
                toast('Card removed');
              }}
            >
              Remove
            </Slab>
          )}
          <Slab wide tone="acc" sound="none" disabled={!f.trim() || !b.trim()} onClick={save}>
            {edit ? 'Save' : 'Add'}
          </Slab>
        </div>
      </Sheet>
      <TextSheet
        open={pasting}
        onClose={() => setPasting(false)}
        onSave={(text) => {
          const pairs = parseList(text);
          if (!pairs.length) {
            toast('No cards found. Put a dash between the two sides.');
            return;
          }
          onChange({ ...deck, cards: [...deck.cards, ...pairs.map(([x, y]) => blank(x, y))] });
          setPasting(false);
          sfx('good');
          toast(`${plural(pairs.length, 'card')} added`);
        }}
        title="Paste a list"
        placeholder={'One card per line, like:\nbonjour - hello\nmerci - thank you'}
        note="From Quizlet: open the set, tap the three dots, Export, then Copy text, and paste it here. From anywhere else: one card a line, with a dash or a comma between the two sides."
        maxLength={12000}
        multiline
        cta="Add these"
      />
    </>
  );
}

function NewDeck({ open, subject, have, onClose, onAdd }: { open: boolean; subject: string; have: string[]; onClose: () => void; onAdd: (name: string, cards: [string, string][]) => void }) {
  const [naming, setNaming] = useState(false);
  const mine = DECKS.filter((d) => d.subject.toLowerCase() === subject.toLowerCase());
  const rest = DECKS.filter((d) => d.subject.toLowerCase() !== subject.toLowerCase());
  const list = [...mine, ...rest].filter((d) => !have.includes(d.name) || d.subject.toLowerCase() !== subject.toLowerCase());
  const row = (d: (typeof DECKS)[number]): ReactNode => (
    <button type="button" className="r-row" onClick={() => onAdd(d.subject.toLowerCase() === subject.toLowerCase() ? d.name : `${d.subject}: ${d.name}`, d.cards)}>
      <span className="r-main">
        <span className="r-title">{d.name}</span>
        <span className="r-sub">
          {d.subject}, {d.cards.length} cards
        </span>
      </span>
      <I.plus />
    </button>
  );
  return (
    <>
      <Sheet open={open && !naming} onClose={onClose} title="New set" full>
        <Slab tone="acc" onClick={() => setNaming(true)}>
          A set of my own
        </Slab>
        <p className="small muted">Or start from a ready-made one:</p>
        <PagedList items={list} rowH={52} keyOf={(d) => d.id} render={row} empty="You have them all." />
      </Sheet>
      <TextSheet
        open={open && naming}
        onClose={() => setNaming(false)}
        onSave={(name) => {
          setNaming(false);
          onAdd(name, []);
        }}
        title="Name the set"
        placeholder="For example: Chapter 4"
        maxLength={30}
        cta="Make it"
      />
    </>
  );
}
