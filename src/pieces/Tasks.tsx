// To-dos and countdowns: today first, done things tucked away as a count.
import { dayWay } from '../lib/units';
import { useState } from 'react';
import { sfx } from '../lib/sound';
import { useData } from '../lib/tools';
import { track } from '../lib/track';
import { addDays, cx, dayKey, dayLabel, daysBetween, parseDay, uid } from '../lib/util';
import type { TasksCfg, Tool } from '../recipe/types';
import { I, IconBtn, PagedList, Sheet, Slab, TextSheet, confetti, toast } from '../ui/kit';

type Task = { id: string; text: string; at: number; done?: number; due?: string };
type Data = { items: Task[] };
const D0: Data = { items: [] };
type Row = { kind: 'head'; id: string; text: string } | { kind: 'task'; id: string; task: Task };

export function Tasks({ tool, cfg }: { tool: Tool; cfg: TasksCfg }) {
  const [data, setData] = useData<Data>(tool.id, D0);
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const [whenOpen, setWhenOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);
  const [menu, setMenu] = useState<Task | null>(null);
  const today = dayKey();
  const open = data.items.filter((t) => !t.done);
  const done = data.items.filter((t) => t.done).sort((a, b) => (b.done || 0) - (a.done || 0));
  const step = !!cfg.deadline;

  const add = (t: string, due?: string) => {
    setData((d) => ({ ...d, items: [...d.items, { id: uid(), text: t, at: Date.now(), due }] }));
    track('tool_action', { def: tool.def, kind: 'tasks', action: 'add', when: due ? daysBetween(today, due) : null });
    sfx('good');
    setAdding(false);
    setWhenOpen(false);
    setText('');
  };
  const toggle = (t: Task) => {
    setData((d) => ({ ...d, items: d.items.map((x) => (x.id === t.id ? { ...x, done: x.done ? undefined : Date.now() } : x)) }));
    track('tool_action', { def: tool.def, kind: 'tasks', action: t.done ? 'undo' : 'done' });
    if (!t.done && open.length === 1) {
      sfx('win');
      confetti();
      toast(step ? 'Every step done' : 'List cleared');
    } else sfx(t.done ? 'back' : 'good');
  };
  const removeTask = (t: Task) => {
    setData((d) => ({ ...d, items: d.items.filter((x) => x.id !== t.id) }));
    setMenu(null);
    toast('Removed');
  };

  // Rows: with "today, soon, later" each group gets a small heading row.
  const rows: Row[] = [];
  if (cfg.groups === 'when') {
    const groups: [string, Task[]][] = [
      ['Today', open.filter((t) => t.due && t.due <= today)],
      ['Soon', open.filter((t) => t.due && t.due > today && daysBetween(today, t.due) <= 7)],
      ['Later', open.filter((t) => !t.due || daysBetween(today, t.due) > 7)],
    ];
    for (const [name, list] of groups) {
      if (!list.length) continue;
      rows.push({ kind: 'head', id: 'h-' + name, text: name });
      list.sort((a, b) => (a.due || '9').localeCompare(b.due || '9') || a.at - b.at).forEach((task) => rows.push({ kind: 'task', id: task.id, task }));
    }
  } else open.sort((a, b) => a.at - b.at).forEach((task) => rows.push({ kind: 'task', id: task.id, task }));

  const left = cfg.deadline ? daysBetween(today, cfg.deadline.day) : 0;
  const dateText = cfg.deadline ? parseDay(cfg.deadline.day).toLocaleDateString(dayWay(), { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  const bigOnly = cfg.deadline && cfg.open === 'count' && data.items.length === 0;

  return (
    <>
      <div className="scr-body">
        {cfg.deadline && (
          <div className={cx('td-count')} style={bigOnly ? { flex: 1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 6 } : undefined}>
            <span className="big" style={bigOnly ? { fontSize: 120 } : undefined}>
              {Math.abs(left)}
            </span>
            <span style={{ fontWeight: 640 }}>
              {left > 0 ? `${left === 1 ? 'day' : 'days'} to ${lower(cfg.deadline.label)}` : left === 0 ? `${cfg.deadline.label} is today` : `${Math.abs(left) === 1 ? 'day' : 'days'} since ${lower(cfg.deadline.label)}`}
              <span className="small muted" style={{ display: 'block' }}>
                {dateText}
              </span>
            </span>
          </div>
        )}
        {!bigOnly && (
          <PagedList
            items={rows}
            rowH={52}
            keyOf={(r) => r.id}
            empty={done.length ? 'Nothing left. Add the next one below.' : step ? 'Add the first step below.' : 'Nothing on the list. Add something below.'}
            render={(r) =>
              r.kind === 'head' ? (
                <div className="td-grp" style={{ height: 52 }}>
                  {r.text}
                </div>
              ) : (
                <div className={cx('r-row td-row')}>
                  <button type="button" className="row grow" style={{ appearance: 'none', border: 0, background: 'transparent', padding: 0, height: '100%', textAlign: 'left', minWidth: 0 }} aria-pressed={false} onClick={() => toggle(r.task)}>
                    <span className="td-check">
                      <I.check />
                    </span>
                    <span className="r-main">
                      <span className="r-title">{r.task.text}</span>
                    </span>
                  </button>
                  {r.task.due && <span className={cx('td-due', r.task.due < today && 'is-late')}>{dayLabel(r.task.due, today)}</span>}
                  <IconBtn label="More" onClick={() => setMenu(r.task)} style={{ width: 36, height: 36 }}>
                    <I.dots />
                  </IconBtn>
                </div>
              )
            }
          />
        )}
      </div>
      <div className="scr-foot">
        {done.length > 0 && (
          <Slab tone="flat" size="sm" onClick={() => setDoneOpen(true)}>
            {done.length} done
          </Slab>
        )}
        <Slab tone="acc" size="lg" sound="pick" onClick={() => setAdding(true)}>
          {step ? 'Add a step' : 'Add a to-do'}
        </Slab>
      </div>

      <TextSheet
        open={adding}
        onClose={() => setAdding(false)}
        onSave={(t) => {
          if (cfg.groups === 'when') {
            setText(t);
            setAdding(false);
            setWhenOpen(true);
          } else add(t);
        }}
        title={step ? 'Add a step' : 'Add a to-do'}
        placeholder={step ? 'For example: Book the test' : 'For example: Reply to Sam'}
        maxLength={80}
        cta={cfg.groups === 'when' ? 'Next' : 'Add'}
      />
      <Sheet open={whenOpen} onClose={() => setWhenOpen(false)} title="When?">
        <div className="t-menu">
          <Slab size="lg" sound="none" onClick={() => add(text, today)}>
            Today
          </Slab>
          <Slab size="lg" sound="none" onClick={() => add(text, addDays(today, 1))}>
            Tomorrow
          </Slab>
          <Slab size="lg" sound="none" onClick={() => add(text, addDays(today, 5))}>
            This week
          </Slab>
          <Slab size="lg" sound="none" onClick={() => add(text)}>
            Later
          </Slab>
        </div>
      </Sheet>
      <Sheet open={doneOpen} onClose={() => setDoneOpen(false)} title={`${done.length} done`} full>
        <PagedList
          items={done}
          rowH={52}
          keyOf={(t) => t.id}
          empty="Nothing here."
          render={(t) => (
            <button type="button" className="r-row td-row is-done" onClick={() => toggle(t)}>
              <span className="td-check">
                <I.check />
              </span>
              <span className="r-main">
                <span className="r-title">{t.text}</span>
              </span>
            </button>
          )}
        />
        <p className="small muted">Tap one to put it back on the list.</p>
        <Slab
          sound="back"
          onClick={() => {
            setData((d) => ({ ...d, items: d.items.filter((x) => !x.done) }));
            setDoneOpen(false);
            toast('Cleared');
          }}
        >
          Clear done items
        </Slab>
      </Sheet>
      <Sheet open={!!menu} onClose={() => setMenu(null)} title={menu?.text || ''}>
        <div className="t-menu">
          {cfg.groups === 'when' && menu && (
            <>
              <Slab onClick={() => (setData((d) => ({ ...d, items: d.items.map((x) => (x.id === menu.id ? { ...x, due: today } : x)) })), setMenu(null))}>Move to today</Slab>
              <Slab onClick={() => (setData((d) => ({ ...d, items: d.items.map((x) => (x.id === menu.id ? { ...x, due: undefined } : x)) })), setMenu(null))}>Move to later</Slab>
            </>
          )}
          <Slab sound="back" onClick={() => menu && removeTask(menu)}>
            Remove
          </Slab>
        </div>
      </Sheet>
    </>
  );
}

const lower = (s: string) => (/^The /.test(s) ? 't' + s.slice(1) : s);
