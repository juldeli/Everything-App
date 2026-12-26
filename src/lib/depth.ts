// Depth, a test switch (20 December 2026; Julian, voice: "the most important part is the depth, the visual depth").
// ?depth=1 on a link turns it on for that tab (kept until ?depth=0 or the tab closes): pages built on the kit then get
// kit/v1/depth.css and depth.js written in after the kit, and the 3D pictures of public/kit3d. Off, every page is
// exactly what it was.
// 21 December 2026 (Julian: "sure do what you want with the depth"): depth is on for the three apps that scored higher with
// it blind (calories, habits, meals), known by the store key their script declares. ?depth=0 turns it off for the tab, and
// ?depth=1 still turns it on for every kit page, to try it on the others.
import { LINK } from '../config';

const DEPTH_ON = ["'calories:v1'", "'habits:v2'", "'meals:v1'"];

export function depthOn(html = ''): boolean {
  const force = LINK?.kept('depth', 'depth', ['1', '0']);
  if (force === '1') return true;
  if (force === '0') return false;
  return depthByDefault(html);
}

/** Whether a page is one of the apps that have depth without any switch. */
export function depthByDefault(html: string): boolean {
  const s = String(html || '');
  // The calm designs (25 December 2026) say on their own tag that they are finished as they are: shades and colours laid over them hid the words of
  // a habit that was done. A calorie, habit or meal app somebody saved before then has no such mark, and keeps the depth it was made with.
  if (/<html\b[^>]*\sdata-level\b/i.test(s.slice(0, 4000))) return false;
  return DEPTH_ON.some((k) => s.includes('KEY = ' + k) || s.includes('KEY=' + k));
}

/** Where the kit's 3D pictures are, as a full address: a written app runs in a frame with no address of its own. */
export function kit3dBase(): string {
  try {
    return location.origin + location.pathname.replace(/[^/]*$/, '') + 'kit3d/';
  } catch {
    return 'kit3d/';
  }
}
