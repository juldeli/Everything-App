// The log: a tool made of blocks. Its recipe says what you record each time (fields)
// and what it shows you (views), so two logs can look and feel nothing alike:
// a sleep log leads with an average and a trend, a "who did it" log leads with the
// days since the last one and a table of names.
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { type Calc, type Entry, type Field, type Val, type View, calc, monthDots, series, show, showVal, summary, topBy } from '../lib/logcalc';
import { type MoState, momentum, sameMo } from '../lib/momentum';
import { NudgeCard } from '../lib/nudge';
import { sfx } from '../lib/sound';
import { useData } from '../lib/tools';
import { track } from '../lib/track';
import { cx, dayKey, dayLabel, fmt, monthLabel, timeLabel, uid } from '../lib/util';
import type { LogCfg, Tool } from '../recipe/types';
import { I, Keypad, Momentum, PagedList, Ring, Sheet, Slab, Tabs, TextSheet, confetti, toast } from '../ui/kit';

type Data = { entries: Entry[]; extra: Record<string, string[]>; mo?: MoState; nudged?: boolean };
const D0: Data = { entries: [], extra: {} };
type Panel = Extract<View, { v: 'top' | 'trend' | 'dots' }>;
type Hero = Extract<View, { v: 'big' | 'ring' }>;

const cap = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);
const figure = (s: { n: string; unit: string; pre?: boolean }): string => (s.pre ? `${s.unit}${s.n}` : s.unit ? `${s.n} ${s.unit}` : s.n);
/** A bar's own label has to be tiny: "7.5h", "12", "£40". */
function short(value: number, field?: Field): string {
  if (field?.t === 'mins') return value >= 60 ? `${fmt(value / 60, 1)}h` : `${Math.round(value)}m`;
  if (field?.t === 'num' && field.pre) return `${field.unit}${fmt(value, value < 100 ? field.dp : 0)}`;
  return fmt(value, Number.isInteger(value) ? 0 : 1);
}

export function Log({ tool, cfg }: { tool: Tool; cfg: LogCfg }) {
  const [data, setData] = useData<Data>(tool.id, D0);
  const entries = data.entries || D0.entries;
  const extra = data.extra || D0.extra;
  const [tab, setTab] = useState('home');
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<Entry | null>(null);
  const [sure, setSure] = useState(false);
  const [page, setPage] = useState(0);
  const today = dayKey();
  const fieldOf = (id?: string): Field | undefined => cfg.fields.find((f) => f.id === id);

  const days = useMemo(() => Array.from(new Set(entries.map((e) => e.day))), [entries]);
  const mo = useMemo(() => momentum(data.mo, { good: (d) => days.includes(d), due: () => true, first: dayKey(new Date(tool.made)), goodDays: days }, today), [data.mo, days, tool.made, today]);
  useEffect(() => {
    if (!sameMo(data.mo, mo.state)) setData((d) => ({ ...d, mo: mo.state }));
  }, [data.mo, mo.state, setData]);

  const hero: Hero = (cfg.views.find((v) => v.v === 'big' || v.v === 'ring') as Hero | undefined) || { v: 'big', label: `${cfg.nouns} this week`, calc: { fn: 'count' }, span: 'week' };
  const tiles = cfg.views.filter((v): v is Extract<View, { v: 'tile' }> => v.v === 'tile').slice(0, 3);
  const found = cfg.views.filter((v): v is Panel => v.v === 'top' || v.v === 'trend' || v.v === 'dots');
  const panels: Panel[] = found.length ? found : [{ v: 'trend', label: `${cap(cfg.nouns)} each day`, calc: { fn: 'count' }, by: 'day' }];

  const heroValue = (list: Entry[]): number => calc(list, hero.calc, hero.span, today) || 0;

  const save = (v: Record<string, Val>) => {
    const e: Entry = { id: uid(), t: Date.now(), day: dayKey(), v };
    const next = [e, ...entries].slice(0, 5000);
    const first = entries.length === 0;
    const hitNow = hero.v === 'ring' && hero.dir === 'reach' && heroValue(entries) < hero.goal && heroValue(next) >= hero.goal;
    setData((d) => ({ ...d, entries: [e, ...(d.entries || [])].slice(0, 5000) }));
    setAdding(false);
    track('tool_action', { def: tool.def, kind: 'log', action: 'add', n: next.length });
    if (first || hitNow) {
      sfx('win');
      confetti();
      toast(hitNow ? 'Target reached' : 'First one logged');
    } else {
      sfx('good');
      toast('Logged');
    }
  };

  const addOption = (fieldId: string, name: string) =>
    setData((d) => {
      const cur = (d.extra || {})[fieldId] || [];
      return cur.includes(name) ? d : { ...d, extra: { ...(d.extra || {}), [fieldId]: [...cur, name].slice(-40) } };
    });

  const remove = (id: string) => {
    setData((d) => ({ ...d, entries: (d.entries || []).filter((e) => e.id !== id) }));
    setOpen(null);
    track('tool_action', { def: tool.def, kind: 'log', action: 'delete' });
    toast('Removed');
  };

  const nudge = !data.nudged && cfg.nudge !== 'none' ? <NudgeCard title={tool.name} at={cfg.nudge} def={tool.def} onDone={() => setData((d) => ({ ...d, nudged: true }))} /> : null;
  const p = Math.min(page, panels.length - 1);

  return (
    <>
      {tab === 'home' && (
        <>
          <div className="scr-body lg-home">
            <HeroBlock view={hero} entries={entries} field={fieldOf(hero.calc.f)} today={today} empty={entries.length === 0} nouns={cfg.nouns}>
              <Momentum style={cfg.mo} view={mo} />
            </HeroBlock>
            {tiles.length > 0 && (
              <div className="lg-tiles">
                {tiles.map((t, i) => {
                  const value = calc(entries, t.calc, t.span, today);
                  const s = show(value, t.calc, fieldOf(t.calc.f));
                  return (
                    <div className="lg-tile" key={i}>
                      {/* The number at full size and its unit small, so a long unit ("pages", "km/week") never cuts the number off. */}
                      <b className={cx(value === null && 'is-none')}>
                        {s.pre || !s.unit ? (
                          figure(s)
                        ) : (
                          <>
                            {s.n} <i>{s.unit}</i>
                          </>
                        )}
                      </b>
                      <span>{t.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
            <PanelBlock view={panels[0]} entries={entries} cfg={cfg} extra={extra} today={today} rows={3} />
            {nudge}
          </div>
          <div className="scr-foot">
            <Slab tone="acc" size="lg" onClick={() => setAdding(true)}>
              {cfg.add}
            </Slab>
          </div>
        </>
      )}

      {tab === 'charts' && (
        <div className="scr-body lg-home">
          <PanelBlock view={panels[p]} entries={entries} cfg={cfg} extra={extra} today={today} rows={7} />
          {panels.length > 1 && (
            <div className="k-pager">
              <button type="button" aria-label="Previous chart" disabled={p === 0} onClick={() => setPage(p - 1)}>
                <I.back />
              </button>
              <span className="num">
                {p + 1} of {panels.length}
              </span>
              <button type="button" aria-label="Next chart" disabled={p >= panels.length - 1} onClick={() => setPage(p + 1)}>
                <I.next />
              </button>
            </div>
          )}
          <div style={{ height: 10, flex: 'none' }} />
        </div>
      )}

      {tab === 'history' && (
        <div className="scr-body">
          <PagedList
            items={entries}
            rowH={58}
            keyOf={(e) => e.id}
            empty={`No ${cfg.nouns} yet. They list here, newest first.`}
            render={(e) => {
              const s = summary(e, cfg.fields);
              return (
                <button
                  type="button"
                  className="r-row"
                  onClick={() => {
                    setSure(false);
                    setOpen(e);
                  }}
                >
                  <span className="r-main">
                    <span className="r-title">{s.title}</span>
                    <span className="r-sub">
                      {dayLabel(e.day, today)}, {timeLabel(e.t)}
                      {s.rest ? ` · ${s.rest}` : ''}
                    </span>
                  </span>
                  <I.next />
                </button>
              );
            }}
          />
          <div style={{ height: 8, flex: 'none' }} />
        </div>
      )}

      <Tabs
        tabs={[
          { id: 'home', label: 'Overview', emoji: tool.look.emoji },
          { id: 'charts', label: 'Insights', emoji: '📊' },
          { id: 'history', label: 'History', emoji: '🗂️' },
        ]}
        value={tab}
        onChange={(id) => {
          setTab(id);
          track('tool_tab', { def: tool.def, tab: id });
        }}
      />

      {adding && <AddFlow cfg={cfg} entries={entries} extra={extra} onSave={save} onCancel={() => setAdding(false)} onAddOption={addOption} />}

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? `${dayLabel(open.day, today)}, ${timeLabel(open.t)}` : ''}>
        {open && (
          <>
            <div>
              {cfg.fields.map((f) => {
                const text = showVal(open.v[f.id], f);
                return text ? (
                  <div className="lg-kv" key={f.id}>
                    <span>{f.label}</span>
                    <b>{text}</b>
                  </div>
                ) : null;
              })}
            </div>
            <Slab size="lg" sound="back" onClick={() => (sure ? remove(open.id) : setSure(true))}>
              {sure ? 'Tap again to remove it' : '🗑️ Remove this one'}
            </Slab>
          </>
        )}
      </Sheet>
    </>
  );
}

/* ---------- the headline ---------- */
function HeroBlock({ view, entries, field, today, empty, nouns, children }: { view: Hero; entries: Entry[]; field?: Field; today: string; empty: boolean; nouns: string; children?: ReactNode }) {
  const value = calc(entries, view.calc, view.span, today);
  const s = show(value, view.calc, field);
  if (view.v === 'ring') {
    const val = value || 0;
    const gap = Math.abs(view.goal - val);
    const gapText = figure(show(gap, view.calc, field));
    const line = view.dir === 'reach' ? (val >= view.goal ? 'Target reached' : `${gapText} to go`) : val > view.goal ? `${gapText} over` : `${gapText} left`;
    return (
      <div className="lg-hero">
        <Ring value={val} max={view.goal} size={108} stroke={12} state={view.dir === 'under' ? (val > view.goal ? 'over' : null) : val >= view.goal ? 'hit' : null}>
          <span className="lg-ring-n num">{figure(s)}</span>
        </Ring>
        <div className="lg-hero-tx">
          <span className="h2">{view.label}</span>
          <span className="lg-hero-label muted">{line}</span>
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className="lg-hero">
      <div className="lg-hero-tx">
        <div className={cx('lg-hero-n', value === null && 'is-none')}>
          {s.pre && <span className="unit">{s.unit}</span>}
          <span className="big">{s.n}</span>
          {!s.pre && s.unit && <span className="unit">{s.unit}</span>}
        </div>
        <span className="lg-hero-label">{view.label}</span>
        {empty && <span className="small muted">No {nouns} logged yet.</span>}
      </div>
      {children}
    </div>
  );
}

/* ---------- one chart or table ---------- */
function PanelBlock({ view, entries, cfg, extra, today, rows }: { view: Panel; entries: Entry[]; cfg: LogCfg; extra: Record<string, string[]>; today: string; rows: number }) {
  let body: ReactNode;
  if (view.v === 'top') {
    const field = cfg.fields.find((f) => f.id === view.by);
    const totalOf = view.f ? cfg.fields.find((f) => f.id === view.f) : undefined;
    const list = topBy(entries, view.by, view.span, today, totalOf?.id);
    // Before anything is logged, show the answers it will count, so the block already means something.
    const names = field?.t === 'pick' ? [...field.opts, ...(extra[field.id] || [])] : field?.t === 'yes' ? ['Yes', 'No'] : [];
    const shown = list.length ? list.slice(0, rows) : names.slice(0, rows).map((key) => ({ key, n: 0 }));
    const max = Math.max(1, ...shown.map((x) => x.n));
    body = shown.length ? (
      <div className="lg-top">
        {shown.map((x) => (
          <div className="lg-top-row" key={x.key}>
            <span className="clip">{x.key}</span>
            <span className="lg-top-bar">
              <i style={{ width: `${(x.n / max) * 100}%` }} />
            </span>
            <b className="num">{totalOf ? showVal(x.n, totalOf) : x.n}</b>
          </div>
        ))}
      </div>
    ) : (
      <div className="lg-hint">The names you add show here, most often first.</div>
    );
  } else if (view.v === 'trend') {
    const field = cfg.fields.find((f) => f.id === view.calc.f);
    const bars = series(entries, view.calc as Calc, view.by, today);
    const max = Math.max(...bars.map((b) => b.value), 0.0001);
    body = (
      <div className="lg-chart" aria-hidden="true">
        {bars.map((b) => (
          <div key={b.key} className={cx('lg-bar', b.value > 0 && 'has', b.now && 'is-now')}>
            {b.value > 0 && <b>{short(b.value, field)}</b>}
            <i style={{ height: `${Math.max(4, (b.value / max) * 100)}%` }} />
            <span>{b.label}</span>
          </div>
        ))}
      </div>
    );
  } else {
    const cells = monthDots(entries, today);
    body = (
      <div className="lg-dots" aria-hidden="true">
        {cells.map((c) => (
          <span key={c.key} className={cx('lg-dot', c.on && 'is-on', c.out && 'is-out', c.today && 'is-today')}>
            {c.day}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="lg-panel">
      <div className="lg-panel-h">
        <span className="clip">{view.label}</span>
        <span className="muted">{view.v === 'dots' ? monthLabel(today) : view.v === 'trend' ? (view.by === 'day' ? 'Last 7 days' : 'Last 8 weeks') : view.span === 'all' ? 'All time' : view.span === 'day' ? 'Today' : `This ${view.span}`}</span>
      </div>
      {body}
    </div>
  );
}

/* ---------- logging one: a question per field, a tap each ---------- */
function AddFlow({ cfg, entries, extra, onSave, onCancel, onAddOption }: { cfg: LogCfg; entries: Entry[]; extra: Record<string, string[]>; onSave: (v: Record<string, Val>) => void; onCancel: () => void; onAddOption: (fieldId: string, name: string) => void }) {
  const [i, setI] = useState(0);
  const [v, setV] = useState<Record<string, Val>>({});
  const [typing, setTyping] = useState<null | 'opt' | 'text'>(null);
  const [num, setNum] = useState('');
  const [mins, setMins] = useState(30);
  const total = cfg.fields.length;
  const f = cfg.fields[Math.min(i, total - 1)];
  const lastStep = i >= total - 1;

  // Start a time field where the person left off last time.
  useEffect(() => {
    if (f.t !== 'mins') return;
    const mine = v[f.id];
    const before = entries.find((e) => typeof e.v[f.id] === 'number')?.v[f.id];
    setMins(typeof mine === 'number' ? mine : typeof before === 'number' ? before : f.quick[0] || 30);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = (val?: Val) => {
    const nv = val === undefined ? v : { ...v, [f.id]: val };
    setV(nv);
    setNum('');
    if (lastStep) return onSave(nv);
    setI(i + 1);
  };

  const options = useMemo(() => {
    if (f.t !== 'pick') return [];
    const all = [...f.opts, ...(extra[f.id] || []).filter((x) => !f.opts.includes(x))];
    const used = new Map<string, number>();
    for (const e of entries) {
      const x = e.v[f.id];
      if (typeof x === 'string') used.set(x, (used.get(x) || 0) + 1);
    }
    // The recipe's own answers keep their order; ones the person added go most-used first.
    const own = all.slice(0, f.opts.length);
    const added = all.slice(f.opts.length).sort((a, b) => (used.get(b) || 0) - (used.get(a) || 0));
    return [...own, ...added].slice(0, f.more ? 9 : 10);
  }, [f, extra, entries]);

  const step = f.t === 'mins' ? (f.quick.some((q) => q >= 240) ? 30 : f.quick.length && f.quick.every((q) => q <= 60) ? 5 : 15) : 0;
  const minsText = (m: number): string => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}`);

  return (
    <>
      <Sheet open onClose={onCancel} title={f.label}>
        {total > 1 && (
          <div className="lg-prog" aria-label={`Step ${i + 1} of ${total}`}>
            {cfg.fields.map((x, k) => (
              <i key={x.id} className={cx(k <= i && 'is-on')} />
            ))}
          </div>
        )}

        {f.t === 'pick' && (
          <div className="lg-opts">
            {options.map((o) => (
              <Slab key={o} className="lg-opt" sound="pick" onClick={() => next(o)}>
                {o}
              </Slab>
            ))}
            {f.more && (
              <Slab tone="dashed" className="lg-opt" onClick={() => setTyping('opt')}>
                ＋ Add your own
              </Slab>
            )}
            {options.length === 0 && <p className="small muted lg-opts-hint">Add one now. After that it is one tap.</p>}
          </div>
        )}

        {f.t === 'yes' && (
          <div className="lg-opts">
            <Slab className="lg-opt" sound="pick" onClick={() => next(true)}>
              Yes
            </Slab>
            <Slab className="lg-opt" sound="pick" onClick={() => next(false)}>
              No
            </Slab>
          </div>
        )}

        {f.t === 'rate' && (
          <>
            <div className="lg-rate" style={{ gridTemplateColumns: `repeat(${f.max === 10 ? 5 : f.max}, 1fr)` }}>
              {Array.from({ length: f.max }, (_, k) => (
                <Slab key={k} sound="pick" onClick={() => next(k + 1)}>
                  {k + 1}
                </Slab>
              ))}
            </div>
            <div className="lg-ends">
              <span>1 = {f.low}</span>
              <span>
                {f.max} = {f.high}
              </span>
            </div>
          </>
        )}

        {f.t === 'num' && (
          <>
            {f.quick.length > 0 && (
              <div className="tr-quick">
                {f.quick.map((q) => (
                  <Slab key={q} size="sm" sound="pick" onClick={() => next(q)}>
                    {f.pre ? f.unit : ''}
                    {fmt(q, f.dp)}
                    {!f.pre && f.unit ? ` ${f.unit}` : ''}
                  </Slab>
                ))}
              </div>
            )}
            <div className="k-keys-out">
              {f.pre && <span className="unit">{f.unit}</span>}
              <span className="big">{num || '0'}</span>
              {!f.pre && f.unit && <span className="unit">{f.unit}</span>}
            </div>
            <Keypad value={num} onChange={setNum} dp={f.dp} />
            <Slab tone="acc" size="lg" sound="pick" disabled={!(parseFloat(num) > 0)} onClick={() => next(parseFloat(num))}>
              {lastStep ? 'Save' : 'Next'}
            </Slab>
          </>
        )}

        {f.t === 'mins' && (
          <>
            <div className="lg-step">
              <Slab className="k-icon" aria-label="Less" onClick={() => setMins((m) => Math.max(step, m - step))}>
                −
              </Slab>
              <span className="big">{minsText(mins)}</span>
              <Slab className="k-icon" aria-label="More" onClick={() => setMins((m) => Math.min(1440, m + step))}>
                +
              </Slab>
            </div>
            {f.quick.length > 0 && (
              <div className="k-chips" style={{ justifyContent: 'center' }}>
                {f.quick.map((q) => (
                  <button key={q} type="button" className={cx('k-chip', q === mins && 'is-on')} onClick={() => setMins(q)}>
                    {minsText(q)}
                  </button>
                ))}
              </div>
            )}
            <Slab tone="acc" size="lg" sound="pick" onClick={() => next(mins)}>
              {lastStep ? 'Save' : 'Next'}
            </Slab>
          </>
        )}

        {f.t === 'text' && (
          <Slab size="lg" onClick={() => setTyping('text')}>
            ✏️ Write a few words
          </Slab>
        )}

        {(i > 0 || f.skip) && (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            {i > 0 ? (
              <Slab tone="flat" size="sm" sound="back" onClick={() => setI(i - 1)}>
                Back
              </Slab>
            ) : (
              <span />
            )}
            {f.skip && (
              <Slab tone="flat" size="sm" onClick={() => next()}>
                {lastStep ? 'Skip and save' : 'Skip'}
              </Slab>
            )}
          </div>
        )}
      </Sheet>

      <TextSheet
        open={typing === 'opt'}
        onClose={() => setTyping(null)}
        onSave={(t) => {
          const name = t.slice(0, 22);
          onAddOption(f.id, name);
          setTyping(null);
          next(name);
        }}
        title={f.label}
        placeholder="A name or a word"
        maxLength={22}
        cta="Add"
      />
      <TextSheet
        open={typing === 'text'}
        onClose={() => setTyping(null)}
        onSave={(t) => {
          setTyping(null);
          next(t);
        }}
        title={f.label}
        placeholder={f.t === 'text' ? f.ph : ''}
        maxLength={120}
        cta={lastStep ? 'Save' : 'Next'}
      />
    </>
  );
}
