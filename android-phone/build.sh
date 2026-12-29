#!/usr/bin/env bash
# Builds TheGamesRoom-Phone.apk without Gradle, using Ubuntu's Android SDK packages:
#   sudo apt-get install aapt android-sdk-platform-23 dalvik-exchange apksigner zipalign
# Signing: KEYSTORE=/path/to/games-room-phone.keystore KEYPASS=... ./build.sh
# (both live in the project files, android-phone/, never in git; keep using them so updates install over the top).
set -euo pipefail
cd "$(dirname "$0")"
: "${KEYSTORE:?set KEYSTORE}" "${KEYPASS:?set KEYPASS}"; export KEYPASS
SDK_JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
OUT=build
rm -rf "$OUT"; mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/stubs"
# -0 arsc: Android 11 and newer refuse an app whose resource table is squashed
aapt package -f -m -0 arsc -J "$OUT/gen" -M AndroidManifest.xml -S res -I "$SDK_JAR" -F "$OUT/unsigned.apk"
J="javac -source 8 -target 8 -nowarn -bootclasspath $SDK_JAR"
$J -d "$OUT/stubs" $(find stubs -name '*.java')
$J -classpath "$OUT/stubs" -d "$OUT/classes" $(find src "$OUT/gen" -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output="$OUT/classes.dex" "$OUT/classes"
(cd "$OUT" && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out TheGamesRoom-Phone.apk "$OUT/aligned.apk"
apksigner verify --verbose TheGamesRoom-Phone.apk | head -5
zipalign -c 4 TheGamesRoom-Phone.apk && ls -l TheGamesRoom-Phone.apk
