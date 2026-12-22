// The iPhone app: the same app as the web link, packed into a native shell (Capacitor) for the App Store.
// `npm run build:ios` builds the web part into dist-ios with VITE_NATIVE=1 and copies it into ios/.
// The app id is permanent once it is registered with Apple, so change it before the first upload if it should differ.
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.juldeli.everything',
  appName: 'Everything',
  webDir: 'dist-ios',
  ios: {
    // The app draws under the status bar itself (viewport-fit=cover and safe-area padding), as it does from the home screen.
    contentInset: 'never',
    // No background colour (22 December 2026): behind the page is then the phone's own paper, white or black. It was fixed white,
    // so in dark mode the app opened with a flash.
    // The page never scrolls as a whole (its lists do), so the keyboard cannot push it up either (src/lib/native.ts).
    scrollEnabled: false,
    // Holding a link shows nothing: no pop-up of a page with its address.
    allowsLinkPreview: false,
    // Links that leave the app (privacy, support, a phone number) open in Safari, not inside the app.
    limitsNavigationsToAppBoundDomains: false,
  },
  plugins: {
    // Capacitor's own way to fetch any address natively, and its cookies: never used, so not there to be reached.
    CapacitorHttp: { disabled: true },
    CapacitorCookies: { disabled: true },
    // The page moves itself out of the keyboard's way (--kb, src/lib/native.ts and styles.css): the web view keeps its size.
    Keyboard: { resize: 'none' },
    LocalNotifications: {
      iconColor: '#4255FF',
    },
  },
};

export default config;
