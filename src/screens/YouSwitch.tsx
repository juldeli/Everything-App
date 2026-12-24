// Which You there is: since 24 December 2026 the one matched to Cash App's account screen (You2.tsx), for everybody. On the web link ?you=2 is the
// other one that was drawn, and ?you=0 the one before. That one is a file of its own, fetched only with its switch, and the iPhone app has it not.
import { type ComponentType, useEffect, useState } from 'react';
import { YOU } from '../config';
import { You2 } from './You2';

const before = import.meta.env.VITE_NATIVE !== '1' && !YOU ? import('./You') : null;
let here: ComponentType | null = null;
void before?.then((m) => (here = m.You));

export function You() {
  const [Old, set] = useState<ComponentType | null>(() => here);
  useEffect(() => {
    if (!Old) void before?.then((m) => set(() => m.You));
  }, [Old]);
  if (!before) return <You2 />;
  return Old ? <Old /> : <div className="scr" />;
}
