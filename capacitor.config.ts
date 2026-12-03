import type { CapacitorConfig } from '@capacitor/cli'

// The iOS app: the same React app, built with `npm run ios:build` (vite --mode ios into dist-ios/) and copied into
// ios/App. appId is the bundle id registered with Apple; it cannot change once the app is in App Store Connect.
const config: CapacitorConfig = {
  appId: 'com.kirillabs.sqlplaybook',
  appName: 'SQL Ladder',
  webDir: 'dist-ios',
  ios: {
    // The pages handle the notch and home indicator themselves (env(safe-area-inset-*), viewport-fit=cover).
    contentInset: 'never',
    // The launch screen's blue: the web view shows it until the page paints, and the page then holds the same launch
    // picture (#boot in index.html) until the first screen is drawn. Overscroll uses the page's own background.
    backgroundColor: '#2F5BD3',
  },
}

export default config
