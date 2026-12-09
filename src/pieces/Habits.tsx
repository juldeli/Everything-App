// Habits: a circle to tap for each habit, each day.
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { type MoState, momentum, sameMo } from '../lib/momentum';
import { NudgeCard } from '../lib/nudge';
import { sfx } from '../lib/sound';
import { useData } from '../lib/tools';
import { track } from '../lib/track';
import { addDays, cx, dayKey, dayLabel, dayLetter, dow, weekStart } from '../lib/util';
import type { HabitsCfg, Tool } from '../recipe/types';
import { I, Momentum, PagedList, Tabs, confetti, toast } from '../ui/kit';

type Data = { ticks: Record<string, string[]>; mo?: MoState; nudged?: boolean };
const D0: Data = { ticks: {} };

export function Habits({ tool, cfg }: { tool: Tool; cfg: HabitsCfg }) {
  const [data, setData] = useData<Data>(tool.id, D0);
  const [tab, setTab] = useState('today');
  const [off, setOff] = useState(0);
  const today = dayKey();
  const ids = cfg.habits.map((h) => h.id);
  const due = (day: string) => cfg.days === 'daily' || dow(day) < 5;
  const on = (day: string, id: string) => (data.ticks[day] || []).includes(id);
  const allDone = (day: string) => ids.every((id) => on(day, id));

  const goodDays = useMemo(() => Object.keys(data.ticks).filter((d) => ids.every((id) => (data.ticks[d] || []).includes(id))), [data.ticks, ids.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  const mo = useMemo(() => momentum(data.mo, { good: (d) => goodDays.includes(d), due, first: dayKey(new Date(tool.made)), goodDays }, today), [data.mo, goodDays, tool.made, today, cfg.days]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!sameMo(data.mo, mo.state)) setData((d) => ({ ...d, mo: mo.state }));
  }, [data.mo, mo.state, setData]);

  const toggle = (day: string, id: string) => {
    const was = on(day, id);
    const wasAll = allDone(day);
    setData((d) => {
      const cur = d.ticks[day] || [];
      return { ...d, ticks: { ...d.ticks, [day]: was ? cur.filter((x) => x !== id) : [...cur, id] } };
    });
    track('tool_action', { def: tool.def, kind: 'habits', action: was ? 'untick' : 'tick', today: day === today });
    const nowAll = !was && ids.every((x) => x === id || on(day, x));
    if (nowAll && !wasAll && day === today) {
      sfx('win');
      confetti();
      toast('All done for today');
    } else sfx(was ? 'back' : 'good');
  };

  const doneToday = ids.filter((id) => on(today, id)).length;
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  return (
    <>
      {tab === 'today' ? (
        <div className="scr-body">
          <div className="hb-head">
            <div>
              <div className="big">
                {doneToday}
                <span style={{ fontSize: 26 }}> of {ids.length}</span>
              </div>
              <div style={{ fontWeight: 640 }}>{due(today) ? (doneToday === ids.length ? 'All done today' : 'done today') : 'A day off. These are a bonus'}</div>
            </div>
            <Momentum style={cfg.mo} view={mo} />
          </div>
          <PagedList
            items={cfg.habits}
            rowH={66}
            keyOf={(h) => h.id}
            render={(h) => {
              const done = on(today, h.id);
              return (
                <button type="button" className={cx('r-row hb-row', done && 'is-done')} aria-pressed={done} onClick={() => toggle(today, h.id)}>
                  <span className="hb-check" aria-hidden="true">
                    {done ? '✓' : h.emoji}
                  </span>
                  <span className="r-main">
                    <span className="r-title">{h.name}</span>
                    <span className="hb-dots" aria-hidden="true">
                      {last7.map((d) => (
                        <i key={d} className={cx(on(d, h.id) && 'is-on')} />
                      ))}
                    </span>
                  </span>
                </button>
              );
            }}
          />
          {!data.nudged && <NudgeCard title={tool.name} at={cfg.nudge} weekdays={cfg.days === 'weekdays'} def={tool.def} onDone={() => setData((d) => ({ ...d, nudged: true }))} />}
          <div style={{ height: 10, flex: 'none' }} />
        </div>
      ) : (
        <WeekGrid cfg={cfg} today={today} off={off} setOff={setOff} on={on} due={due} toggle={toggle} />
      )}
      <Tabs
        tabs={[
          { id: 'today', label: 'Today', emoji: tool.look.emoji },
          { id: 'week', label: 'Week', emoji: '🗓️' },
        ]}
        value={tab}
        onChange={(id) => {
          setTab(id);
          track('tool_tab', { def: tool.def, tab: id });
        }}
      />
    </>
  );
}

function WeekGrid({ cfg, today, off, setOff, on, due, toggle }: { cfg: HabitsCfg; today: string; off: number; setOff: (n: number) => void; on: (d: string, id: string) => boolean; due: (d: string) => boolean; toggle: (d: string, id: string) => void }) {
  const mon = addDays(weekStart(today), off * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const total = days.reduce((s, d) => s + cfg.habits.filter((h) => on(d, h.id)).length, 0);
  return (
    <div className="scr-body">
      <div className="k-pager" style={{ justifyContent: 'space-between' }}>
        <button type="button" aria-label="Earlier week" onClick={() => setOff(off - 1)}>
          <I.back />
        </button>
        <span>{off === 0 ? 'This week' : off === -1 ? 'Last week' : `Week of ${dayLabel(mon, today)}`}</span>
        <button type="button" aria-label="Later week" disabled={off >= 0} onClick={() => setOff(off + 1)}>
          <I.next />
        </button>
      </div>
      <div className="hb-grid" style={{ paddingTop: 8 }}>
        <span />
        {days.map((d) => (
          <span key={d} className="hd" style={d === today ? { color: 'var(--ink)' } : undefined}>
            {dayLetter(d)}
          </span>
        ))}
        {cfg.habits.map((h) => (
          <Row key={h.id} name={`${h.emoji} ${h.name}`}>
            {days.map((d) => (
              <button key={d} type="button" className={cx('hb-cell', on(d, h.id) && 'is-on', !due(d) && !on(d, h.id) && 'is-off')} disabled={d > today} aria-label={`${h.name}, ${dayLabel(d, today)}`} aria-pressed={on(d, h.id)} onClick={() => toggle(d, h.id)} />
            ))}
          </Row>
        ))}
      </div>
      <div className="grow" />
      <p className="small muted" style={{ paddingBottom: 10 }}>
        {total === 0 ? 'Tap a square to fill in a day you forgot to tick.' : `${total} ${total === 1 ? 'tick' : 'ticks'} this week. Tap a square to fix a day.`}
      </p>
    </div>
  );
}

const Row = ({ name, children }: { name: string; children: ReactNode }) => (
  <>
    <span className="clip" style={{ fontWeight: 620, fontSize: 14.5 }}>
      {name}
    </span>
    {children}
  </>
);
