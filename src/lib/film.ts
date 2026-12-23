// ?film=1 (FILM in config.ts): which apps have been left once since the tab was opened. Their tips may come; until then they wait.
import { FILM } from '../config';

const left = (): string[] => {
  try {
    return (sessionStorage.getItem('film-left') || '').split(' ').filter(Boolean);
  } catch {
    return [];
  }
};
/** Whether this app's tips have to wait: it is being filmed, and has not been left yet. */
export const filming = (id: string): boolean => FILM && !left().includes(id);
/** It has been left, or somebody asked to see its tips. */
export function filmed(id: string): void {
  if (!FILM || left().includes(id)) return;
  try {
    sessionStorage.setItem('film-left', [...left(), id].slice(-60).join(' '));
  } catch {
    /* no storage: the tips wait, which only matters to somebody filming */
  }
}
