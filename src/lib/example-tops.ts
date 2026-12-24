// The colour at the very top of each example picture (scripts: read from public/gallery), so a preview can start
// below the phone's rounded corner on its own background (20 Dec 2026, Julian: the frame crowded the titles).
export const EXAMPLE_TOP: Record<string, string> = {
 "cat1": "#fce5bf",
 "grumpy": "#1c2227",
 "kit-calories": "#f7f1f5",
 "kit-fasting": "#12090a",
 "kit-flashcards": "#f0f5f3",
 "kit-focus": "#f2f3f7",
 "kit-habits": "#f1f9f4",
 "kit-journal": "#f6f6f6",
 "kit-meditate": "#f4f5fe",
 "kit-periods": "#b92a56",
 "kit-pregnancy": "#fcf3f4",
 "kit-quit": "#191441",
 "kit-revision": "#eff9f8",
 "kit-running": "#0f1027",
 "kit-shopping": "#f6f6f2",
 "kit-sleep": "#0d1024",
 "kit-subs": "#0a0b14",
 "kit-water": "#08639b",
 "kit-weight": "#f6f4f2",
 "kit-workouts": "#111b31",
 "sleepy": "#1f2046",
 "walk": "#f3ebd9",
 "zombies": "#1c1425",
  'kit-budget': '#3548c3',
  'kit-todo': '#b33c32',
  'kit-meals': '#1d662d',
  'game-hoop': '#0e1d33',
};

// The colour along the sides at the very bottom of each picture (the app's own page there), read the same way. A drawn
// phone is a real iPhone's length (20 Dec 2026), longer than the picture, so the screen under the picture takes this
// colour, never the top's (the design review: a band of the wrong colour under the side phones on the first screen).
export const EXAMPLE_BOTTOM: Record<string, string> = {
 "cat1": "#fcf1e0",
 "game-hoop": "#15264c",
 "grumpy": "#1c2227",
 "kit-budget": "#f3f5f7",
 "kit-calories": "#f7f1f5",
 "kit-fasting": "#120908",
 "kit-flashcards": "#f0f5f3",
 "kit-focus": "#f2f3f7",
 "kit-habits": "#f1f9f4",
 "kit-journal": "#f3f5f5",
 "kit-meals": "#fafbf8",
 "kit-meditate": "#f2f6fe",
 "kit-periods": "#fff4f8",
 "kit-pregnancy": "#fcf3f4",
 "kit-quit": "#f4f5fe",
 "kit-revision": "#eef7f7",
 "kit-running": "#0e1225",
 "kit-shopping": "#f6f6f2",
 "kit-sleep": "#0b1124",
 "kit-subs": "#0a0b12",
 "kit-todo": "#fbf9f7",
 "kit-water": "#eff7fe",
 "kit-weight": "#f5f3ef",
 "kit-workouts": "#f3f5f7",
 "sleepy": "#1e2146",
 "walk": "#f3ebd9",
 "zombies": "#1c1425"
};


/** The screen behind an example picture: its top colour above it, its bottom colour below it. */
export function exampleScreen(key: string, fallback = '#fff'): string {
  const top = EXAMPLE_TOP[key] || fallback;
  const bot = EXAMPLE_BOTTOM[key] || top;
  return `linear-gradient(to bottom, ${top} 0 50%, ${bot} 50% 100%)`;
}
