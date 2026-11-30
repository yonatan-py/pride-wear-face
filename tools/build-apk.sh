#!/usr/bin/env bash
# Builds a sideloadable debug APK of the watch face with the Android SDK tools directly
# (no Gradle needed: a Watch Face Format app is resources only).
# Usage: ANDROID_HOME=/path/to/sdk tools/build-apk.sh   -> build/pride-wear-face-debug.apk
set -euo pipefail
cd "$(dirname "$0")/.."
SDK="${ANDROID_HOME:?set ANDROID_HOME}"
BT="$SDK/build-tools/34.0.0"
JAR="$SDK/platforms/android-34/android.jar"
OUT=build; rm -rf "$OUT"; mkdir -p "$OUT"

# The Gradle build takes the package name from app/build.gradle.kts; add it here instead.
sed 's|<manifest |<manifest package="com.yonatan.pridewearface" |' app/src/main/AndroidManifest.xml > "$OUT/AndroidManifest.xml"

"$BT/aapt2" compile --dir app/src/main/res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/unsigned.apk" -I "$JAR" --manifest "$OUT/AndroidManifest.xml" \
  --min-sdk-version 33 --target-sdk-version 34 --version-code 1 --version-name 1.0.0 "$OUT/res.zip"
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

KS="${DEBUG_KEYSTORE:-$HOME/.android/debug.keystore}"
if [ ! -f "$KS" ]; then
  mkdir -p "$(dirname "$KS")"
  keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias androiddebugkey \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --out "$OUT/pride-wear-face-debug.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify "$OUT/pride-wear-face-debug.apk"
echo "Built $OUT/pride-wear-face-debug.apk"
