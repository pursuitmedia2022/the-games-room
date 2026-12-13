# Install The Games Room on your LG TV (webOS)

Source: `app/` (appinfo.json + a loader page that opens the live site with ?tv=1). Build: `./build.sh` -> `out/*.ipk`. Icons/splash: `node make-icons.js`. Bump `version` in app/appinfo.json for updates.


The app is **TheGamesRoom-LG.ipk** in this folder. It opens the live site (www.thegamesroom.online) full screen in TV mode, so it always has the latest games.

LG only lets you install your own apps through its free **Developer Mode**. You need the TV and a Windows PC on the same Wi-Fi. It takes about 15 minutes the first time.

## 1. Make a free LG Developer account (on the PC)
Go to https://webostv.developer.lge.com, click **Sign in** and create an account.

## 2. Turn on Developer Mode (on the TV)
1. Open the **LG Content Store** (Apps), search for **Developer Mode** and install it.
2. Open Developer Mode and sign in with the account from step 1.
3. Switch **Dev Mode Status** to ON. The TV restarts.
4. Open Developer Mode again and switch **Key Server** to ON.
5. Leave this screen open. It shows the TV's **IP address** and a **passphrase** (6 letters/numbers). You need both next.

## 3. Install the app (on the PC)
1. Download **webOS Dev Manager** for Windows from https://github.com/webosbrew/dev-manager-desktop/releases (the `.msi` or `.exe` file) and install it.
2. Open it and click **Add device**. Pick "Developer mode", type the TV's IP address and the passphrase.
3. Go to the **Apps** tab, click **Install** (the box with the arrow), and choose **TheGamesRoom-LG.ipk**.
4. On the TV, open **The Games Room** from the apps list (gold dice icon). Log in once and it remembers you.

## Using it
- The Magic Remote pointer works like a mouse. Arrows and OK work too.
- **Back** goes back a screen.
- Phones join with the QR code or room code as usual.

## Important: keep Developer Mode alive
LG's Developer Mode runs out after about **50 hours**, and when it runs out the TV **removes the app**. To stop that, every few days either open the Developer Mode app on the TV and press **Extend**, or open webOS Dev Manager on the PC (it shows the time left and can extend it). If it does get removed, just do step 3 again.

To get rid of that limit for good, the app would need to be published on the LG Content Store (free LG Seller account and an LG review). Ask Claude if you want to go that way.
