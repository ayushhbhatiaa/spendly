# How to Publish Spendly on Google Play Store (Step-by-Step)

1. **Install Prerequisites:** Node.js 20+, Android Studio, JDK 17+, and a Google Play Console developer account ($25 one-time fee).
2. **Build & Add Android Platform:**
   ```bash
   npm install
   npm run build
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
3. **Configure Native Permissions:** Add `RECORD_AUDIO` and `INTERNET` in `android/app/src/main/AndroidManifest.xml`. Use an opt-in Android `NotificationListenerService` for Play-policy-safe bank alert capture.
4. **Generate Signed `.aab` Bundle:** In Android Studio, click **Build -> Generate Signed App Bundle / APK -> Android App Bundle**, create your `.jks` upload keystore, and build `android/app/release/app-release.aab`.
5. **Closed Testing & Production:** Upload `.aab` to Play Console, fill **Data Safety** (local device storage + Google SSO), run **Closed Testing** with 12+ testers for 14 continuous days, then click **Apply for production**.
