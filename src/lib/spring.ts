// How the questions with pictures and Customise move (23 December 2026, Julian's rule: movement comes from a named, proven source with its
// numbers, never made up). Motion runs it (motion 15.0.3, MIT, github.com/motiondivision/motion); it is fetched with these two screens and
// with nothing else. The numbers are the phone's own, read the same day from developer.apple.com/documentation/swiftui/animation, where a
// spring is a response in seconds and a share of critical damping. Motion asks for a stiffness and a damping: (2π / response) squared, and
// twice the share times 2π / response.
const apple = (response: number, damping: number) => ({ type: 'spring', stiffness: ((2 * Math.PI) / response) ** 2, damping: (4 * Math.PI * damping) / response, mass: 1 }) as const;
/** SwiftUI's default: response 0.55, damping 1. The next question comes, a sheet rises. */
export const PUSH = apple(0.55, 1);
/** SwiftUI's snappy: 0.5 seconds, "the base bounce of 0.15". A picture goes up into the app, under a finger. */
export const SNAPPY = apple(0.5, 0.85);
/** One picture turning into another: 200 ms, as on Photoroom's own editing screen (android:duration="200" in photoroom.com/inside-photoroom/
 *  redesigning-android-ui-used-millions), on the phone's plain ease in and out (Core Animation's easeInEaseOut: 0.42, 0, 0.58, 1). */
export const TURN = 200;
export const EASE = 'cubic-bezier(.42,0,.58,1)';
export const FADE = { duration: TURN / 1000, ease: 'easeInOut' } as const;
/** The same snappy spring as a browser runs it by itself, inside an app's own page: the plain curve that lies on it to within a hundredth, which an iPhone
 *  leaves to its graphics chip. Written out point by point, as Motion's generator would have it, it does not (kit/v1/kit.css; scripts/smooth-check.mjs). */
export const SNAPPY_CSS = '424ms cubic-bezier(.267, .149, .238, 1)';
