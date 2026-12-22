// The mark on an app the AI wrote or changed: on the bar above it, on its card in the library and in "My mini apps" (22 December
// 2026, row 3.1 of tests/launch.md). One of our own ready-made apps carries none while it is as it came (ours() in lib/host.ts);
// the moment the AI has changed a word of one, it does. Only in the App Store version.
import '../sheets.css';
import { useEffect, useMemo, useState } from 'react';
import { NATIVE, STORE } from '../config';
import { ours } from '../lib/host';
import { aiKitOf } from '../lib/kit';
import { useAppPage } from '../lib/plans';
import { modelIdOf } from '../lib/tour';
import { AI_DEF } from '../recipe/plan';
import type { Tool } from '../recipe/types';

/**
 * Whether the AI wrote or changed this app. Only a page that says it is one of ours has to be looked at closely (a few
 * thousandths of a second each), so a long library does that once its cards are on the screen, and until then says nothing.
 */
export function useAiMade(tool: Tool): boolean {
  const html = useAppPage(tool.id); // however it is kept: as a page, or as a description (lib/plans.ts)
  const looks = useMemo(() => !!html && !aiKitOf(html) && !!modelIdOf(html), [html]);
  const [seen, setSeen] = useState<{ html: string; ai: boolean } | null>(null);
  useEffect(() => {
    if (!STORE || !looks) return;
    const t = window.setTimeout(() => setSeen({ html, ai: !ours(html) }), 0);
    return () => window.clearTimeout(t);
  }, [html, looks]);
  if (!STORE) return false;
  if (tool.cfg.kind !== 'app') return !NATIVE && tool.def === AI_DEF; // a tool made by tapping, on the web link only: some of those the AI planned
  return !!html && (looks ? seen?.html === html && seen.ai : true);
}

export function AiMade({ tool }: { tool: Tool }) {
  return useAiMade(tool) ? <span className="sh-ai">AI-made</span> : null;
}
