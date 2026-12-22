// Apps switched off for everyone (22 December 2026, the Apple approval order): one ready-made app, or one app the AI wrote,
// can be stopped from our server with no new version. The list comes with the ping at every start (lib/ai.ts); what goes on
// it is said in supabase/functions/_shared/blocked.ts, whose page hash this uses. No list yet means nothing is off.
import { pageHash } from '../../supabase/functions/_shared/blocked';
import type { Tool } from '../recipe/types';
import { withoutName } from './keep';
import { aiKitOf } from './kit';
import { read } from './store';
import { modelIdOf } from './tour';

export const OFF_KEY = 'apps-off'; // written by bootAi in lib/ai.ts
export type AppsOff = { models?: string[]; pages?: string[] } | null;

export const modelIsOff = (id: string, off: AppsOff = read<AppsOff>(OFF_KEY, null)): boolean => !!off?.models?.includes(id);

/**
 * Whether this app is switched off: by the ready-made app it started from, or by its page as a report would send it (with the
 * AI's own name for it, not one they typed). The page is hashed only when there is a page on the list.
 */
export function appIsOff(tool: Tool, html: string, off: AppsOff): boolean {
  if (!html || !off) return false;
  const m = aiKitOf(html) ? null : modelIdOf(html);
  return (!!m && modelIsOff(m, off)) || (!!off.pages?.length && off.pages.includes(pageHash(withoutName(tool, html).html)));
}
