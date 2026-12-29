// How much one app may keep, and how it is counted (28 December 2026: a full app said "added to snacks" and kept nothing).
//
// Its words and its photos are counted apart, and a photo kept twice counts once, as it is stored once (lib/pics.ts). The values come as text
// from a big app and as they are from a small one (host.set in lib/make.ts); both are weighed as text.

/** What one app may keep in words and numbers: some 20,000 studied flashcards, or many years of anything else. */
export const ROOM = 6_000_000;
/** And in photos: about 1,000 of them. */
export const ROOM_PICS = 15_000_000;

export type Weight = { text: number; pics: number };
const IMG = '"data:image/';
/** A picture shorter than this is a drawing in the app's own words, and stays where it is. */
export const PIC_MIN = 2000;

/** `json`: a value as text. A photo is counted once, however often it is in there. */
export function weigh(json: string): Weight {
  let pics = 0;
  let text = json.length;
  const seen = new Set<string>();
  for (let i = json.indexOf(IMG); i >= 0; ) {
    const end = json.indexOf('"', i + 1);
    if (end < 0) break;
    // Inside a text, or the name of something: no photo, and it is stored where it stands.
    const photo = json[i - 1] !== '\\' && json[end + 1] !== ':';
    const long = end - i - 1;
    if (photo && long >= PIC_MIN) {
      text -= long;
      const one = json.slice(i + 1, end);
      if (!seen.has(one)) {
        seen.add(one);
        pics += long;
      }
    }
    i = json.indexOf(IMG, photo ? end + 1 : i + 1);
  }
  return { text, pics };
}

/** Nested deeper than any app has reason to: the phone's own ways of keeping things stop at some depth, and so does the search for photos. */
export function tooDeep(v: unknown, deep = 0): boolean {
  if (!v || typeof v !== 'object') return false;
  return deep >= 60 || Object.values(v).some((x) => tooDeep(x, deep + 1));
}

export const sumOf = (all: Iterable<Weight>): Weight => {
  const sum = { text: 0, pics: 0 };
  for (const w of all) {
    sum.text += w.text;
    sum.pics += w.pics;
  }
  return sum;
};

/** Whether this may be kept. Making it smaller always may, or a full app could never be emptied. */
export const fitsIn = (now: Weight, was: Weight): boolean => (now.text <= ROOM || now.text < was.text) && (now.pics <= ROOM_PICS || now.pics < was.pics);

/** How full it is, in hundredths, and of what. */
export function fullness(w: Weight): { pc: number; photos: boolean } {
  const t = w.text / ROOM;
  const p = w.pics / ROOM_PICS;
  return { pc: Math.floor(Math.max(t, p) * 100), photos: p > t };
}
/** The step it has come to: said once for each, and again only after it has been well below. */
export const stepOf = (pc: number): 0 | 80 | 95 => (pc >= 95 ? 95 : pc >= 80 ? 80 : 0);
export const nearlyWords = (pc: number, photos: boolean): string => `This app is ${pc}% full${photos ? ' of photos' : ''}. Delete ${photos ? 'some photos' : 'things'} you no longer need to make room`;
export const fullWords = (photos: boolean): string => (photos ? 'Not saved. This app has no room for more photos. Delete some, then try again' : 'Not saved. This app is full. Delete some things in it, then try again');
