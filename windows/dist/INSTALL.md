# Install The Games Room on your Surface (Windows 11, ARM64)

Version 1.1.0: new app icon (black tile with the gold foil dice, styled to match The Collection's icon).

1. Download **TheGamesRoom-Setup.exe** (about 0.6 MB) to the Surface and double-click it. You don't need to uninstall the old version first; this installs over it.
2. Windows will warn you because the installer isn't code-signed:
   - Edge may say it "isn't commonly downloaded": click **...** > **Keep** > **Keep anyway**.
   - SmartScreen may say "Windows protected your PC": click **More info** > **Run anyway**.
3. Click **Next** / **Finish**. No admin password is needed. It adds a **The Games Room** shortcut to the Start menu and desktop.

If the Start menu still shows the old icon:
- Right-click the old tile > **Unpin from Start**, then find The Games Room under **All apps** and pin it again.
- Or just restart the Surface (Windows caches icons).

Using it:
- It opens maximized. Press **F11** for fullscreen, **Esc** to leave fullscreen.
- Sound works straight away, no click needed.
- It always loads the live site, so game updates appear without reinstalling.

Uninstall: Settings > Apps > Installed apps > The Games Room > Uninstall.
Needs the Edge WebView2 Runtime and .NET Framework 4.8.1, which come with Windows 11.
