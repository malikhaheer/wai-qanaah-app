# Wa'i & Qana'ah · وَعْيٌ وَقَنَاعَةٌ

A quiet spiritual reflection journal and 3-hour rotating daily reminder app for Tadabbur notes, worldly lessons, daily hardships and the strength gained from them, pure good deeds for Allah, du'a shared with Allah Ta'ala, and past experiences.

## Download the Android APK via GitHub Actions

1. Push this entire repository (including `.github/workflows/build-android-apk.yml`, `android/`, `public/`, and `src/`) to GitHub.
2. Open the **Actions** tab in your GitHub repository.
3. Click the latest **Build Android APK** workflow run.
4. Under **Artifacts**, download **`wai-qanaah-android-apk`** and unzip it to install `app-debug.apk` on your Android phone.

## Run Locally

```bash
npm install
npm run dev
```

## Build Web & Sync Android

```bash
npm run android:sync
```

Then open `android/` in Android Studio and select **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
