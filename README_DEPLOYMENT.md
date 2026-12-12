# EE FREEDOM WALL — Deployment, Mobile Packaging & Setup Guide

## 1. Environment Configuration
1. Firebase configuration is read from `firebase-applet-config.json` (project ID, API key, auth domain, and Firestore database ID).
2. Enable **Email/Password** in Firebase Console -> Authentication -> Sign-in method if you want password-based registration alongside **Continue with Google** (Google OAuth works out of the box).
3. Deploy Firestore rules anytime with:
   ```bash
   firebase deploy --only firestore:rules
   ```

## 2. Web Deployment (Vercel / Cloud Run / Static Hosting)
```bash
npm install
npm run build
```
Deploy the `dist/` folder to Vercel (`vercel --prod`) with SPA fallback rewrite to `/index.html`.

## 3. Android APK / AAB Packaging (Capacitor)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "EE FREEDOM WALL" "com.eefreedomwall.app" --web-dir dist
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
In Android Studio:
- Update `android/app/src/main/res/mipmap-*` with the 192x192 / 512x512 icons from `public/`.
- Choose **Build -> Generate Signed Bundle / APK** to output `.aab` (Google Play) or `.apk`.

## 4. iOS Packaging (Capacitor + Xcode)
```bash
npm install @capacitor/ios
npm run build
npx cap add ios
npx cap sync ios
npx cap open ios
```
In Xcode:
- Set Bundle Identifier (`com.eefreedomwall.app`), Signing Team, and App Icons (`public/apple-touch-icon.png`).
- Archive via **Product -> Archive** for TestFlight / App Store Connect distribution.
