// Tracker: a log with an optional target. One piece covers calories, water,
// weight, spending, runs and anything a person wants to count.
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { PREVIEW } from '../config';
import { type MoState, momentum, sameMo } from '../lib/momentum';
import { sfx } from '../lib/sound';
import { useData } from '../lib/tools';
import { track } from '../lib/track';
import { addDays, cx, dayKey, dayLabel, dayLetter, fmt, monthKey, monthLabel, parseDay, timeLabel, uid, weekStart } from '../lib/util';
import type { Tool, TrackerCfg } from '../recipe/types';
import { I, Keypad, Momentum, NumberSheet, PagedList, Ring, Sheet, Slab, Tabs, TextSheet, confetti, toast } from '../ui/kit';
import { FOODS, type Food } from './foods';

type Entry = { id: string; t: number; day: string; n: number; label?: string; emoji?: string; cat?: string; note?: string; photo?: string; grp?: string; p?: number; c?: number; f?: number };
type Data = { entries: Entry[]; mo?: MoState };
const D0: Data = { entries: [] };
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const mealNow = (): string => {
  const h = new Date().getHours();
  return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h >= 17 && h < 22 ? 'Dinner' : 'Snacks';
};

export function readPhoto(file: File, max = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.width * k));
      cv.height = Math.max(1, Math.round(img.height * k));
      cv.getContext('2d')?.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file is not a picture.'));
    };
    img.src = url;
  });
}

export function Tracker({ tool, cfg }: { tool: Tool; cfg: TrackerCfg }) {
  const [data, setData] = useData<Data>(tool.id, D0);
  const [tab, setTab] = useState('now');
  const [step, setStep] = useState<null | 'num' | 'cat' | 'note' | 'food' | 'rate'>(null);
  const pending = useRef<Partial<Entry>>({});
  const [edit, setEdit] = useState<Entry | null>(null);
  const [editNum, setEditNum] = useState(false);
  const today = dayKey();
  const entries = data.entries;
  const rating = cfg.unit === '/5';

  const pk = (day: string): string => (cfg.period === 'day' ? day : cfg.period === 'week' ? weekStart(day) : monthKey(day));
  const cur = pk(today);
  const word = cfg.period === 'day' ? 'today' : cfg.period === 'week' ? 'this week' : 'this month';
  const show = (n: number): string => {
    if (cfg.money) return `${cfg.unit}${n % 1 === 0 ? fmt(n) : n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (rating) return `${fmt(n)}/5`;
    return `${fmt(n, cfg.dp)}${cfg.unit ? ' ' + cfg.unit : ''}`;
  };
  const valueOf = (list: Entry[]): number => (cfg.agg === 'count' ? list.length : list.reduce((s, e) => s + e.n, 0));

  const mine = useMemo(() => entries.filter((e) => pk(e.day) === cur).sort((a, b) => b.t - a.t), [entries, cur]); // eslint-disable-line react-hooks/exhaustive-deps
  const sorted = useMemo(() => entries.slice().sort((a, b) => a.t - b.t), [entries]);
  const latest = sorted[sorted.length - 1];
  const value = cfg.agg === 'latest' ? (latest ? latest.n : 0) : valueOf(mine);

  /* momentum */
  const useMo = cfg.period === 'day' && cfg.mo !== 'plain';
  const goodDays = useMemo(() => Array.from(new Set(entries.map((e) => e.day))), [entries]);
  const mo = useMemo(
    () => momentum(data.mo, { good: (d) => goodDays.includes(d), due: () => true, first: dayKey(new Date(tool.made)), goodDays }, today),
    [data.mo, goodDays, tool.made, today],
  );
  useEffect(() => {
    if (useMo && !sameMo(data.mo, mo.state)) setData((d) => ({ ...d, mo: mo.state }));
  }, [useMo, data.mo, mo.state, setData]);

  const addEntry = (e: Partial<Entry> & { n: number }) => {
    const before = value;
    const full: Entry = { id: uid(), t: Date.now(), day: today, ...e };
    setData((d) => ({ ...d, entries: [...d.entries, full] }));
    track('tool_action', { def: tool.def, kind: 'tracker', action: 'add', via: e.grp ? 'food' : cfg.agg });
    pending.current = {};
    setStep(null);
    const after = cfg.agg === 'latest' ? full.n : cfg.agg === 'count' ? before + 1 : before + full.n;
    if (cfg.target && cfg.dir === 'over' && before < cfg.target && after >= cfg.target) {
      sfx('win');
      confetti();
      toast('Target hit');
    } else {
      sfx('good');
      if (cfg.target && cfg.dir === 'under' && before <= cfg.target && after > cfg.target) toast(`Over ${word === 'today' ? "today's" : 'the'} target`);
    }
  };

  const afterNumber = (n: number) => {
    pending.current = { ...pending.current, n };
    if (cfg.cats.length) setStep('cat');
    else if (cfg.note) setStep('note');
    else addEntry({ ...pending.current, n });
  };
  const afterCat = (cat: string) => {
    pending.current = { ...pending.current, cat };
    if (cfg.note) setStep('note');
    else addEntry({ ...(pending.current as Entry), n: pending.current.n ?? 1 });
  };
  const startAdd = () => {
    pending.current = {};
    if (cfg.food) setStep('food');
    else if (rating) setStep('rate');
    else if (cfg.agg === 'count') {
      if (cfg.note) setStep('note');
      else addEntry({ n: 1 });
    } else setStep('num');
  };

  /* hero text */
  let bigText = '';
  let label = '';
  let sub = '';
  let ring: 'over' | 'hit' | null = null;
  if (cfg.agg === 'latest') {
    bigText = latest ? (rating ? `${fmt(latest.n)}/5` : fmt(latest.n, cfg.dp)) : '–';
    label = latest ? `${rating ? '' : cfg.unit + ', '}${dayLabel(latest.day, today).toLowerCase()}` : 'Nothing logged yet';
    if (sorted.length > 1 && !rating) {
      const diff = latest.n - sorted[0].n;
      const since = sorted[0].day === latest.day ? 'your first entry' : dayLabel(sorted[0].day, today).toLowerCase();
      sub = diff === 0 ? `Same as ${since}` : `${diff > 0 ? 'Up' : 'Down'} ${show(Math.abs(diff))} since ${since}`;
    }
  } else if (cfg.target && cfg.dir === 'under') {
    const left = cfg.target - value;
    bigText = cfg.money ? show(Math.abs(left)) : fmt(Math.abs(left), cfg.dp);
    label = `${cfg.money ? '' : cfg.unit + ' '}${left >= 0 ? 'left' : 'over'} ${word}`;
    sub = `${show(value)} of ${show(cfg.target)}`;
    if (left < 0) ring = 'over';
  } else if (cfg.target) {
    bigText = cfg.money ? show(value) : fmt(value, cfg.dp);
    label = value >= cfg.target ? `Target hit ${word}` : `of ${show(cfg.target)} ${word}`;
    if (value >= cfg.target) ring = 'hit';
  } else {
    bigText = cfg.agg === 'count' ? fmt(value) : cfg.money ? show(value) : fmt(value, cfg.dp);
    label = cfg.agg === 'count' ? `${value === 1 ? 'entry' : 'entries'} ${word}` : `${cfg.money ? '' : cfg.unit + ' '}${word}`;
  }
  const bigSize = bigText.length > 8 ? 32 : bigText.length > 6 ? 40 : undefined;

  const macros = cfg.food?.macros || [];
  const macroName = { p: 'Protein', c: 'Carbs', f: 'Fat' } as const;

  const rowFor = (e: Entry, withDay: boolean) => (
    <button type="button" className="r-row" onClick={() => setEdit(e)}>
      {e.photo ? <img className="r-thumb" src={e.photo} alt="" /> : <span className="r-thumb">{e.emoji || tool.look.emoji}</span>}
      <span className="r-main">
        <span className="r-title">{e.label || e.cat || e.note || (withDay ? dayLabel(e.day, today) : cfg.noun)}</span>
        <span className="r-sub">{[withDay && (e.label || e.cat || e.note) ? dayLabel(e.day, today) : timeLabel(e.t), e.grp, e.label || e.cat ? e.note : ''].filter(Boolean).join(', ')}</span>
      </span>
      {cfg.agg !== 'count' && <span className="r-val">{show(e.n)}</span>}
    </button>
  );

  return (
    <>
      {tab === 'now' ? (
        <>
          <div className="scr-body">
            <div className="tr-hero">
              {cfg.target && cfg.agg !== 'latest' && (
                <Ring value={value} max={cfg.target} state={ring}>
                  <span className="num" style={{ fontSize: 25, fontWeight: 800 }}>
                    {Math.round((value / cfg.target) * 100)}%
                  </span>
                </Ring>
              )}
              <div className="tr-hero-tx">
                <span className="big" style={bigSize ? { fontSize: bigSize } : undefined}>
                  {bigText}
                </span>
                <span style={{ fontWeight: 640 }}>{label}</span>
                {sub && <span className="small muted">{sub}</span>}
                {useMo && <Momentum style={cfg.mo} view={mo} />}
              </div>
            </div>
            {macros.length > 0 && (
              <div className="tr-stats">
                {macros.map((m) => (
                  <div className="tr-stat" key={m}>
                    <b>{fmt(mine.reduce((s, e) => s + (e[m] || 0), 0))} g</b>
                    <span>{macroName[m]}</span>
                  </div>
                ))}
              </div>
            )}
            <PagedList items={cfg.agg === 'latest' ? sorted.slice().reverse() : mine} rowH={54} keyOf={(e) => e.id} render={(e) => rowFor(e, cfg.period !== 'day' || cfg.agg === 'latest')} empty={`Nothing logged ${cfg.agg === 'latest' ? 'yet' : word}. Tap Add below.`} />
          </div>
          <div className="scr-foot">
            {cfg.quick.length > 0 && (
              <div className="tr-quick">
                {cfg.quick.map((q) => (
                  <Slab key={q} sound="none" onClick={() => addEntry({ n: q })}>
                    +{show(q)}
                  </Slab>
                ))}
              </div>
            )}
            <Slab tone="acc" size="lg" sound="pick" onClick={startAdd}>
              {cfg.food ? 'Add food' : cfg.agg === 'latest' ? 'Log it' : cfg.quick.length ? 'Add another amount' : 'Add'}
            </Slab>
          </div>
        </>
      ) : (
        <History cfg={cfg} entries={entries} today={today} pk={pk} show={show} valueOf={valueOf} rowFor={rowFor} />
      )}
      <Tabs
        tabs={[
          { id: 'now', label: cfg.period === 'day' ? 'Today' : cfg.period === 'week' ? 'This week' : 'This month', emoji: tool.look.emoji },
          { id: 'past', label: cfg.agg === 'latest' ? 'Trend' : 'History', emoji: '📊' },
        ]}
        value={tab}
        onChange={(id) => {
          setTab(id);
          track('tool_tab', { def: tool.def, tab: id });
        }}
      />

      <NumberSheet open={step === 'num'} onClose={() => setStep(null)} onSave={afterNumber} title={cfg.agg === 'latest' ? `Log ${cfg.noun.toLowerCase()}` : `Add ${cfg.noun.toLowerCase()}`} unit={cfg.unit} unitFirst={cfg.money} dp={cfg.dp} initial={cfg.agg === 'latest' && latest ? latest.n : undefined} cta={cfg.cats.length || cfg.note ? 'Next' : 'Save'} />
      <Sheet open={step === 'cat'} onClose={() => setStep(null)} title="What was it?">
        <div className="b-grid" style={{ ['--cols' as string]: 2, ['--rows' as string]: Math.ceil(cfg.cats.length / 2), ['--rowmax' as string]: '58px', minHeight: Math.ceil(cfg.cats.length / 2) * 52 }}>
          {cfg.cats.map((c) => (
            <Slab key={c} sound="pick" onClick={() => afterCat(c)} style={{ height: 'auto' }}>
              <span className="clip">{c}</span>
            </Slab>
          ))}
        </div>
      </Sheet>
      <Sheet open={step === 'rate'} onClose={() => setStep(null)} title={`Rate ${cfg.noun.toLowerCase()}`}>
        <div className="k-keys" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" className="k-slab k-key" onClick={() => afterNumber(n)}>
              {n}
            </button>
          ))}
        </div>
        <p className="small muted" style={{ textAlign: 'center' }}>
          1 is the worst, 5 is the best.
        </p>
      </Sheet>
      <NoteSheet
        open={step === 'note'}
        optional={cfg.agg !== 'count' || !!pending.current.cat}
        onClose={() => setStep(null)}
        onSave={(note) => addEntry({ ...(pending.current as Entry), n: pending.current.n ?? 1, note: note || undefined })}
      />
      {cfg.food && <FoodSheet open={step === 'food'} onClose={() => setStep(null)} cfg={cfg} onAdd={addEntry} />}

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit ? edit.label || edit.cat || cfg.noun : ''}>
        {edit && (
          <>
            {edit.photo && <img className="tr-photo" src={edit.photo} alt="" />}
            <p>
              {cfg.agg !== 'count' && <b>{show(edit.n)}</b>} {dayLabel(edit.day, today)} at {timeLabel(edit.t)}
              {edit.grp ? `, ${edit.grp}` : ''}
            </p>
            {edit.note && <p className="muted">{edit.note}</p>}
            <div className="row">
              {cfg.agg !== 'count' && !rating && (
                <Slab wide onClick={() => setEditNum(true)}>
                  Change amount
                </Slab>
              )}
              <Slab
                wide
                sound="back"
                onClick={() => {
                  setData((d) => ({ ...d, entries: d.entries.filter((x) => x.id !== edit.id) }));
                  track('tool_action', { def: tool.def, kind: 'tracker', action: 'delete' });
                  setEdit(null);
                  toast('Removed');
                }}
              >
                Remove
              </Slab>
            </div>
          </>
        )}
      </Sheet>
      <NumberSheet
        open={editNum && !!edit}
        onClose={() => setEditNum(false)}
        onSave={(n) => {
          if (edit) setData((d) => ({ ...d, entries: d.entries.map((x) => (x.id === edit.id ? { ...x, n } : x)) }));
          setEditNum(false);
          setEdit(null);
          toast('Changed');
        }}
        title="Change amount"
        unit={cfg.unit}
        unitFirst={cfg.money}
        dp={cfg.dp}
        initial={edit?.n}
      />
    </>
  );
}

function NoteSheet({ open, optional, onClose, onSave }: { open: boolean; optional: boolean; onClose: () => void; onSave: (note: string) => void }) {
  const [v, setV] = useState('');
  useEffect(() => {
    if (open) setV('');
  }, [open]);
  if (!optional) return <TextSheet open={open} onClose={onClose} onSave={onSave} title="Write it down" placeholder="A line or two" maxLength={140} cta="Save" />;
  return (
    <Sheet open={open} onClose={onClose} title="Add a note?" top>
      <input className="k-input" autoFocus value={v} maxLength={140} placeholder="Optional" enterKeyHint="done" onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && onSave(v.trim())} />
      <Slab tone="acc" size="lg" sound="pick" onClick={() => onSave(v.trim())}>
        {v.trim() ? 'Save' : 'Save without a note'}
      </Slab>
    </Sheet>
  );
}

/* ---------- history ---------- */
function History({ cfg, entries, today, pk, show, valueOf, rowFor }: { cfg: TrackerCfg; entries: Entry[]; today: string; pk: (d: string) => string; show: (n: number) => string; valueOf: (l: Entry[]) => number; rowFor: (e: Entry, withDay: boolean) => ReactNode }) {
  const [off, setOff] = useState(0);
  const [sel, setSel] = useState<string | null>(null);

  if (cfg.agg === 'latest') {
    const list = entries.slice().sort((a, b) => a.t - b.t).slice(-30);
    const ns = list.map((e) => e.n);
    const lo = Math.min(...ns);
    const hi = Math.max(...ns);
    const span = hi - lo || 1;
    const W = 320;
    const H = 130;
    const pts = list.map((e, i) => `${list.length === 1 ? W / 2 : (i / (list.length - 1)) * (W - 16) + 8},${H - 10 - ((e.n - lo) / span) * (H - 24)}`);
    return (
      <div className="scr-body">
        {list.length === 0 ? (
          <div className="k-empty">Log a few and the trend shows up here.</div>
        ) : (
          <>
            <svg className="tr-line" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${cfg.noun} over time`}>
              <polyline points={pts.join(' ')} vectorEffect="non-scaling-stroke" />
              {list.length <= 12 && pts.map((p, i) => <circle key={i} cx={p.split(',')[0]} cy={p.split(',')[1]} r="4" />)}
            </svg>
            <div className="tr-stats">
              <div className="tr-stat">
                <b>{show(list[0].n)}</b>
                <span>Start</span>
              </div>
              <div className="tr-stat">
                <b>{show(list[list.length - 1].n)}</b>
                <span>Now</span>
              </div>
              <div className="tr-stat">
                <b>
                  {list[list.length - 1].n - list[0].n > 0 ? '+' : ''}
                  {fmt(list[list.length - 1].n - list[0].n, cfg.dp)}
                </b>
                <span>Change</span>
              </div>
            </div>
            <div className="grow" />
          </>
        )}
      </div>
    );
  }

  // Seven bars: a week of days, or the last six weeks or months.
  const n = cfg.period === 'day' ? 7 : 6;
  const keys: string[] = [];
  if (cfg.period === 'day') {
    const mon = addDays(weekStart(today), off * 7);
    for (let i = 0; i < 7; i++) keys.push(addDays(mon, i));
  } else if (cfg.period === 'week') {
    const mon = addDays(weekStart(today), off * 7 * n);
    for (let i = n - 1; i >= 0; i--) keys.push(addDays(mon, -7 * i));
  } else {
    const d = parseDay(monthKey(today) + '-01');
    d.setMonth(d.getMonth() + off * n);
    for (let i = n - 1; i >= 0; i--) {
      const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
      keys.push(monthKey(dayKey(x)));
    }
  }
  const by = new Map<string, Entry[]>();
  for (const e of entries) {
    const k = pk(e.day);
    if (!by.has(k)) by.set(k, []);
    by.get(k)?.push(e);
  }
  const vals = keys.map((k) => valueOf(by.get(k) || []));
  const top = Math.max(cfg.target || 0, ...vals, 1);
  const curKey = pk(today);
  const chosen = sel && keys.includes(sel) ? sel : keys.includes(curKey) ? curKey : keys[keys.length - 1];
  const chosenList = (by.get(chosen) || []).slice().sort((a, b) => b.t - a.t);
  const withData = vals.filter((v) => v > 0);
  const avg = withData.length ? withData.reduce((a, b) => a + b, 0) / withData.length : 0;
  const barLabel = (k: string): string => (cfg.period === 'day' ? dayLetter(k) : cfg.period === 'week' ? String(parseDay(k).getDate()) : monthLabel(k).slice(0, 3));
  const pageLabel = cfg.period === 'day' ? (off === 0 ? 'This week' : off === -1 ? 'Last week' : `Week of ${dayLabel(keys[0], today)}`) : cfg.period === 'week' ? (off === 0 ? 'Last 6 weeks' : `To ${dayLabel(addDays(keys[n - 1], 6), today)}`) : off === 0 ? 'Last 6 months' : `To ${monthLabel(keys[n - 1])}`;
  const chosenLabel = cfg.period === 'day' ? dayLabel(chosen, today) : cfg.period === 'week' ? `Week of ${dayLabel(chosen, today)}` : monthLabel(chosen);
  const chartH = 112;

  return (
    <div className="scr-body">
      <div className="k-pager" style={{ justifyContent: 'space-between' }}>
        <button type="button" aria-label="Earlier" onClick={() => setOff(off - 1)}>
          <I.back />
        </button>
        <span>{pageLabel}</span>
        <button type="button" aria-label="Later" disabled={off >= 0} onClick={() => setOff(off + 1)}>
          <I.next />
        </button>
      </div>
      <div className="tr-chart">
        {cfg.target && <div className="tr-target" style={{ bottom: 22 + (cfg.target / top) * chartH }} />}
        {keys.map((k, i) => (
          <button key={k} type="button" className={cx('tr-bar', vals[i] > 0 && 'has', k === chosen && 'is-on')} aria-label={`${barLabel(k)}: ${show(vals[i])}`} onClick={() => setSel(k)}>
            <i style={{ height: Math.max(4, (vals[i] / top) * chartH) }} />
            {barLabel(k)}
          </button>
        ))}
      </div>
      <div className="tr-stats">
        <div className="tr-stat">
          <b>{cfg.agg === 'count' ? fmt(valueOf(by.get(chosen) || [])) : show(valueOf(by.get(chosen) || []))}</b>
          <span>{chosenLabel}</span>
        </div>
        <div className="tr-stat">
          <b>{cfg.agg === 'count' ? fmt(avg, 1) : show(Math.round(avg * 100) / 100)}</b>
          <span>Average on logged {cfg.period === 'day' ? 'days' : cfg.period === 'week' ? 'weeks' : 'months'}</span>
        </div>
      </div>
      <PagedList items={chosenList} rowH={54} keyOf={(e) => e.id} render={(e) => rowFor(e, cfg.period !== 'day')} empty="Nothing logged then." />
    </div>
  );
}

/* ---------- adding food ---------- */
type Hit = { name: string; brand: string; kcal: number; p: number; c: number; f: number; serving: number };

/** One search of Open Food Facts. The newer search answers with `hits`, the older one with `products`. */
async function foodRows(url: string): Promise<Record<string, unknown>[]> {
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), 9000);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    if (!res.ok) throw new Error(String(res.status));
    const json = (await res.json()) as { hits?: unknown; products?: unknown };
    const rows = Array.isArray(json.hits) ? json.hits : Array.isArray(json.products) ? json.products : null;
    if (!rows) throw new Error('shape');
    return rows.filter((r): r is Record<string, unknown> => !!r && typeof r === 'object');
  } finally {
    window.clearTimeout(timer);
  }
}

/** A product's first brand, tidied. It comes as "Heinz, Kraft" from one search and as ["xx:heinz", "xx:Heinz"] from the other. */
function brandOf(b: unknown): string {
  const all = (Array.isArray(b) ? b : String(b ?? '').split(','))
    .map((x) => String(x ?? '').replace(/^[a-z]{2,3}:/, '').trim())
    .filter(Boolean);
  const best = all.find((x) => /[A-Z]/.test(x)) || all[0] || '';
  // A brand written like "mcvitie-s" is a tag: turn it back into words.
  const words = /[A-Z]/.test(best) ? best : best.replace(/-/g, ' ').replace(/(^|\s)\p{Ll}/gu, (ch) => ch.toUpperCase());
  return words.slice(0, 30);
}

function FoodSheet({ open, onClose, cfg, onAdd }: { open: boolean; onClose: () => void; cfg: TrackerCfg; onAdd: (e: Partial<Entry> & { n: number }) => void }) {
  const food = cfg.food;
  const adders = food?.adders || ['type'];
  const [mode, setMode] = useState(adders[0]);
  const [q, setQ] = useState('');
  const [pick, setPick] = useState<Food | null>(null);
  const [mult, setMult] = useState(1);
  const [hit, setHit] = useState<Hit | null>(null);
  const [grams, setGrams] = useState(100);
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('');
  const [meal, setMeal] = useState(mealNow());
  const [photo, setPhoto] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setMode(adders[0]);
    setQ('');
    setPick(null);
    setMult(1);
    setHit(null);
    setHits(null);
    setErr('');
    setName('');
    setKcal('');
    setMeal(mealNow());
    setPhoto('');
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!food) return null;
  const list = q.trim() ? FOODS.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase())) : FOODS;
  const extra = { grp: food.meals ? meal : undefined, photo: photo || undefined };
  const r1 = (n: number) => Math.round(n * 10) / 10;

  const search = async () => {
    const term = q.trim();
    if (term.length < 2 || busy) return;
    if (PREVIEW) {
      setErr('Searching packaged food is switched off in this preview. It works on the real link.');
      return;
    }
    setBusy(true);
    setErr('');
    setHits(null);
    try {
      // Open Food Facts runs two searches. The newer one is fast; the older one is the
      // backup, because either can be down for a while (the older one was, on launch day).
      const t = encodeURIComponent(term);
      const fields = 'product_name,brands,nutriments,serving_quantity';
      const rows = await foodRows(`https://search.openfoodfacts.org/search?q=${t}&page_size=24&fields=${fields}`).catch(() =>
        foodRows(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${t}&search_simple=1&action=process&json=1&page_size=24&fields=${fields}`),
      );
      const out: Hit[] = [];
      const seen = new Set<string>();
      for (const p of rows) {
        const nut = (p.nutriments || {}) as Record<string, unknown>;
        const k = Number(nut['energy-kcal_100g']);
        const nm = String(p.product_name || '').trim();
        if (!nm || !Number.isFinite(k) || k <= 0) continue;
        const h: Hit = { name: nm.slice(0, 60), brand: brandOf(p.brands), kcal: k, p: Number(nut.proteins_100g) || 0, c: Number(nut.carbohydrates_100g) || 0, f: Number(nut.fat_100g) || 0, serving: Number(p.serving_quantity) || 0 };
        const key = `${h.name.toLowerCase()}|${h.brand.toLowerCase()}|${Math.round(h.kcal)}`;
        if (seen.has(key)) continue; // the same product is often listed several times
        seen.add(key);
        out.push(h);
        if (out.length >= 12) break;
      }
      setHits(out);
      track('tool_action', { kind: 'tracker', action: 'food_search', results: out.length });
    } catch {
      setErr('Could not reach the food database. Check your signal and try again.');
    } finally {
      setBusy(false);
    }
  };

  const mealChips = food.meals && (
    <div className="k-chips">
      {MEALS.map((m) => (
        <button key={m} type="button" className={cx('k-chip', m === meal && 'is-on')} onClick={() => setMeal(m)}>
          {m}
        </button>
      ))}
    </div>
  );
  const photoBit = cfg.photo && (
    <>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) readPhoto(f).then(setPhoto).catch((x: Error) => toast(x.message));
          e.target.value = '';
        }}
      />
      {photo ? (
        <img className="tr-photo" src={photo} alt="Your photo" style={{ height: 72 }} />
      ) : (
        <Slab size="sm" onClick={() => fileRef.current?.click()}>
          📸 Add a photo of it
        </Slab>
      )}
    </>
  );

  const head = (
    <>
      {adders.length > 1 && !pick && !hit && (
        <div className="tr-food-tabs">
          {adders.map((a) => (
            <button
              key={a}
              type="button"
              className={cx('k-chip', mode === a && 'is-on')}
              onClick={() => {
                setMode(a);
                setQ('');
                setErr('');
                setHits(null);
              }}
            >
              {a === 'common' ? 'Common foods' : a === 'search' ? 'Packaged' : 'Type it'}
            </button>
          ))}
        </div>
      )}
    </>
  );

  let body: ReactNode;
  if (pick) {
    body = (
      <>
        <div className="row">
          <span className="r-thumb">{pick.emoji}</span>
          <div className="r-main">
            <span className="r-title">{pick.name}</span>
            <span className="r-sub">{pick.portion}</span>
          </div>
        </div>
        <div className="tr-portion">
          <Slab className="k-icon" aria-label="Less" disabled={mult <= 0.5} onClick={() => setMult(mult - 0.5)}>
            −
          </Slab>
          <div style={{ textAlign: 'center' }}>
            <div className="big">{fmt(pick.kcal * mult)}</div>
            <div className="small muted">
              kcal for {mult === 1 ? 'one portion' : `${mult} portions`}
            </div>
          </div>
          <Slab className="k-icon" aria-label="More" disabled={mult >= 5} onClick={() => setMult(mult + 0.5)}>
            +
          </Slab>
        </div>
        {mealChips}
        {photoBit}
        <div className="grow" />
        <Slab tone="acc" size="lg" sound="none" onClick={() => onAdd({ n: Math.round(pick.kcal * mult), label: pick.name, emoji: pick.emoji, p: r1(pick.p * mult), c: r1(pick.c * mult), f: r1(pick.f * mult), ...extra })}>
          Add {fmt(pick.kcal * mult)} kcal
        </Slab>
        <Slab tone="flat" sound="back" onClick={() => setPick(null)}>
          Pick something else
        </Slab>
      </>
    );
  } else if (hit) {
    const k = (hit.kcal * grams) / 100;
    const sizes = Array.from(new Set([...(hit.serving > 0 && hit.serving <= 1000 ? [Math.round(hit.serving)] : []), 30, 50, 100, 150, 200])).slice(0, 6);
    body = (
      <>
        <div className="r-main">
          <span className="r-title">{hit.name}</span>
          <span className="r-sub">
            {hit.brand ? hit.brand + ', ' : ''}
            {fmt(hit.kcal)} kcal per 100 g
          </span>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className="big">{fmt(k)}</div>
          <div className="small muted">kcal in {grams} g</div>
        </div>
        <div className="k-chips" style={{ justifyContent: 'center' }}>
          {sizes.map((g) => (
            <button key={g} type="button" className={cx('k-chip', g === grams && 'is-on')} onClick={() => setGrams(g)}>
              {g} g{hit.serving === g ? ' (a serving)' : ''}
            </button>
          ))}
        </div>
        {mealChips}
        {photoBit}
        <div className="grow" />
        <Slab tone="acc" size="lg" sound="none" onClick={() => onAdd({ n: Math.round(k), label: hit.name, p: r1((hit.p * grams) / 100), c: r1((hit.c * grams) / 100), f: r1((hit.f * grams) / 100), ...extra })}>
          Add {fmt(k)} kcal
        </Slab>
        <Slab tone="flat" sound="back" onClick={() => setHit(null)}>
          Back to results
        </Slab>
      </>
    );
  } else if (mode === 'common') {
    body = (
      <>
        <input className="k-input" value={q} placeholder="Find a food" onChange={(e) => setQ(e.target.value)} aria-label="Find a food" />
        <PagedList
          items={list}
          rowH={50}
          keyOf={(f) => f.name}
          empty="Not in the list. Try Type it."
          render={(f) => (
            <button
              type="button"
              className="r-row"
              onClick={() => {
                sfx('tap');
                setPick(f);
                setMult(1);
              }}
            >
              <span className="r-thumb">{f.emoji}</span>
              <span className="r-main">
                <span className="r-title">{f.name}</span>
                <span className="r-sub">{f.portion}</span>
              </span>
              <span className="r-val">{f.kcal}</span>
            </button>
          )}
        />
        <p className="tr-warn">Typical values. A packet will have the exact numbers.</p>
      </>
    );
  } else if (mode === 'search') {
    body = (
      <>
        <div className="row">
          <input className="k-input" value={q} placeholder="A brand or product" enterKeyHint="search" onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void search()} aria-label="Search packaged food" />
          <Slab tone="acc" disabled={q.trim().length < 2 || busy} onClick={() => void search()}>
            {busy ? '…' : 'Search'}
          </Slab>
        </div>
        {err ? (
          <div className="k-empty">{err}</div>
        ) : (
          <PagedList
            items={hits || []}
            rowH={50}
            keyOf={(h) => h.name + h.brand + h.kcal}
            empty={busy ? 'Searching…' : hits ? 'Nothing found. Try fewer words.' : 'Searches Open Food Facts, a free database of packaged food.'}
            render={(h) => (
              <button
                type="button"
                className="r-row"
                onClick={() => {
                  sfx('tap');
                  setHit(h);
                  setGrams(h.serving > 0 && h.serving <= 1000 ? Math.round(h.serving) : 100);
                }}
              >
                <span className="r-main">
                  <span className="r-title">{h.name}</span>
                  <span className="r-sub">{h.brand || 'No brand listed'}</span>
                </span>
                <span className="r-val">{fmt(h.kcal)}</span>
              </button>
            )}
          />
        )}
        <p className="tr-warn">Numbers on the right are kcal per 100 g.</p>
      </>
    );
  } else {
    const n = parseFloat(kcal);
    const ok = kcal !== '' && n > 0 && n <= 5000;
    body = (
      <>
        <input className="k-input" value={name} maxLength={40} placeholder="What was it? (optional)" onChange={(e) => setName(e.target.value)} aria-label="Name" />
        <div className="k-keys-out">
          <span className="big">{kcal || '0'}</span>
          <span className="unit">kcal</span>
        </div>
        <Keypad value={kcal} onChange={setKcal} maxLen={4} />
        {mealChips}
        {photoBit}
        <div className="grow" />
        <Slab tone="acc" size="lg" sound="none" disabled={!ok} onClick={() => ok && onAdd({ n, label: name.trim() || undefined, ...extra })}>
          Add
        </Slab>
      </>
    );
  }

  return (
    <Sheet open={open} onClose={onClose} title="Add food" full>
      {head}
      {body}
    </Sheet>
  );
}
