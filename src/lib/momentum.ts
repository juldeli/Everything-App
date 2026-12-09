// "What keeps you coming back": streaks that forgive a missed day.
// A broken streak makes people quit, so each tool starts with one freeze,
// earns another every 7 days in a row, and holds two at most. A freeze is
// spent automatically on a day that was due but missed.
import { addDays, dayKey, daysBetween, weekStart } from './util';

export type MoStyle = 'streak' | 'rings' | 'plant' | 'plain';

export type MoState = {
  frozen: string[]; // days a freeze covered
  freezes: number; // freezes in hand
  settled: string; // last day already checked for misses
  granted: number; // how many 7-day rewards this streak has paid out
};

export const MO0: MoState = { frozen: [], freezes: 1, settled: '', granted: 0 };

export type MoView = {
  state: MoState;
  streak: number;
  total: number; // good days ever (drives the plant)
  week: ('good' | 'frozen' | 'miss' | 'todo' | 'off')[]; // Monday to Sunday of this week
  todayGood: boolean;
};

type Fns = {
  good: (day: string) => boolean; // did they do it that day
  due: (day: string) => boolean; // was that day meant to count
  first: string; // first day the tool existed
  goodDays: string[]; // every good day, for the total
};

export function momentum(prev: MoState | undefined, f: Fns, today: string = dayKey()): MoView {
  const state: MoState = { ...MO0, ...(prev || {}), frozen: [...(prev?.frozen || [])] };
  const yesterday = addDays(today, -1);

  // Spend freezes on missed days since the last check (never on today: today can still be done).
  let from = state.settled ? addDays(state.settled, 1) : f.first;
  if (daysBetween(from, yesterday) > 60) from = addDays(yesterday, -60);
  for (let d = from; daysBetween(d, yesterday) >= 0; d = addDays(d, 1)) {
    if (f.due(d) && !f.good(d) && !state.frozen.includes(d) && state.freezes > 0 && daysBetween(f.first, d) >= 0) {
      state.frozen.push(d);
      state.freezes -= 1;
    }
  }
  if (daysBetween(state.settled || '2000-01-01', yesterday) > 0) state.settled = yesterday;

  const todayGood = f.good(today);
  let streak = 0;
  let d = todayGood ? today : yesterday;
  for (let i = 0; i < 400; i++) {
    if (daysBetween(f.first, d) < 0) break;
    if (!f.due(d)) {
      d = addDays(d, -1);
      continue;
    }
    if (f.good(d) || state.frozen.includes(d)) {
      streak += 1;
      d = addDays(d, -1);
    } else break;
  }

  if (streak === 0) state.granted = 0;
  const earned = Math.floor(streak / 7);
  if (earned > state.granted) {
    state.freezes = Math.min(2, state.freezes + (earned - state.granted));
    state.granted = earned;
  }
  if (state.frozen.length > 90) state.frozen = state.frozen.slice(-90);

  const mon = weekStart(today);
  const week: MoView['week'] = [];
  for (let i = 0; i < 7; i++) {
    const day = addDays(mon, i);
    if (!f.due(day)) week.push('off');
    else if (f.good(day)) week.push('good');
    else if (state.frozen.includes(day)) week.push('frozen');
    else if (daysBetween(day, today) > 0 && daysBetween(f.first, day) >= 0) week.push('miss');
    else week.push('todo');
  }

  return { state, streak, total: f.goodDays.length, week, todayGood };
}

/** True when two momentum states would save the same thing. */
export function sameMo(a: MoState | undefined, b: MoState): boolean {
  return !!a && a.freezes === b.freezes && a.settled === b.settled && a.granted === b.granted && a.frozen.length === b.frozen.length;
}

export function plantStage(total: number): { emoji: string; label: string } {
  if (total >= 30) return { emoji: '🌳', label: 'Fully grown' };
  if (total >= 14) return { emoji: '🌲', label: 'Young tree' };
  if (total >= 7) return { emoji: '🪴', label: 'Potted up' };
  if (total >= 3) return { emoji: '🌿', label: 'Leafing' };
  if (total >= 1) return { emoji: '🌱', label: 'Sprout' };
  return { emoji: '🫘', label: 'Seed' };
}
