# Progress Pride watch face (Wear OS)

A digital Wear OS watch face built on the Progress Pride flag, written in
[Watch Face Format](https://developer.android.com/training/wearables/wff) v1
(no app code, works on Wear OS 4 and newer).

- `app/src/main/res/raw/watchface.xml`: the face (flag turned 45°, time, date; flag hidden in always-on mode)
- `tools/render-assets.js`: renders `flag.png` and `preview.png` (needs Playwright)
- `tools/build-apk.sh`: builds a signed debug APK with the Android SDK tools

## Install on your watch

```bash
ANDROID_HOME=/path/to/android-sdk tools/build-apk.sh
adb install build/pride-wear-face-debug.apk
```

The Gradle files are there for building a Play Store bundle later; they haven't been run yet.
