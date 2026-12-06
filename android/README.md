# The Games Room for Android TV

A small full-screen WebView app that opens https://the-games-room.thecollection.workers.dev on the TV.

TV sizing follows The Collection's TV app: the app adds `TheGamesRoomTV` to its user agent, the site then switches
to TV mode (`html.tv`: layout 1600px wide, no mouse pointer, bright focus ring) and the WebView scales the page to fit
the screen with text zoom fixed at 100%. Add `?tv=1` to the site's address to preview TV mode in a browser (`?tv=0` turns it off).

Remote: arrows move between buttons, OK selects, Back closes the room panel, then goes to the home screen, then exits.

## Build
    sudo apt-get install aapt android-sdk-platform-23 dalvik-exchange apksigner zipalign
    ./build.sh            # writes TheGamesRoom-TV.apk

Keep using the same `games-room-tv.keystore` (a copy is in the project files, not in git) so new builds install over old ones.
