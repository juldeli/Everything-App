// Everything's mark, moving (16 December 2026). From the logo-motion skill in the video Julian sent: the logo itself is
// the loading animation. The E builds itself from its spine, the coral dot drops in and settles, and while the wait goes
// on the dot hops beside it. One technique, under two seconds to build, the letter's shape never stretched, and still
// under Reduce Motion. The same drawing is in index.html for the moment before the app has started.
import { cx } from '../lib/util';

export function EMark({ size = 40, loop = true, className }: { size?: number; loop?: boolean; className?: string }) {
  return (
    <svg className={cx('emark', loop && 'loop', className)} viewBox="250 270 525 475" width={size} height={Math.round((size * 475) / 525)} aria-hidden="true">
      <rect className="e1" x="256.1" y="286.7" width="113" height="450.6" />
      <rect className="e2" x="365" y="286.7" width="217.8" height="96.1" />
      <rect className="e3" x="365" y="456" width="182.7" height="91" />
      <rect className="e4" x="365" y="641.2" width="222.2" height="96.1" />
      <circle className="ed" cx="701.2" cy="670.6" r="66.6" />
    </svg>
  );
}
