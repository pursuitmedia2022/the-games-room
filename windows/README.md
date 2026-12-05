# The Games Room for Windows

A small desktop window (WebView2, .NET Framework 4.8) around
https://the-games-room.thecollection.workers.dev, so the games update with the site.
Runs natively on Windows 11 ARM64 (Surface) and on x64.

- Opens maximized; **F11** toggles fullscreen, **Esc** leaves it.
- Sound plays without a click first (autoplay allowed).
- Links to other sites open in the normal browser.
- Saved data lives in `%LOCALAPPDATA%\TheGamesRoom`.

Build (on Linux): `apt install dotnet-sdk-8.0 nsis`, then `./build.sh`.
Output: `out/TheGamesRoom-Setup.exe` (per-user install, no admin prompt).
