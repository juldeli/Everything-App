// Which You there is (23 December 2026): today's, or the one matched to a real app's (You2.tsx) with ?you=1 or ?you=2 on the web link.
// The new one is a file of its own, fetched at the start and only with the switch, and the iPhone app has neither it nor its styles.
import { type ComponentType, useEffect, useState } from 'react';
import { YOU } from '../config';
import { You as Today } from './You';

const coming = import.meta.env.VITE_NATIVE !== '1' && YOU ? import('./You2') : null;
let here: ComponentType | null = null;
void coming?.then((m) => (here = m.You2));

export function You() {
  const [Next, set] = useState<ComponentType | null>(() => here);
  useEffect(() => {
    if (!Next) void coming?.then((m) => set(() => m.You2));
  }, [Next]);
  if (!coming) return <Today />;
  return Next ? <Next /> : <div className="scr" />; // the link opened on You itself, and its file is on its way
}
