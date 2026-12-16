// The log: a tool made of blocks. Its recipe says what you record each time (fields)
// and what it shows you (views), so two logs can look and feel nothing alike:
// a sleep log leads with an average and a trend, a "who did it" log leads with the
// days since the last one and a table of names.
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { type Calc, type Entry, type Field, type Val, type View, away, byDate, calc, clock, isDay, matches, monthDots, series, show, showVal, summary, topBy } from '../lib/logcalc';
import { type MoState, momentum, sameMo } from '../lib/momentum';
import { NudgeCard } from '../lib/nudge';
import { sfx } from '../lib/sound';
import { useData } from '../lib/tools';
import { track } from '../lib/track';
import { addDays, cx, dayKey, dayLabel, fmt, monthLabel, timeLabel, uid } from '../lib/util';
import type { LogCfg, Tool } from '../recipe/types';
import { I, IconBtn, Keypad, Momentum, PagedList, Ring, Sheet, Slab, Tabs, TextSheet, confetti, toast } from '../ui/kit';

type Data = { entries: Entry[]; extra: Record<string, string[]>; mo?: MoState; nudged?: boolean };
const D0: Data = { entries: [], extra: {} };
type Panel = Extract<View, { v: 'top' | 'trend' | 'dots' | 'list' }>;
type Hero = Extract<View, { v: 'big' | 'ring' }>;

const cap = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);
const figure = (s: { n: string; unit: string; pre?: boolean }): string => (s.pre ? `${s.unit}${s.n}` : s.unit === '%' ? `${s.n}%` : s.unit ? `${s.n} ${s.unit}` : s.n);
/** A bar's own label has to be tiny: "7.5h", "12", "£40", "−£15". */
function short(value: number, field?: Field): string {
  const minus = value < 0 ? '−' : '';
  const v = Math.abs(value);
  if (field?.t === 'mins') return field.exact ? clock(v) : v >= 60 ? `${fmt(v / 60, 1)}h` : `${Math.round(v)}m`;
  if (field?.t === 'num' && field.pre) return `${minus}${field.unit}${fmt(v, v < 100 ? field.dp : 0)}`;
  return minus + fmt(v, Number.isInteger(v) ? 0 : 1);
}
const two = (n: number): string => String(n).padStart(2, '0');
/** Digits typed for an exact time fill from the right, like a microwave: 2437 is 24:37, 10000 is 1:00:00. */
function typedClock(digits: string): { text: string; mins: number; ok: boolean } {
  const d = digits.padStart(3, '0');
  const sec = Number(d.slice(-2));
  const min = Number(d.slice(-4, -2) || '0');
  const hrs = Number(d.slice(0, -4) || '0');
  const mins = hrs * 60 + min + sec / 60;
  return { text: hrs ? `${hrs}:${two(min)}:${two(sec)}` : `${min}:${two(sec)}`, mins, ok: digits.length > 0 && mins > 0 && sec < 60 && (hrs === 0 || min < 60) && mins <= 1440 };
}
/** The digits that would type this time, for changing one already logged. */
function clockDigits(mins: number): string {
  const total = Math.round(mins * 60);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  return String(Number(`${h || ''}${h ? two(m) : m}${two(total % 60)}`));
}

export function Log({ tool, cfg }: { tool: Tool; cfg: LogCfg }) {
  const [data, setData] = useData<Data>(tool.id, D0);
  const entries = data.entries || D0.entries;
  const extra = data.extra || D0.extra;
  const [tab, setTab] = useState('home');
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [fix, setFix] = useState<Field | null>(null); // the one answer of the open entry that is being changed
  const [sure, setSure] = useState(false);
  const [when, setWhen] = useState(false); // choosing another day for the open entry
  const [pick, setPick] = useState(''); // a day chosen in the date box, waiting for "Move it"
  const [page, setPage] = useState(0);
  const today = dayKey();
  const fieldOf = (id?: string): Field | undefined => cfg.fields.find((f) => f.id === id);
  const open = (openId && entries.find((e) => e.id === openId)) || null;
  const show1 = (id: string) => {
    setSure(false);
    setFix(null);
    setWhen(false);
    setPick('');
    setOpenId(id);
  };
  // When it happened, in words. The time of day is only known for an entry that still sits on the
  // day it was logged.
  const whenOf = (e: Entry): string => dayLabel(e.day, today) + (dayKey(new Date(e.t)) === e.day ? `, ${timeLabel(e.t)}` : '');

  const days = useMemo(() => Array.from(new Set(entries.map((e) => e.day))), [entries]);
  const mo = useMemo(() => momentum(data.mo, { good: (d) => days.includes(d), due: () => true, first: dayKey(new Date(tool.made)), goodDays: days }, today), [data.mo, days, tool.made, today]);
  useEffect(() => {
    if (!sameMo(data.mo, mo.state)) setData((d) => ({ ...d, mo: mo.state }));
  }, [data.mo, mo.state, setData]);

  const hero: Hero = (cfg.views.find((v) => v.v === 'big' || v.v === 'ring') as Hero | undefined) || { v: 'big', label: `${cfg.nouns} this week`, calc: { fn: 'count' }, span: 'week' };
  const tiles = cfg.views.filter((v): v is Extract<View, { v: 'tile' }> => v.v === 'tile').slice(0, 3);
  const found = cfg.views.filter((v): v is Panel => v.v === 'top' || v.v === 'trend' || v.v === 'dots' || v.v === 'list');
  const panels: Panel[] = found.length ? found : [{ v: 'trend', label: `${cap(cfg.nouns)} each day`, calc: { fn: 'count' }, by: 'day' }];

  // "Per" a length of time means per hour (pounds per hour), and times are kept in minutes.
  const perH = (c: Calc): boolean => fieldOf(c.per)?.t === 'mins';
  const born = dayKey(new Date(tool.made));
  const heroValue = (list: Entry[]): number => calc(list, hero.calc, hero.span, today, perH(hero.calc), born) || 0;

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

  // An entry can be changed after it is added: that is what lets a log be a list (a book moves from
  // "To read" to "Finished"), and lets an answer that was not known yet be filled in later.
  const change = (id: string, patch: Record<string, Val>) => {
    setFix(null);
    if (!Object.keys(patch).length) return;
    setData((d) => ({ ...d, entries: (d.entries || []).map((e) => (e.id === id ? { ...e, v: { ...e.v, ...patch } } : e)) }));
    track('tool_action', { def: tool.def, kind: 'log', action: 'edit' });
    sfx('good');
    toast('Changed');
  };

  // An entry can be moved to the day it really happened: yesterday's match logged this morning, the
  // day something began. The entries stay newest first.
  const redate = (id: string, day: string) => {
    setWhen(false);
    setPick('');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day > today) return;
    setData((d) => ({
      ...d,
      entries: (d.entries || []).map((e) => (e.id === id ? { ...e, day } : e)).sort((a, b) => (a.day === b.day ? b.t - a.t : a.day < b.day ? 1 : -1)),
    }));
    track('tool_action', { def: tool.def, kind: 'log', action: 'redate' });
    sfx('good');
    toast('Changed');
  };

  const remove = (id: string) => {
    setData((d) => ({ ...d, entries: (d.entries || []).filter((e) => e.id !== id) }));
    setOpenId(null);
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
            <HeroBlock view={hero} entries={entries} field={fieldOf(hero.calc.f)} perHours={perH(hero.calc)} today={today} born={born} empty={entries.length === 0} nouns={cfg.nouns}>
              <Momentum style={cfg.mo} view={mo} />
            </HeroBlock>
            {tiles.length > 0 && (
              <div className="lg-tiles">
                {tiles.map((t, i) => {
                  const value = calc(entries, t.calc, t.span, today, perH(t.calc), born);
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
            <PanelBlock view={panels[0]} entries={entries} cfg={cfg} extra={extra} today={today} rows={3} onOpen={show1} />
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
          <PanelBlock view={panels[p]} entries={entries} cfg={cfg} extra={extra} today={today} rows={7} onOpen={show1} />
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
                <button type="button" className="r-row" onClick={() => show1(e.id)}>
                  <span className="r-main">
                    <span className="r-title">{s.title}</span>
                    <span className="r-sub">
                      {whenOf(e)}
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

      <Sheet
        open={!!open && !fix}
        onClose={() => setOpenId(null)}
        title={open ? (when ? 'When was it?' : whenOf(open)) : ''}
        action={
          open && !when ? (
            <IconBtn
              label="Change the day"
              onClick={() => {
                setPick('');
                setWhen(true);
              }}
            >
              <span className="lg-cal">📅</span>
            </IconBtn>
          ) : undefined
        }
      >
        {open && when && (
          <>
            <Slab size="lg" onClick={() => redate(open.id, today)}>
              Today
            </Slab>
            <Slab size="lg" onClick={() => redate(open.id, addDays(today, -1))}>
              Yesterday
            </Slab>
            {/* A date box reports every change as it happens: each turn of a phone's month wheel, each
                part of a date typed on a computer. So picking a day only shows where the entry would
                go, and one more tap moves it. */}
            <label className="k-slab sz-lg lg-date">
              <span>Another day</span>
              <input type="date" max={today} defaultValue={open.day} aria-label="Another day" onChange={(e) => setPick(e.target.value)} />
            </label>
            {/^\d{4}-\d{2}-\d{2}$/.test(pick) &&
              pick !== open.day &&
              (pick <= today ? (
                <Slab tone="acc" size="lg" onClick={() => redate(open.id, pick)}>
                  Move it to {pick === today || pick === addDays(today, -1) ? dayLabel(pick, today).toLowerCase() : dayLabel(pick, today)}
                </Slab>
              ) : (
                <p className="small muted">That day has not come yet.</p>
              ))}
          </>
        )}
        {open && !when && (
          <>
            <div>
              {cfg.fields.map((f) => {
                const text = showVal(open.v[f.id], f);
                return (
                  <button type="button" className="lg-kv" key={f.id} onClick={() => setFix(f)}>
                    <span>{f.label}</span>
                    <b className={cx(!text && 'is-none')}>{text || 'Add'}</b>
                  </button>
                );
              })}
            </div>
            <p className="small muted lg-kv-hint">Tap a line to change it.</p>
            <Slab size="lg" sound="back" onClick={() => (sure ? remove(open.id) : setSure(true))}>
              {sure ? 'Tap again to remove it' : '🗑️ Remove this one'}
            </Slab>
          </>
        )}
      </Sheet>

      {open && fix && <AddFlow cfg={{ ...cfg, fields: [fix] }} entries={entries} extra={extra} start={open.v} onSave={(v) => change(open.id, v)} onCancel={() => setFix(null)} onAddOption={addOption} />}
    </>
  );
}

/* ---------- the headline ---------- */
function HeroBlock({ view, entries, field, perHours, today, born, empty, nouns, children }: { view: Hero; entries: Entry[]; field?: Field; perHours: boolean; today: string; born: string; empty: boolean; nouns: string; children?: ReactNode }) {
  const value = calc(entries, view.calc, view.span, today, perHours, born);
  const s = show(value, view.calc, field);
  if (view.v === 'ring') {
    const val = value || 0;
    const gap = Math.abs(view.goal - val);
    const gapText = figure(show(gap, view.calc, field));
    const line = view.dir === 'reach' ? (val >= view.goal ? 'Target reached' : `${gapText} to go`) : val > view.goal ? `${gapText} over` : `${gapText} left`;
    return (
      <div className="lg-hero">
        <Ring value={Math.max(0, val)} max={view.goal} size={108} stroke={12} state={view.dir === 'under' ? (val > view.goal ? 'over' : null) : val >= view.goal ? 'hit' : null}>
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
function PanelBlock({ view, entries, cfg, extra, today, rows, onOpen }: { view: Panel; entries: Entry[]; cfg: LogCfg; extra: Record<string, string[]>; today: string; rows: number; onOpen: (id: string) => void }) {
  let body: ReactNode;
  let side = '';
  if (view.v === 'list') {
    // The entries themselves, newest first. The answer the list is narrowed to is left out of each line: every line has it.
    // A list in the order of a date field runs soonest first, and each line ends with how far off its day is.
    const dated = view.by ? cfg.fields.find((f) => f.id === view.by && f.t === 'date') : undefined;
    const kept = entries.filter((e) => matches(e, view.only));
    const mine = dated ? byDate(kept, dated.id, today) : kept;
    const fields = cfg.fields.filter((f) => f.id !== view.only?.f && f.id !== dated?.id);
    side = mine.length ? String(mine.length) : '';
    body = mine.length ? (
      <div className="lg-top">
        {mine.slice(0, rows).map((e) => {
          const s = summary(e, fields);
          const day = dated ? e.v[dated.id] : undefined;
          return (
            <button type="button" className="lg-list-row" key={e.id} onClick={() => onOpen(e.id)}>
              <span className="clip">{s.title}</span>
              <span className="muted clip">{dated ? (isDay(day) ? away(day, today) : s.rest) : s.rest || dayLabel(e.day, today)}</span>
            </button>
          );
        })}
      </div>
    ) : (
      <div className="lg-hint">{entries.length ? 'Nothing here right now.' : `Your ${cfg.nouns} list here. Tap one to change it.`}</div>
    );
  } else if (view.v === 'top') {
    const field = cfg.fields.find((f) => f.id === view.by);
    const totalOf = view.f ? cfg.fields.find((f) => f.id === view.f) : undefined;
    const list = topBy(entries, view.by, view.span, today, totalOf?.id, view.fn || 'sum', view.only);
    // What a row's number reads as: a count, a total, or an average ("3.4/5", "£12.50", "24:37").
    const rowText = (n: number): string | number =>
      view.fn === 'since' ? (n === 0 ? 'today' : `${fmt(n)} ${n === 1 ? 'day' : 'days'} ago`) : view.fn === 'pct' ? `${fmt(n)}%` : !totalOf ? n : view.fn !== 'avg' ? showVal(n, totalOf) : totalOf.t === 'rate' ? `${fmt(n, 1)}/${totalOf.max}` : totalOf.t === 'num' ? figure(show(n, { fn: 'avg', f: totalOf.id }, totalOf)) : showVal(n, totalOf);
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
              <i style={{ width: `${(Math.max(0, x.n) / max) * 100}%` }} />
            </span>
            <b className="num">{rowText(x.n)}</b>
          </div>
        ))}
      </div>
    ) : (
      <div className="lg-hint">The names you add show here, most often first.</div>
    );
  } else if (view.v === 'trend') {
    const field = cfg.fields.find((f) => f.id === view.calc.f);
    const bars = series(entries, view.calc as Calc, view.by, today, cfg.fields.find((f) => f.id === view.calc.per)?.t === 'mins');
    // A day in the red still gets a bar, as tall as the loss was, in a quieter colour.
    const max = Math.max(...bars.map((b) => Math.abs(b.value)), 0.0001);
    body = (
      <div className="lg-chart" aria-hidden="true">
        {bars.map((b) => (
          <div key={b.key} className={cx('lg-bar', b.value !== 0 && 'has', b.value < 0 && 'is-neg', b.now && 'is-now')}>
            {b.value !== 0 && <b>{view.calc.fn === 'pct' || view.calc.of ? `${fmt(b.value)}%` : short(b.value, field)}</b>}
            <i style={{ height: `${Math.max(4, (Math.abs(b.value) / max) * 100)}%` }} />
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
        <span className="muted">{view.v === 'list' ? side : view.v === 'dots' ? monthLabel(today) : view.v === 'trend' ? (view.by === 'day' ? 'Last 7 days' : view.by === 'weekday' ? 'All time' : 'Last 8 weeks') : view.span === 'all' ? 'All time' : view.span === 'day' ? 'Today' : `This ${view.span}`}</span>
      </div>
      {body}
    </div>
  );
}

/* ---------- logging one: a question per field, a tap each ---------- */
/** `start` is set when one answer of an entry already logged is being changed: it opens on what was there. */
function AddFlow({ cfg, entries, extra, start, onSave, onCancel, onAddOption }: { cfg: LogCfg; entries: Entry[]; extra: Record<string, string[]>; start?: Record<string, Val>; onSave: (v: Record<string, Val>) => void; onCancel: () => void; onAddOption: (fieldId: string, name: string) => void }) {
  const [i, setI] = useState(0);
  const [v, setV] = useState<Record<string, Val>>({});
  const [typing, setTyping] = useState<null | 'opt' | 'text'>(null);
  const was = start ? start[cfg.fields[0].id] : undefined;
  const [num, setNum] = useState(() => (cfg.fields[0].t === 'num' && typeof was === 'number' ? String(Math.abs(was)) : ''));
  const [sign, setSign] = useState(() => (typeof was === 'number' && was < 0 ? -1 : 1));
  const [digits, setDigits] = useState(() => (cfg.fields[0].t === 'mins' && typeof was === 'number' ? clockDigits(was) : ''));
  const [mins, setMins] = useState(30);
  const [day, setDay] = useState(''); // a day chosen in the date box, waiting for "Use ..."
  const today = dayKey();
  const total = cfg.fields.length;
  const f = cfg.fields[Math.min(i, total - 1)];
  const lastStep = i >= total - 1;

  // Start a time field where the person left off last time.
  useEffect(() => {
    if (f.t !== 'mins' || f.exact) return;
    const mine = v[f.id] ?? start?.[f.id];
    const before = entries.find((e) => typeof e.v[f.id] === 'number')?.v[f.id];
    setMins(typeof mine === 'number' ? mine : typeof before === 'number' ? before : f.quick[0] || 30);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = (val?: Val) => {
    const nv = val === undefined ? v : { ...v, [f.id]: val };
    setV(nv);
    setNum('');
    setSign(1);
    setDigits('');
    setDay('');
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
                    {q < 0 ? '−' : ''}
                    {f.pre ? f.unit : ''}
                    {fmt(Math.abs(q), f.dp)}
                    {!f.pre && f.unit ? ` ${f.unit}` : ''}
                  </Slab>
                ))}
              </div>
            )}
            <div className="k-keys-out">
              {f.neg && (
                <button type="button" className={cx('k-chip lg-sign', sign < 0 && 'is-on')} aria-label="Below zero" aria-pressed={sign < 0} onClick={() => setSign(-sign)}>
                  ±
                </button>
              )}
              {(sign < 0 || f.pre) && <span className="unit">{(sign < 0 ? '−' : '') + (f.pre ? f.unit : '')}</span>}
              <span className="big">{num || '0'}</span>
              {!f.pre && f.unit && <span className="unit">{f.unit}</span>}
            </div>
            <Keypad value={num} onChange={setNum} dp={f.dp} />
            {/* Zero is an answer: no goals, nothing won back. Only an empty box cannot be saved. */}
            <Slab tone="acc" size="lg" sound="pick" disabled={num === '' || Number.isNaN(parseFloat(num))} onClick={() => next(parseFloat(num) * sign || 0)}>
              {lastStep ? 'Save' : 'Next'}
            </Slab>
          </>
        )}

        {f.t === 'mins' && f.exact && (
          <>
            <div className="k-keys-out">
              <span className="big">{typedClock(digits).text}</span>
              <span className="unit">{digits.length > 4 ? 'h : min : sec' : 'min : sec'}</span>
            </div>
            <Keypad value={digits} onChange={setDigits} maxLen={6} />
            <Slab tone="acc" size="lg" sound="pick" disabled={!typedClock(digits).ok} onClick={() => next(typedClock(digits).mins)}>
              {lastStep ? 'Save' : 'Next'}
            </Slab>
          </>
        )}

        {f.t === 'mins' && !f.exact && (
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

        {/* A day: three one-tap answers, or any day from the calendar. A date box reports every change
            as it happens, so picking a day there only shows a button, and the button uses it. */}
        {f.t === 'date' && (
          <>
            <div className="lg-opts" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <Slab className="lg-opt" sound="pick" onClick={() => next(today)}>
                Today
              </Slab>
              <Slab className="lg-opt" sound="pick" onClick={() => next(addDays(today, 1))}>
                Tomorrow
              </Slab>
              <Slab className="lg-opt" sound="pick" onClick={() => next(addDays(today, 7))}>
                In a week
              </Slab>
            </div>
            <label className="k-slab sz-lg lg-date">
              <span>Another day</span>
              <input type="date" key={f.id} defaultValue={isDay(v[f.id] ?? start?.[f.id]) ? String(v[f.id] ?? start?.[f.id]) : today} aria-label="Another day" onChange={(e) => setDay(e.target.value)} />
            </label>
            {isDay(day) && (
              <Slab tone="acc" size="lg" sound="pick" onClick={() => next(day)}>
                Use {dayLabel(day, today)}
                {day.slice(0, 4) !== today.slice(0, 4) ? ' ' + day.slice(0, 4) : ''}
              </Slab>
            )}
          </>
        )}

        {(i > 0 || (f.skip && !start)) && (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            {i > 0 ? (
              <Slab tone="flat" size="sm" sound="back" onClick={() => setI(i - 1)}>
                Back
              </Slab>
            ) : (
              <span />
            )}
            {f.skip && !start && (
              <Slab tone="flat" size="sm" onClick={() => next()}>
                {/* Never "Skip" (16 December): it reads as missing out. */}
                {lastStep ? 'Save without it' : 'Leave it blank'}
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
