// An app made with one thing left out, in the App Store version (22 December 2026, row 2.1 of tests/launch.md): one line over it when it
// opens, there until they tap OK, and in the app's own menu for as long as they have it. The words are our server's (WORDS in supabase/functions/make/rules.ts), and name something they asked
// for: so a recording stars them out (data-own, lib/track.ts).
import '../sheets.css';
import { remove, useStore, write } from '../lib/store';
import { Slab } from '../ui/kit';

const key = (id: string): string => 'app-left:' + id;
const seen = (id: string): string => 'app-left-ok:' + id; // they tapped OK: from then on it stands in the app's menu alone
/** The lines that came with the parts of one app: the wish, what they answered, what they asked for on top. */
export function saveLeft(id: string, lines: (string | undefined)[]): void {
  const all = [...new Set(lines.filter(Boolean))].join(' ');
  remove(seen(id));
  if (all) write(key(id), all);
  else remove(key(id));
}

export function LeftLine({ id }: { id: string }) {
  const say = useStore<string>(key(id), '');
  const ok = useStore<boolean>(seen(id), false);
  if (!say || ok) return null;
  return (
    <div className="ap-fault" role="status">
      <p data-own>{say}</p>
      <span>
        <Slab tone="acc" sound="pick" onClick={() => write(seen(id), true)}>
          OK
        </Slab>
      </span>
    </div>
  );
}

/** The same line in the app's menu (screens/ToolHost.tsx), for as long as they have the app. */
export function LeftNote({ id }: { id: string }) {
  const say = useStore<string>(key(id), '');
  return say ? (
    <p className="sh-small" data-own>
      {say}
    </p>
  ) : null;
}
