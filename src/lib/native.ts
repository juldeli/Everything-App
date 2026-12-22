// What only the iPhone app can do: a real buzz, a daily reminder for any tool, and keeping everything in the phone's own
// app storage. Each piece is loaded only in the iPhone build (NATIVE), so the web link carries none of it.
//
// Reminders come from this app, never from an app the AI wrote: those stay sealed off from everything on the phone
// (App Review Guidelines 4.7.2), and the AI is told they have no notifications of their own.
import { NATIVE } from '../config';
import { go } from './router';
import { read, write } from './store';

export async function haptic(kind: 'light' | 'medium' | 'success' | 'error'): Promise<void> {
  if (!NATIVE) return;
  try {
    const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics');
    if (kind === 'success') await Haptics.notification({ type: NotificationType.Success });
    else if (kind === 'error') await Haptics.notification({ type: NotificationType.Error });
    else await Haptics.impact({ style: kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light });
  } catch {
    /* no buzz on this phone */
  }
}

export type Reminder = { h: number; m: number };
const KEY = 'reminders';
export const REMINDER_TIMES: { label: string; at: Reminder }[] = [
  { label: 'Morning, 8:00', at: { h: 8, m: 0 } },
  { label: 'Lunchtime, 12:30', at: { h: 12, m: 30 } },
  { label: 'After school or work, 17:00', at: { h: 17, m: 0 } },
  { label: 'Evening, 20:00', at: { h: 20, m: 0 } },
];
export const reminderOf = (toolId: string): Reminder | null => read<Record<string, Reminder>>(KEY, {})[toolId] || null;
export const timeText = (r: Reminder): string => `${r.h}:${String(r.m).padStart(2, '0')}`;

/** A whole number for each tool, which the phone uses to find its reminder again. */
const idOf = (toolId: string): number => {
  let h = 7;
  for (const c of toolId) h = (h * 31 + c.charCodeAt(0)) | 0;
  return (Math.abs(h) % 2000000000) + 1;
};

/** Sets a daily reminder for one tool, or with null takes it away. False if the phone does not allow notifications. */
export async function setReminder(tool: { id: string; name: string }, at: Reminder | null): Promise<boolean> {
  if (!NATIVE) return false;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const id = idOf(tool.id);
    await LocalNotifications.cancel({ notifications: [{ id }] }).catch(() => undefined);
    const all = { ...read<Record<string, Reminder>>(KEY, {}) };
    if (!at) {
      delete all[tool.id];
      write(KEY, all);
      return true;
    }
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return false;
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title: tool.name,
          body: 'Your daily reminder. Tap to open it.',
          schedule: { on: { hour: at.h, minute: at.m }, allowWhileIdle: true },
          extra: { tool: tool.id },
        },
      ],
    });
    all[tool.id] = at;
    write(KEY, all);
    return true;
  } catch {
    return false;
  }
}

/** For "Reset the app": every reminder goes with the tools. */
export async function clearReminders(): Promise<void> {
  if (!NATIVE) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const { notifications } = await LocalNotifications.getPending();
    if (notifications.length) await LocalNotifications.cancel({ notifications: notifications.map((n) => ({ id: n.id })) });
  } catch {
    /* nothing to clear */
  }
}

/** At start-up on the iPhone: a tapped reminder opens its tool. */
export async function nativeBoot(): Promise<void> {
  if (!NATIVE) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.addListener('localNotificationActionPerformed', (a) => {
      const id = (a.notification.extra as { tool?: unknown } | undefined)?.tool;
      if (typeof id === 'string' && /^[a-z0-9]{4,24}$/.test(id)) go('t/' + id);
    });
  } catch {
    /* no notifications on this phone */
  }
}

/** Where the phone is during a run or a walk, in the iPhone app: the shell's own few lines (Place, in Bridge.swift), "while
 *  using" only, so it measures while the app is open and the screen is kept on. Until 22 December 2026 a plug-in kept it going
 *  with the screen locked, which needs "always" and background location: a mini app is not reason enough for that at Apple.
 *  Each fix goes only to the app that asked; nothing is sent anywhere. Returns a function that stops it, or null off the
 *  iPhone app. */
export type Fix = { lat: number; lon: number; acc: number; alt: number | null; spd: number | null; t: number };
export async function watchRun(onFix: (f: Fix) => void, onErr: (why: 'denied' | 'unavailable') => void): Promise<(() => void) | null> {
  if (!NATIVE) return null;
  type Said = Partial<Fix> & { error?: 'denied' | 'unavailable' };
  const { registerPlugin } = await import('@capacitor/core');
  const shell = registerPlugin<{
    placeStart(): Promise<void>;
    placeStop(): Promise<void>;
    addListener(e: 'place', f: (p: Said) => void): Promise<{ remove(): Promise<void> }>;
  }>('EverythingShell');
  try {
    const ear = await shell.addListener('place', (p) => {
      if (p.error) return onErr(p.error);
      if (typeof p.lat === 'number' && typeof p.lon === 'number') onFix({ lat: p.lat, lon: p.lon, acc: p.acc ?? 0, alt: p.alt ?? null, spd: p.spd ?? null, t: p.t || Date.now() });
    });
    await shell.placeStart();
    return () => {
      void ear.remove().catch(() => {});
      void shell.placeStop().catch(() => {});
    };
  } catch {
    onErr('unavailable');
    return () => {};
  }
}
