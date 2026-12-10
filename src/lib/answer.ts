// Marking a typed answer against the back of a card. Forgiving about the things that are not the point
// (capitals, spaces, punctuation, a note in brackets), and when a card lists several answers ("to have, to own")
// any one of them will do. Accents are the point for someone learning a language, so `strict` decides those.
export type Mark = 'right' | 'close' | 'wrong';

const tidy = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[.,;:!?¡¿"'’‘“”\-–—_/\\()[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const noNotes = (s: string): string => s.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ');
const noAccents = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Every way of writing the answer that counts as right, tidied. */
export function wanted(answer: string): string[] {
  const whole = [answer, noNotes(answer)];
  const parts = noNotes(answer).split(/\s*[;/|,]\s*|\s+or\s+/i);
  return Array.from(new Set([...whole, ...parts].map(tidy).filter(Boolean)));
}

/** 'close' means right but for the accents: it counts as right unless `strict`, and the screen shows the proper spelling. */
export function mark(typed: string, answer: string, strict = false): Mark {
  const t = tidy(typed);
  if (!t) return 'wrong';
  const want = wanted(answer);
  if (want.includes(t)) return 'right';
  if (want.map(noAccents).includes(noAccents(t))) return strict ? 'wrong' : 'close';
  return 'wrong';
}
