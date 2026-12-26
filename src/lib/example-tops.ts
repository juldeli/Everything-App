// The colour at the very top of each example picture (scripts: read from public/gallery), so a preview can start
// below the phone's rounded corner on its own background (20 Dec 2026, Julian: the frame crowded the titles).
export const EXAMPLE_TOP: Record<string, string> = {
 "kit-budget": "#f0efe9",
 "kit-meals": "#f7f8ef",
 "kit-todo": "#ffffff",
 "cat1": "#fce5bf",
 "grumpy": "#1c2227",
 "kit-calories": "#ffffff",
 "kit-fasting": "#fdf5fa",
 "kit-flashcards": "#1c3ba5",
 "kit-focus": "#13110f",
 "kit-habits": "#0f1112",
 "kit-journal": "#fbf8f0",
 "kit-meditate": "#7f8985",
 "kit-periods": "#fff7f5",
 "kit-pregnancy": "#ffffff",
 "kit-quit": "#bdd3e4",
 "kit-revision": "#ffffff",
 "kit-running": "#ffffff",
 "kit-shopping": "#f6f5ee",
 "kit-sleep": "#101427",
 "kit-subs": "#f7f7f7",
 "kit-water": "#eaf4fc",
 "kit-weight": "#f4f8f7",
 "kit-workouts": "#ffffff",
 "sleepy": "#1f2046",
 "walk": "#f3ebd9",
 "zombies": "#1c1425",
  'game-hoop': '#0e1d33',
};

// The colour along the sides at the very bottom of each picture (the app's own page there), read the same way. A drawn
// phone is a real iPhone's length (20 Dec 2026), longer than the picture, so the screen under the picture takes this
// colour, never the top's (the design review: a band of the wrong colour under the side phones on the first screen).
export const EXAMPLE_BOTTOM: Record<string, string> = {
 "cat1": "#fcf1e0",
 "game-hoop": "#15264c",
 "grumpy": "#1c2227",
 "kit-budget": "#1d7c55",
 "kit-calories": "#ffffff",
 "kit-fasting": "#fbf6fa",
 "kit-flashcards": "#f4f5fe",
 "kit-focus": "#f2a542",
 "kit-habits": "#1c1d21",
 "kit-journal": "#fbf8f0",
 "kit-meals": "#fcd2be",
 "kit-meditate": "#edf0ed",
 "kit-periods": "#ffffff",
 "kit-pregnancy": "#f6f6f2",
 "kit-quit": "#fbf8f2",
 "kit-revision": "#ffffff",
 "kit-running": "#f3f2fb",
 "kit-shopping": "#f6f5ee",
 "kit-sleep": "#171c35",
 "kit-subs": "#ffffff",
 "kit-todo": "#ffffff",
 "kit-water": "#ffffff",
 "kit-weight": "#ffffff",
 "kit-workouts": "#ffffff",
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
