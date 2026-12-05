#!/usr/bin/env bash
# Builds TheGamesRoom-TV.apk without Gradle, using Ubuntu's Android SDK packages:
#   sudo apt-get install aapt android-sdk-platform-23 dalvik-exchange apksigner zipalign
set -euo pipefail
cd "$(dirname "$0")"
SDK_JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
OUT=build
rm -rf "$OUT"; mkdir -p "$OUT/gen" "$OUT/classes"
aapt package -f -m -J "$OUT/gen" -M AndroidManifest.xml -S res -I "$SDK_JAR" -F "$OUT/unsigned.apk"
javac -source 8 -target 8 -nowarn -bootclasspath "$SDK_JAR" -classpath "$SDK_JAR" -d "$OUT/classes" \
  $(find src "$OUT/gen" -name '*.java')
dalvik-exchange --dex --min-sdk-version=21 --output="$OUT/classes.dex" "$OUT/classes"
(cd "$OUT" && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
# A fixed signing key (kept in android/), so new builds install over old ones on the TV.
KS=games-room-tv.keystore
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass gamesroom -keypass gamesroom -alias tv \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=The Games Room TV" >/dev/null 2>&1
apksigner sign --ks "$KS" --ks-pass pass:gamesroom --key-pass pass:gamesroom --ks-key-alias tv \
  --out TheGamesRoom-TV.apk "$OUT/aligned.apk"
apksigner verify TheGamesRoom-TV.apk && ls -l TheGamesRoom-TV.apk
