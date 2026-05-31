# Production Deployment & Hosting Guide

Follow these instructions to deploy **EduSphere AI** to production systems.

---

## 1. Firebase Backend Provisioning

### Set up Firebase Console
1. Navigate to [Firebase Console](https://console.firebase.google.com/).
2. Click **Create a Project** and input `edusphere-ai`.
3. Enable the following services under Build:
   * **Authentication**: Turn on Email/Password Provider.
   * **Cloud Firestore**: Provision in Production Mode and select your database region.
   * **Cloud Storage**: Provision a default storage bucket.
   * **Firebase Hosting**: Click get started to register.

### Deploy Security Rules
1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
2. Authenticate CLI:
   ```bash
   firebase login
   ```
3. Initialize the project:
   ```bash
   firebase init
   ```
   Select `Firestore`, `Storage`, and `Hosting` options.
4. Copy rules files from this repository:
   * Override `firestore.rules` with `firebase/firestore.rules`.
   * Override `storage.rules` with `firebase/storage.rules`.
5. Deploy configuration:
   ```bash
   firebase deploy --only firestore,storage
   ```

---

## 2. Next.js Web Deployment (Vercel)

The easiest method to host the Next.js 15 web application is utilizing Vercel's edge hosting:

1. Push your repository to GitHub.
2. Link your repository in [Vercel Dashboard](https://vercel.com).
3. If using live Firebase credentials, add environment variables under Settings:
   * `NEXT_PUBLIC_FIREBASE_API_KEY`
   * `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   * `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   * `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   * `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   * `NEXT_PUBLIC_FIREBASE_APP_ID`
4. Click **Deploy**. Vercel will automatically compile assets and provision HTTPS routing.

---

## 3. Flutter Mobile Release Compilation

Verify the Android and iOS release packages compile correctly:

### Android Release APK
1. Open terminal inside `/mobile` folder.
2. Fetch dependencies:
   ```bash
   flutter pub get
   ```
3. Compile release APK:
   ```bash
   flutter build apk --release
   ```
   The output binaries will be created at `build/app/outputs/flutter-apk/app-release.apk`.

### iOS Archive (macOS Required)
1. Ensure CocoaPods is installed:
   ```bash
   sudo gem install cocoapods
   ```
2. Navigate to `ios` folder and run pod installation:
   ```bash
   cd ios && pod install && cd ..
   ```
3. Compile release iOS build:
   ```bash
   flutter build ipa --release
   ```
   Sign code inside Xcode workspace when prompted.
