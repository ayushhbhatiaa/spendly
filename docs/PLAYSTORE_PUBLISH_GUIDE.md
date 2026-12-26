# Publish on Google Play

1. Install Node.js 22, Android Studio, and JDK 17 or newer.
2. Build the web app and synchronize the Capacitor Android project:

   ```bash
   npm ci
   npm run build
   npx cap add android
   npx cap sync android
   npx cap open android
   ```

3. Configure and verify native permissions required by the features you ship.
4. In Android Studio, generate a signed Android App Bundle (`.aab`) and follow
   the current Play Console testing and release requirements.
