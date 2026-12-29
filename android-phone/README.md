# The Games Room for Android phones

A small full-screen app (WebView) that opens https://www.thegamesroom.online, held sideways. Everything in the games comes
from the site, so an update to the site reaches the app by itself; the app only needs a new version when this folder changes.

- The app adds `TheGamesRoomPhone` to its user agent. The site then loads `site/js/lib/phoneapp.js` (what Back does, no sound
  in the background), hides Full screen, adds "Join a TV" to the menu, and stays signed in for a year.
- Login and the phone controller (`/play`) are held upright.
- Sign in with Google doesn't work inside apps, so it opens `/link?app=1` in the browser, with the same codes as the TV.
- Test the site's side with `npm run dev:signup` and `npm run test:phoneapp`.

## Build
    sudo apt-get install aapt android-sdk-platform-23 dalvik-exchange apksigner zipalign
    KEYSTORE=... KEYPASS=... ./build.sh     # writes TheGamesRoom-Phone.apk

Raise `versionCode` in AndroidManifest.xml for each new version, keep the same keystore (project files, `android-phone/`,
never in git), and copy the APK to `site/get/TheGamesRoom.apk`, which is the download link.
For Google Play it would also need an app bundle (AAB) and the newest target version.
