// An app made with one thing left out, in the App Store version (22 December 2026, row 2.1 of tests/launch.md): one line over it when it
// opens, there until they tap OK. The words are our server's (WORDS in supabase/functions/make/rules.ts), and name something they asked
// for: so a recording stars them out (data-own, lib/track.ts).
import '../sheets.css';
import { remove, useStore, write } from '../lib/store';
import { Slab } from '../ui/kit';

const key = (id: string): string => 'app-left:' + id;
/** The lines that came with the parts of one app: the wish, what they answered, what they asked for on top. */
export function saveLeft(id: string, lines: (string | undefined)[]): void {
  const all = [...new Set(lines.filter(Boolean))].join(' ');
  if (all) write(key(id), all);
  else remove(key(id));
}

export function LeftLine({ id }: { id: string }) {
  const say = useStore<string>(key(id), '');
  if (!say) return null;
  return (
    <div className="ap-fault" role="status">
      <p data-own>{say}</p>
      <span>
        <Slab tone="acc" sound="pick" onClick={() => remove(key(id))}>
          OK
        </Slab>
      </span>
    </div>
  );
}
