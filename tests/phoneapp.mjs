// The site's side of the Android phone app (android-phone/, site/js/lib/phoneapp.js), against `npm run dev:signup`:
//   node tests/phoneapp.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.env.SHOTS || "";
let failed = 0;
const ok = (c, m) => { if (c) console.log("ok  ", m); else { failed++; console.error("FAIL", m); } };
const UA = "Mozilla/5.0 (Linux; Android 15; Phone; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36";
const phone = { viewport: { width: 780, height: 360 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const ctx = await b.newContext({ ...phone, userAgent: UA + " TheGamesRoomPhone/1.0" }), page = await ctx.newPage();
const errs = []; page.on("pageerror", (e) => errs.push(e.message));
const shot = (n) => shots && page.screenshot({ path: `${shots}/${n}.png` });
// the app sends /link to the phone's browser and stays where it is
let sentOut = ""; await page.route(/\/link\?/, (r) => { sentOut = r.request().url(); return r.fulfill({ status: 204 }); });

await page.goto(base + "/app");
ok(new URL(page.url()).pathname === "/login", "the app starts on the login page");
await page.waitForSelector("#v-login .gbtn", { state: "visible" });
ok(await page.locator("#tvcard").isHidden(), "no TV code card on a phone");
ok(await page.evaluate(() => grBack(false)) === "app", "Back on the login page asks before closing");
await shot("login");
await page.click("#v-login .gbtn");
await page.waitForTimeout(800);
const code = new URL(sentOut || base).searchParams.get("code");
ok(/^[A-Z]{6}$/.test(code || "") && /app=1/.test(sentOut), "Google button opens /link in the browser with a code");

const web = await (await b.newContext({ viewport: { width: 390, height: 780 }, userAgent: UA.replace("; wv", "") })).newPage();
await web.goto(base + "/login");
const user = "app" + Math.random().toString(36).slice(2, 8);
const made = await web.evaluate((u) => fetch("/api/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: u, email: u + "@example.com", password: "longenough1", adult: true }) }).then((r) => r.json()), user);
ok(made.ok, "a browser signs in");
await web.goto(sentOut.replace(/^https?:\/\/[^/]+/, base));
await web.waitForFunction((u) => document.querySelector("#who").textContent.includes(u), user);
ok(/^The app will be/.test(await web.textContent("#who")) && (await web.textContent("#go")) === "Sign in the app", "/link talks about the app, not a TV");
if (shots) await web.screenshot({ path: shots + "/link.png" });
await web.click("#go");
await web.waitForSelector('a[href^="intent://open"]');
ok(true, "/link offers the way back to the app");
await page.waitForURL(base + "/app", { timeout: 15000 });
const days = ((await ctx.cookies()).find((c) => c.name === "gr_s").expires - Date.now() / 1000) / 86400;
ok(days > 300, "the app signs in by itself and stays signed in for a year");

await page.waitForSelector("a.hdr-close", { state: "attached" });
await page.waitForFunction(() => window.grBack && !document.documentElement.classList.contains("intro-wait") && document.body.classList.contains("home"), null, { timeout: 20000 });
await page.goto(base + "/app/?nowelcome"); await page.waitForTimeout(3000);
await page.evaluate(() => document.querySelector(".wallet-skip, .bi-skip")?.click());
await shot("home");
ok(await page.evaluate(() => document.documentElement.classList.contains("lphone")), "sideways phone layout");
ok(await page.evaluate(() => document.querySelector(".fs-btn").hidden), "no Full screen button (the app always is)");
for (let i = 0; i < 4 && await page.evaluate(() => grBack(false)) !== "app"; i++) await page.waitForTimeout(700);
ok(await page.evaluate(() => grBack(false)) === "app", "Back on the home table asks before closing");
await page.evaluate(() => { location.hash = "#/hub/" + [...document.querySelectorAll("[data-id]")][0].dataset.id; });
await page.waitForSelector("body.hubpage", { timeout: 15000 }); await page.waitForTimeout(3500);
ok(await page.evaluate(() => grBack(false)) === "done", "Back in a section is handled");
await page.waitForSelector("body.home", { timeout: 15000 });
ok(true, "and lands on the home table");

await page.evaluate(() => { location.hash = "#/chess"; });
await page.waitForSelector("body.ingame", { timeout: 20000 }); await page.waitForTimeout(3500);
await shot("lobby");
// once playing (no lobby), the first Back only asks
await page.evaluate(() => document.body.classList.remove("globby"));
ok(await page.evaluate(() => grBack(false)) === "game", "Back in a game asks first");
ok(await page.evaluate(() => grBack(true)) === "done", "a second Back leaves the game");
await page.waitForSelector("body.hubpage", { timeout: 15000 });

// sound stops while the app is in the background
const hush = await page.evaluate(async () => {
  const hide = (v) => { Object.defineProperty(document, "hidden", { configurable: true, get: () => v }); document.dispatchEvent(new Event("visibilitychange")); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), c = new AudioContext(); await c.resume();
  const wav = new Uint8Array(44 + 8000 * 6), d = new DataView(wav.buffer), s = (o, t) => [...t].forEach((x, i) => d.setUint8(o + i, x.charCodeAt(0)));
  s(0, "RIFF"); d.setUint32(4, wav.length - 8, true); s(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); s(36, "data"); d.setUint32(40, 48000, true); wav.fill(128, 44);
  const a = new Audio(URL.createObjectURL(new Blob([wav], { type: "audio/wav" }))), late = new Audio(a.src); await a.play();
  const before = c.state + a.paused; hide(true); await wait(200); late.play(); c.resume(); await wait(100);
  const away = c.state + a.paused + late.paused; hide(false); await wait(300);
  const back = c.state + a.paused + late.paused; a.pause(); late.pause(); return { before, away, back };
});
ok(hush.before === "runningfalse" && hush.away === "suspendedtruetrue" && hush.back === "runningfalsefalse", "sound stops in the background and comes back " + JSON.stringify(hush));

await page.goto(base + "/app/?nowelcome"); await page.waitForTimeout(2500);
await page.evaluate(() => { for (const b of document.querySelectorAll("[aria-expanded][aria-haspopup]")) if (/profile|menu/i.test(b.className + b.ariaLabel)) { b.click(); break; } });
await page.waitForSelector(".wm-join", { timeout: 5000 }); await shot("menu");
ok(await page.evaluate(() => grBack(false)) === "done" && !(await page.locator(".wm-join").count()), "Back closes the menu");
await page.goto(base + "/play.html"); await page.waitForTimeout(800);
ok(await page.evaluate(() => grBack(false)) === "game", "Back on the controller asks first");
ok(!errs.length, "no page errors " + errs.join(" | "));

// an ordinary phone browser gets none of it
const plain = await (await b.newContext({ ...phone, userAgent: UA.replace("; wv", "") })).newPage();
await plain.goto(base + "/login"); ok(await plain.evaluate(() => !window.grBack), "nothing changes in a browser");
await b.close();
console.log(failed ? failed + " failed" : "all passed"); process.exit(failed ? 1 : 0);
