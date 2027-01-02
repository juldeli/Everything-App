// The shared kit. Every screen is built from these few parts.
import { type ButtonHTMLAttributes, type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { NATIVE } from '../config';
import { usePullDown } from '../lib/pull';
import { useDictate } from '../lib/dictate';
import { Ear } from './Ear';
import { VoiceGlow } from './VoiceGlow';
import { cx, fmt } from '../lib/util';
import { type MoStyle, type MoView, plantStage } from '../lib/momentum';
import { haptic } from '../lib/native';
import { moves } from '../lib/router';
import { sfx } from '../lib/sound';
import type { Hue } from '../recipe/types';

/* ---------- icons ---------- */
// Phosphor Icons 2.1.1, bold (https://phosphoricons.com, MIT).
const svg = (d: string) => (
  <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const I = {
  back: () => svg('M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z'),
  next: () => svg('M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z'),
  close: () => svg('M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z'),
  plus: () => svg('M228,128a12,12,0,0,1-12,12H140v76a12,12,0,0,1-24,0V140H40a12,12,0,0,1,0-24h76V40a12,12,0,0,1,24,0v76h76A12,12,0,0,1,228,128Z'),
  check: () => svg('M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z'),
  home: () => svg('M222.14,105.85l-80-80a20,20,0,0,0-28.28,0l-80,80A19.86,19.86,0,0,0,28,120v96a12,12,0,0,0,12,12h64a12,12,0,0,0,12-12V164h24v52a12,12,0,0,0,12,12h64a12,12,0,0,0,12-12V120A19.86,19.86,0,0,0,222.14,105.85ZM204,204H164V152a12,12,0,0,0-12-12H104a12,12,0,0,0-12,12v52H52V121.65l76-76,76,76Z'),
  dots: () => svg('M144,128a16,16,0,1,1-16-16A16,16,0,0,1,144,128ZM60,112a16,16,0,1,0,16,16A16,16,0,0,0,60,112Zm136,0a16,16,0,1,0,16,16A16,16,0,0,0,196,112Z'),
  user: () => svg('M234.38,210a123.36,123.36,0,0,0-60.78-53.23,76,76,0,1,0-91.2,0A123.36,123.36,0,0,0,21.62,210a12,12,0,1,0,20.77,12c18.12-31.32,50.12-50,85.61-50s67.49,18.69,85.61,50a12,12,0,0,0,20.77-12ZM76,96a52,52,0,1,1,52,52A52.06,52.06,0,0,1,76,96Z'),
  undo: () => svg('M236,144a68.07,68.07,0,0,1-68,68H80a12,12,0,0,1,0-24h88a44,44,0,0,0,0-88H61l27.52,27.51a12,12,0,0,1-17,17l-48-48a12,12,0,0,1,0-17l48-48a12,12,0,1,1,17,17L61,76H168A68.08,68.08,0,0,1,236,144Z'),
  trash: () => svg('M216,48H180V36A28,28,0,0,0,152,8H104A28,28,0,0,0,76,36V48H40a12,12,0,0,0,0,24h4V208a20,20,0,0,0,20,20H192a20,20,0,0,0,20-20V72h4a12,12,0,0,0,0-24ZM100,36a4,4,0,0,1,4-4h48a4,4,0,0,1,4,4V48H100Zm88,168H68V72H188ZM116,104v64a12,12,0,0,1-24,0V104a12,12,0,0,1,24,0Zm48,0v64a12,12,0,0,1-24,0V104a12,12,0,0,1,24,0Z'),
};

/* ---------- slab ---------- */
type SlabProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'card' | 'acc' | 'flat' | 'dashed';
  size?: 'sm' | 'md' | 'lg';
  wide?: boolean;
  sound?: 'tap' | 'pick' | 'back' | 'none';
};
export function Slab({ tone = 'card', size = 'md', wide, sound = 'tap', className, onClick, children, ...rest }: SlabProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cx('k-slab', tone !== 'card' && `is-${tone}`, size !== 'md' && `sz-${size}`, wide && 'is-wide', className)}
      onClick={(e) => {
        if (sound !== 'none') sfx(sound);
        onClick?.(e);
      }}
    >
      {children}
    </button>
  );
}

export function IconBtn({ label, children, className, ...rest }: SlabProps & { label: string }) {
  return (
    <Slab tone="flat" {...rest} className={cx('k-icon', className)} aria-label={label}>
      {children}
    </Slab>
  );
}

/* ---------- blob ---------- */
export function Blob({ emoji, hue, shape = 0, size = 64, blank, pulse }: { emoji?: string; hue?: Hue | null; shape?: number; size?: number; blank?: boolean; pulse?: boolean }) {
  return (
    <span
      className={cx('k-blob', `sh${Math.abs(shape) % 8}`, (blank || !hue) && 'is-blank', pulse && 'is-pulse')}
      data-hue={hue || undefined}
      style={{ ['--sz' as string]: `${size}px` }}
      aria-hidden="true"
    >
      {emoji || '?'}
    </span>
  );
}

/* ---------- sheet ---------- */
export const appEl = (): HTMLElement => document.getElementById('app') || document.body;

// For VoiceOver and a keyboard (22 December 2026; the sheets inside apps do the same, kit/v1/kit.js): a sheet that opens is where
// they are, and closing it puts them back on the button that opened it. An iPhone does not focus a button when it is tapped, so
// the last one pressed is remembered. After a tap no ring is drawn round it (data-quiet, in styles.css); after a key, one is.
let pressed: HTMLElement | null = null;
let byKey = false;
let tapAt: { x: number; y: number; at: number } | null = null; // the last tap of a finger, for hush() below
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => void (pressed = (e.target as Element | null)?.closest?.<HTMLElement>('button, a, [role="button"]') || null), true);
  document.addEventListener('click', (e) => void (e.detail && (tapAt = { x: e.clientX, y: e.clientY, at: Date.now() })), true);
  document.addEventListener('pointerdown', () => void (byKey = false), true);
  document.addEventListener('keydown', () => void (byKey = true), true);
}
export function useSheetFocus(open: boolean) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    // Opened from another sheet (the gear, then Report), whose button has gone with it: back to where that one came from.
    const from = pressed?.isConnected ? pressed : (document.activeElement as HTMLElement | null);
    const el = box.current;
    // Not when the sheet has put it somewhere already: a box to type in.
    if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
    return () => {
      const at = document.activeElement;
      if (!from?.isConnected || from === document.body || (at && at !== document.body && !el?.contains(at))) return;
      if (!byKey) {
        from.setAttribute('data-quiet', '');
        from.addEventListener('blur', () => from.removeAttribute('data-quiet'), { once: true });
      }
      from.focus({ preventScroll: true });
    };
  }, [open]);
  return box;
}

/** What is put on the page comes from its first place (`is-from` in its styles) and not from nowhere. A transition and never keyframes, so that whatever is
 *  asked of it on the way, it goes on from where it is (tests/halfway.py). For a layout effect, in the moment it is put there. */
export function comeUp(el: HTMLElement | null): void {
  if (!el) return;
  el.classList.add('is-from');
  void el.offsetWidth;
  el.classList.remove('is-from');
}

/** A tap has just closed a sheet: for a moment the spot under that finger takes no other, or the second of two quick taps lands on what lies behind and
 *  switches it (30 December 2026). Only that spot, so a tap anywhere else is heard at once. A finger already on it is waited for. */
let hushed: (() => void) | null = null;
function hush(): void {
  if (!tapAt || Date.now() - tapAt.at > 1000) return;
  hushed?.();
  const el = document.createElement('div');
  el.className = 'k-hush';
  el.setAttribute('aria-hidden', 'true');
  el.style.left = `${tapAt.x}px`;
  el.style.top = `${tapAt.y}px`;
  const gone = () => {
    window.clearTimeout(t);
    el.remove();
    if (hushed === gone) hushed = null;
  };
  const end = Date.now() + 350;
  let t = window.setTimeout(gone, 350);
  const wait = (ms: number) => (window.clearTimeout(t), (t = window.setTimeout(gone, ms)));
  el.onpointerdown = () => wait(1500);
  el.onpointerup = el.onpointercancel = () => wait(Math.max(60, end - Date.now()));
  el.onclick = () => undefined; // it answers taps, or an iPhone looks for something near it that does
  appEl().append(el);
  hushed = gone;
}

export function Sheet({
  open,
  onClose,
  title,
  top,
  full,
  action,
  look,
  children,
}: {
  open: boolean;
  /** Without one there is no way out but the buttons in it. */
  onClose?: () => void;
  title?: string;
  /** A look of its own: an app's menu takes that app's colours (pieces/AppMenu.tsx). */
  look?: { className: string; style?: React.CSSProperties };
  top?: boolean;
  full?: boolean;
  action?: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  // A sheet slides away when it closes instead of vanishing in one frame (21 Dec: the recording from Make it to the app
  // showed the AI question disappear at once). What it showed is kept for the 280 ms it takes. Not in automated tests,
  // which count sheets the moment they close (as screen changes are not animated there either).
  const [leaving, setLeaving] = useState(false);
  const last = useRef<{ children: ReactNode; title?: string; action?: ReactNode }>({ children, title, action });
  if (open) last.current = { children, title, action };
  // Known in the very picture it closes in: told a moment later, it was taken off the page and put back, and went on from nowhere (29 December 2026).
  const [was, setWas] = useState(open);
  if (was !== open) {
    setWas(open);
    setLeaving(!open && moves() && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches));
  }
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setLeaving(false), 280);
    return () => window.clearTimeout(t);
  }, [leaving]);
  const box = useSheetFocus(open);
  const wrap = useRef<HTMLDivElement>(null);
  const here = open || leaving;
  useLayoutEffect(() => {
    if (here) comeUp(wrap.current);
  }, [here]);
  usePullDown(box, open && !top && !!onClose, () => onClose?.());
  useLayoutEffect(() => (open ? hush : undefined), [open]);
  const beside = useRef(false); // the finger came down beside the sheet, and not in it to be drawn out
  // The second of two quick taps on what opened the sheet is not meant to shut it (2 January 2027: the kit's own sheets came and went that way).
  const since = useRef(0);
  useLayoutEffect(() => void (open && (since.current = performance.now())), [open]);
  if (!open && !leaving) return null;
  const shown = open ? { children, title, action } : last.current;
  return createPortal(
    <div
      ref={wrap}
      className={cx('k-sheet-wrap', top && 'is-top', full && 'is-full', !open && 'is-out')}
      aria-hidden={!open || undefined}
      onPointerDown={(e) => void (beside.current = e.target === e.currentTarget && performance.now() - since.current > 400)}
      onClick={(e) => {
        if (beside.current && e.target === e.currentTarget) onClose?.();
      }}
    >
      <div ref={box} tabIndex={-1} className={cx('k-sheet', look?.className)} style={look?.style} role="dialog" aria-modal="true" aria-label={shown.title}>
        <div className="k-sheet-head">
          <h2 className="h2 clip">{shown.title}</h2>
          {shown.action}
          {onClose && (
            <IconBtn label="Close" sound="back" onClick={onClose}>
              <I.close />
            </IconBtn>
          )}
        </div>
        <div className="k-sheet-body">{shown.children}</div>
      </div>
    </div>,
    appEl(),
  );
}

/* ---------- ring ---------- */
export function Ring({ value, max, size = 132, stroke = 13, state, children }: { value: number; max: number; size?: number; stroke?: number; state?: 'over' | 'hit' | null; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <div className={cx('k-ring', state && `is-${state}`)} style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle className="k-ring-bg" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle className="k-ring-fg" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - frac)} />
      </svg>
      <div className="k-ring-in">{children}</div>
    </div>
  );
}

/* ---------- tab bar ---------- */
export type Tab = { id: string; label: string; emoji: string };
export function Tabs({ tabs, value, onChange }: { tabs: Tab[]; value: string; onChange: (id: string) => void }) {
  return (
    <nav className="k-tabs">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          className={cx('k-tab', t.id === value && 'is-on')}
          aria-current={t.id === value ? 'page' : undefined}
          onClick={() => {
            sfx('tap');
            onChange(t.id);
          }}
        >
          <span aria-hidden="true">{t.emoji}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ---------- paged list: long lists become pages, never a scroll ---------- */
export function PagedList<T>({ items, rowH, render, keyOf, empty }: { items: T[]; rowH: number; render: (item: T, index: number) => ReactNode; keyOf: (item: T) => string; empty?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(0);
  const [page, setPage] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setH(el.clientHeight);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fitAll = Math.max(1, Math.floor(h / rowH));
  const per = items.length <= fitAll ? fitAll : Math.max(1, Math.floor((h - 38) / rowH));
  const pages = Math.max(1, Math.ceil(items.length / per));
  const p = Math.min(page, pages - 1);
  const slice = items.slice(p * per, p * per + per);
  return (
    <div className="k-paged" ref={ref} style={{ ['--rowh' as string]: `${rowH}px` }}>
      {items.length === 0 ? (
        <div className="k-empty">{empty}</div>
      ) : (
        <>
          <div className="k-paged-rows">
            {slice.map((it, i) => (
              <PagedRow key={keyOf(it)}>{render(it, p * per + i)}</PagedRow>
            ))}
          </div>
          {pages > 1 && (
            <div className="k-pager">
              <button type="button" aria-label="Previous page" disabled={p === 0} onClick={() => setPage(p - 1)}>
                <I.back />
              </button>
              <span className="num">
                {p + 1} of {pages}
              </span>
              <button type="button" aria-label="Next page" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>
                <I.next />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
const PagedRow = ({ children }: { children: ReactNode }) => <>{children}</>;

/* ---------- keypad ---------- */
export function Keypad({ value, onChange, dp = 0, maxLen = 7 }: { value: string; onChange: (v: string) => void; dp?: number; maxLen?: number }) {
  const press = (k: string) => {
    sfx('tap');
    if (k === 'del') return onChange(value.slice(0, -1));
    if (k === '.') {
      if (dp === 0 || value.includes('.')) return;
      return onChange((value || '0') + '.');
    }
    const [, frac] = value.split('.');
    if (frac !== undefined && frac.length >= dp) return;
    if (value.replace('.', '').length >= maxLen) return;
    onChange(value === '0' ? k : value + k);
  };
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', dp > 0 ? '.' : '', '0', 'del'];
  return (
    <div className="k-keys">
      {keys.map((k, i) =>
        k === '' ? (
          <span key={i} />
        ) : (
          <button key={k} type="button" className="k-slab k-key" aria-label={k === 'del' ? 'Delete' : k} onClick={() => press(k)}>
            {k === 'del' ? '⌫' : k}
          </button>
        ),
      )}
    </div>
  );
}

export function NumberSheet({
  open,
  onClose,
  onSave,
  title,
  unit,
  unitFirst,
  dp = 0,
  min = 0,
  max = 9999999,
  initial,
  hint,
  cta = 'Save',
}: {
  open: boolean;
  onClose: () => void;
  onSave: (n: number) => void;
  title: string;
  unit?: string;
  unitFirst?: boolean;
  dp?: number;
  min?: number;
  max?: number;
  initial?: number;
  hint?: string;
  cta?: string;
}) {
  const [v, setV] = useState('');
  useEffect(() => {
    if (open) setV(initial !== undefined ? String(initial) : '');
  }, [open, initial]);
  const n = parseFloat(v);
  const ok = v !== '' && !Number.isNaN(n) && n >= min && n <= max && n > 0;
  const tooLow = v !== '' && !Number.isNaN(n) && n < min;
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="k-keys-out">
        {unit && unitFirst && <span className="unit">{unit}</span>}
        <span className="big">{v === '' ? '0' : v}</span>
        {unit && !unitFirst && <span className="unit">{unit}</span>}
      </div>
      {(hint || tooLow) && (
        <p className="small muted" style={{ textAlign: 'center' }}>
          {tooLow ? `The lowest this takes is ${fmt(min)}.` : hint}
        </p>
      )}
      <Keypad value={v} onChange={setV} dp={dp} />
      <Slab tone="acc" size="lg" sound="pick" disabled={!ok} onClick={() => ok && onSave(n)}>
        {cta}
      </Slab>
    </Sheet>
  );
}

/* ---------- dictation: a microphone inside a text box ---------- */
/** The words of a text box, with a microphone in its corner where the iPhone app or the browser can turn speech into words. `stays`: this
 *  answer never leaves the phone, so the sound of it may not either (lib/dictate.ts). */
export function DictField({
  value,
  onChange,
  max,
  placeholder,
  multiline,
  autoFocus,
  onEnter,
  className,
  label,
  stays,
  onSay,
}: {
  /** What it says while it listens, and what went wrong: for a screen that has a place of its own for it. Without it, a line comes and goes under the box. */
  onSay?: (say: string, listening: boolean) => void;
  value: string;
  onChange: (v: string) => void;
  max: number;
  stays?: boolean;
  placeholder?: string;
  multiline?: boolean;
  autoFocus?: boolean;
  onEnter?: () => void;
  className?: string;
  label?: string;
}) {
  const d = useDictate(value, onChange, max, stays);
  const say = (d.on ? d.say : d.note) || '';
  useLayoutEffect(() => onSay?.(say, d.on), [say, d.on]); // eslint-disable-line react-hooks/exhaustive-deps
  // A line that is half out of sight at the top fades there.
  const over = (e: { currentTarget: HTMLTextAreaElement }) => e.currentTarget.toggleAttribute('data-over', e.currentTarget.scrollTop > 1);
  const typed = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => (d.typed(), onChange(e.target.value));
  return (
    <div className={cx('k-dict', multiline && 'is-multi')}>
      <div className="k-dict-box">
        {multiline ? (
          <textarea className={cx('k-input', className)} autoFocus={autoFocus} value={value} maxLength={max} placeholder={placeholder} aria-label={label} onChange={typed} onScroll={over} />
        ) : (
          <input
            className={cx('k-input', className)}
            autoFocus={autoFocus}
            value={value}
            maxLength={max}
            placeholder={placeholder}
            aria-label={label}
            enterKeyHint="done"
            onChange={typed}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onEnter?.();
            }}
          />
        )}
        {d.can && (
          <button type="button" className={cx('k-mic', d.on && 'on')} aria-label={d.on ? 'Stop dictating' : 'Dictate'} aria-pressed={d.on} onClick={d.toggle}>
            <Ear now={d.on ? 'hear' : 'mic'} />
          </button>
        )}
        <VoiceGlow on={d.hears} level={d.level} back={d.back} settle={d.settle} />
      </div>
      {say && !onSay && (
        <p className={cx('k-dict-note small', d.on ? 'is-on' : 'muted')} role="status">
          {say}
        </p>
      )}
    </div>
  );
}

/* ---------- text sheet (opens at the top so the keyboard never covers it) ---------- */
export function TextSheet({
  open,
  onClose,
  onSave,
  title,
  placeholder,
  initial = '',
  cta = 'Save',
  note,
  maxLength = 40,
  multiline,
  dictate,
  extra,
}: {
  extra?: React.ReactNode;
  open: boolean;
  onClose: () => void;
  onSave: (text: string) => void;
  title: string;
  placeholder?: string;
  initial?: string;
  cta?: string;
  note?: string;
  maxLength?: number;
  multiline?: boolean;
  dictate?: boolean | 'stays';
}) {
  const [v, setV] = useState(initial);
  // Its words are in it from its first picture: put there a moment later, Save came in grey and turned black on the way (30 December 2026).
  const [was, setWas] = useState(open ? initial : null);
  const now = open ? initial : null;
  if (was !== now) {
    setWas(now);
    if (now !== null) setV(now);
  }
  const ok = v.trim().length > 0;
  const save = () => ok && onSave(v.trim());
  return (
    <Sheet open={open} onClose={onClose} title={title} top>
      {dictate ? (
        <DictField value={v} onChange={setV} max={maxLength} placeholder={placeholder} multiline={multiline} autoFocus onEnter={save} label={title} stays={dictate === 'stays'} />
      ) : multiline ? (
        <textarea className="k-input" autoFocus value={v} maxLength={maxLength} placeholder={placeholder} onChange={(e) => setV(e.target.value)} />
      ) : (
        <input
          className="k-input"
          autoFocus
          value={v}
          maxLength={maxLength}
          placeholder={placeholder}
          enterKeyHint="done"
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
          }}
        />
      )}
      {note && <p className="small muted">{note}</p>}
      <Slab tone="acc" size="lg" sound="pick" disabled={!ok} onClick={save}>
        {cta}
      </Slab>
      {extra}
    </Sheet>
  );
}

/* ---------- toast ---------- */
let toastMsg: { text: string; n: number; undo?: () => void } | null = null;
const toastSubs = new Set<() => void>();
let toastTimer = 0;
/** `undo`: a button at its end that takes back what was done. Such a note stays longer. */
/** Puts the note away: where it would lie on what it speaks of. */
export function untoast(): void {
  if (!toastMsg) return;
  toastMsg = null;
  window.clearTimeout(toastTimer);
  toastSubs.forEach((f) => f());
}
export function toast(text: string, undo?: () => void): void {
  toastMsg = { text, n: (toastMsg?.n || 0) + 1, undo };
  toastSubs.forEach((f) => f());
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastMsg = null;
    toastSubs.forEach((f) => f());
  }, stays(text, undo));
}
const stays = (text: string, undo?: () => void): number => Math.max(undo ? 6000 : 2600, text.length * 45); // a longer one stays long enough to be read
/** Where the note sits: at the bottom, by the thumb, above whatever stands still there (a button at the foot, a bar), and over a list, which
 *  can be moved. An app of theirs may have its own bar down there, and we cannot see into it: above that. */
function placeNote(el: HTMLElement): void {
  const app = el.closest('.app');
  if (!app) return;
  const box = app.getBoundingClientRect();
  const first = parseFloat(getComputedStyle(el).bottom) || 16;
  const tall = el.offsetHeight;
  const moves = (e: Element | null): boolean => {
    for (let a = e; a && a !== app; a = a.parentElement) if (a.scrollHeight > a.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(a).overflowY)) return true;
    return false;
  };
  let up = first;
  for (let n = 0; n < 8; n++) {
    const low = box.bottom - up;
    let top = Infinity;
    for (const fx of [0.08, 0.3, 0.5, 0.7, 0.92])
      for (const y of [low - 2, low - tall / 2, low - tall + 2])
        for (const hit of document.elementsFromPoint(box.left + box.width * fx, y)) {
          if (el.contains(hit)) continue;
          const it = hit.closest('button, a, input, textarea, [role="button"], [role="switch"], label');
          if (it && app.contains(it) && !moves(it) && it.getBoundingClientRect().height < 160) top = Math.min(top, it.getBoundingClientRect().top);
          break; // only what can be seen there
        }
    if (top === Infinity) break;
    up = box.bottom - top + 12;
    if (up + tall > box.height * 0.6) {
      up = first; // buttons all the way up: it has to lie over something
      break;
    }
  }
  el.style.bottom = `${up}px`;
}
export function ToastHost() {
  const m = useSyncExternalStore(
    (f) => {
      toastSubs.add(f);
      return () => toastSubs.delete(f);
    },
    () => toastMsg,
  );
  if (!m) return null;
  return <ToastNote key={m.n} text={m.text} undo={m.undo} />;
}
/** One note at the bottom, by the thumb, as Redfin and the kit's own have it (25 December 2026; it was a pill at the top). It goes by itself, or can
 *  be swiped away, down or to either side (Julian, 16 December). */
function ToastNote({ text, undo }: { text: string; undo?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const d = useRef<{ x: number; y: number; ax: '' | 'x' | 'y'; dx: number; dy: number; id: number } | null>(null);
  const gone = () => {
    toastMsg = null;
    window.clearTimeout(toastTimer);
    toastSubs.forEach((f) => f());
  };
  useLayoutEffect(() => {
    if (ref.current) placeNote(ref.current);
  }, []);
  return (
    <div
      ref={ref}
      className="k-toast"
      style={{ '--stays': `${stays(text, undo)}ms` } as CSSProperties}
      role="status"
      onPointerDown={(e) => {
        d.current = { x: e.clientX, y: e.clientY, ax: '', dx: 0, dy: 0, id: e.pointerId };
        window.clearTimeout(toastTimer);
      }}
      onPointerMove={(e) => {
        const g = d.current;
        const el = ref.current;
        if (!g || !el || g.id !== e.pointerId) return;
        const mx = e.clientX - g.x;
        const my = e.clientY - g.y;
        if (!g.ax) {
          if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
          g.ax = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
          try {
            el.setPointerCapture(e.pointerId);
          } catch {
            /* fine */
          }
        }
        g.dx = g.ax === 'x' ? mx : 0;
        g.dy = g.ax === 'y' ? (my > 0 ? my : my / 4) : 0;
        el.style.transition = 'none';
        el.style.animation = 'none';
        el.style.translate = `${g.dx}px ${g.dy}px`;
        el.style.opacity = String(Math.max(0.2, 1 - Math.abs(g.dx) / 220 - Math.max(0, g.dy) / 80));
      }}
      onPointerUp={() => {
        const g = d.current;
        const el = ref.current;
        d.current = null;
        if (!g || !el) return;
        el.style.transition = '';
        if (g.ax && (Math.abs(g.dx) > 70 || g.dy > 18)) {
          el.style.translate = g.ax === 'x' ? `${g.dx > 0 ? 120 : -120}% 0` : '0 160%';
          el.style.opacity = '0';
          window.setTimeout(gone, 220);
          return;
        }
        el.style.translate = '';
        el.style.opacity = '';
        toastTimer = window.setTimeout(gone, 1600);
      }}
      onPointerCancel={() => {
        const el = ref.current;
        d.current = null;
        if (el) {
          el.style.translate = '';
          el.style.opacity = '';
        }
        toastTimer = window.setTimeout(gone, 1600);
      }}
    >
      {text}
      {undo && (
        <button type="button" className="k-toast-do" onClick={() => (gone(), undo())}>
          Undo
        </button>
      )}
    </div>
  );
}

/* ---------- switch ---------- */
export function Switch({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="k-switch"
      onClick={() => {
        sfx('tap');
        if (NATIVE) void haptic('light'); // as every switch on an iPhone does
        onChange(!on);
      }}
    />
  );
}

/* ---------- confetti: one burst for the moments that earn it ---------- */
let fire: (() => void) | null = null;
export const confetti = (): void => fire?.();
export function ConfettiHost() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(0);
  useEffect(() => {
    fire = () => setOn((n) => n + 1);
    return () => {
      fire = null;
    };
  }, []);
  useEffect(() => {
    const cv = ref.current;
    if (!on || !cv) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const g = cv.getContext('2d');
    if (!g) return;
    const w = (cv.width = cv.clientWidth * 2);
    const h = (cv.height = cv.clientHeight * 2);
    const cols = ['#ef4438', '#f47a12', '#f5c21b', '#27ae55', '#0fa39c', '#2a86f0', '#6b52f0', '#ec4594'];
    const ps = Array.from({ length: 90 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * w * 0.3,
      y: h * 0.42,
      vx: (Math.random() - 0.5) * 26,
      vy: -Math.random() * 30 - 8,
      s: 8 + Math.random() * 12,
      r: Math.random() * 6,
      c: cols[Math.floor(Math.random() * cols.length)],
    }));
    let raf = 0;
    let t = 0;
    const step = () => {
      t += 1;
      g.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.vy += 1.1;
        p.x += p.vx;
        p.y += p.vy;
        p.r += 0.2;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.r);
        g.fillStyle = p.c;
        g.globalAlpha = Math.max(0, 1 - t / 80);
        g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        g.restore();
      }
      if (t < 80) raf = requestAnimationFrame(step);
      else g.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return <canvas ref={ref} className="k-confetti" aria-hidden="true" />;
}

/* ---------- momentum chip ---------- */
export function Momentum({ style, view }: { style: MoStyle; view: MoView }) {
  if (style === 'plain') return null;
  if (style === 'streak')
    return (
      <span className="k-mo" title="Days in a row">
        <span aria-hidden="true">🔥</span>
        <span className="num">{view.streak === 1 ? '1 day' : `${view.streak} days`}</span>
        {view.state.freezes > 0 && (
          <span className="small muted" title="A freeze covers one missed day">
            🧊 {view.state.freezes}
          </span>
        )}
      </span>
    );
  if (style === 'plant') {
    const s = plantStage(view.total);
    return (
      <span className="k-mo">
        <span aria-hidden="true" style={{ fontSize: 22 }}>
          {s.emoji}
        </span>
        <span>{s.label}</span>
        <span className="small muted num">{view.total === 1 ? '1 good day' : `${view.total} good days`}</span>
      </span>
    );
  }
  const today = (new Date().getDay() + 6) % 7;
  return (
    <span className="k-mo" aria-label="This week">
      <span className="k-mo-week">
        {view.week.map((d, i) => (
          <i key={i} className={cx('k-mo-dot', d === 'good' && 'is-good', d === 'frozen' && 'is-frozen', d === 'off' && 'is-off', i === today && 'is-today')} />
        ))}
      </span>
      <span className="small muted num">{view.week.filter((d) => d === 'good').length} this week</span>
    </span>
  );
}
