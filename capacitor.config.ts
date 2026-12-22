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
    backgroundColor: '#FFFFFF',
    // Links that leave the app (privacy, support, a phone number) open in Safari, not inside the app.
    limitsNavigationsToAppBoundDomains: false,
  },
  plugins: {
    // Capacitor's own way to fetch any address natively, and its cookies: never used, so not there to be reached.
    CapacitorHttp: { disabled: true },
    CapacitorCookies: { disabled: true },
    LocalNotifications: {
      iconColor: '#4255FF',
    },
  },
};

export default config;
