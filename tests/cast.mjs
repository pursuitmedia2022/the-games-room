// Cast to TV check against `npm run dev` with a known setup token, e.g.
//   npx wrangler dev --port 8787 --var SETUP_TOKEN_HASH:$(printf test-token | sha256sum | cut -d' ' -f1)
//   SETUP_TOKEN=test-token node tests/cast.mjs http://127.0.0.1:8787
// No Chromecast needed: the Google Cast scripts are swapped for small fakes, and the receiver page is driven
// through window.grCastTest the way the Cast channel would.
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787";
const token = process.env.SETUP_TOKEN || "test-token";
const fail = (m) => { console.error("FAIL", m); process.exit(1); };

const r = await fetch(base + "/api/admin/users", { method: "POST", headers: { authorization: "Bearer " + token, "content-type": "application/json" },
  body: JSON.stringify({ username: "tester", password: "Ilovegames" }) });
if (!r.ok) fail("could not add test user (" + r.status + ")");
const browser = await chromium.launch();
const login = async (ctx) => {
  const p = await ctx.newPage();
  await p.goto(base + "/login");
  await p.fill("#user", "tester"); await p.fill("#pass", "Ilovegames"); await p.click("#submit");
  await p.waitForURL((u) => !u.pathname.startsWith("/login"));
  return p;
};

// 1. Not logged in: no token.
const anon = await fetch(base + "/api/cast/token", { method: "POST" });
if (anon.status !== 401) fail("cast token without login should be 401, got " + anon.status);

// 2. A logged-in phone gets a token; a fresh TV trades it for a session and shows the game.
const phoneCtx = await browser.newContext({ ...devices["Pixel 7"] });
const phone = await login(phoneCtx);
const tok = await phone.evaluate(() => fetch("/api/cast/token", { method: "POST" }).then((r) => r.json()));
if (!tok.ok || !tok.token) fail("no cast token: " + JSON.stringify(tok));

const tvCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await tvCtx.route(/gstatic\.com/, (rt) => rt.abort());
const tv = await tvCtx.newPage();
await tv.goto(base + "/cast.html");
if (!tv.url().includes("/cast")) fail("receiver page must open without a login, got " + tv.url());
// Bad token first: the TV says so and doesn't load the game.
await tv.evaluate(() => window.grCastTest.hello("bad.token"));
await tv.waitForFunction(() => /Cast again/.test(document.getElementById("msg").textContent), null, { timeout: 10000 });
if (await tv.evaluate(() => !!document.getElementById("game").getAttribute("src"))) fail("bad token should not load the game");
await tv.evaluate(() => { window.__room = ""; addEventListener("message", (e) => { if (e.data && e.data.t === "gr:room") window.__room = e.data.code; }); });
await tv.evaluate((t) => window.grCastTest.hello(t), tok.token);
await tv.waitForFunction(() => window.__room, null, { timeout: 30000 });
const code = await tv.evaluate(() => window.__room);
const frame = tv.frame({ url: /cast=1/ });
if (!frame) fail("game frame missing");
if (!(await frame.evaluate(() => document.documentElement.classList.contains("tv")))) fail("game frame should use the TV layout");
const box = await tv.evaluate(() => { const r = document.getElementById("game").getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
if (box[0] !== 1280 || box[1] !== 720) fail("game frame should fill the TV, got " + box);
console.log("receiver ok: logged in with token, TV layout, room", code);

// 3. The phone that cast: fake Cast SDK, tap the button, receive the room code, land in the room as a controller.
await phoneCtx.route(/cast_sender\.js/, (rt) => rt.fulfill({ contentType: "text/javascript", body: `
  (function(){
    var listeners = {}, onMsg = null, session = null;
    var fw = { CastState: { NO_DEVICES_AVAILABLE: "NO", NOT_CONNECTED: "NC", CONNECTED: "C" },
      SessionState: { SESSION_STARTED: "S", SESSION_RESUMED: "R" },
      CastContextEventType: { CAST_STATE_CHANGED: "cs", SESSION_STATE_CHANGED: "ss" } };
    var state = "NC";
    var ctx = { setOptions: function(o){ window.__castOpts = o; }, getCastState: function(){ return state; },
      addEventListener: function(t, f){ (listeners[t] = listeners[t] || []).push(f); },
      getCurrentSession: function(){ return session; },
      requestSession: function(){
        session = { addMessageListener: function(ns, f){ onMsg = f; },
          sendMessage: function(ns, d){ window.__castHello = d; setTimeout(function(){ onMsg(ns, JSON.stringify({ t: "room", code: window.__castRoom })); }, 50); return Promise.resolve(); } };
        state = "C"; (listeners.cs || []).forEach(function(f){ f({}); });
        (listeners.ss || []).forEach(function(f){ f({ sessionState: "S" }); });
        return Promise.resolve();
      } };
    fw.CastContext = { getInstance: function(){ return ctx; } };
    window.cast = { framework: fw };
    window.chrome = window.chrome || {}; window.chrome.cast = { AutoJoinPolicy: { ORIGIN_SCOPED: "origin_scoped" } };
    setTimeout(function(){ window.__onGCastApiAvailable(true); }, 0);
  })();` }));
await phone.addInitScript((c) => { window.__castRoom = c; localStorage.setItem("gamesroom:name", "Casty"); }, code);
await phone.goto(base + "/app/?castapp=TEST1234&nobrief&nowelcome");
await phone.waitForSelector(".cast-btn:not([hidden])", { state: "attached", timeout: 15000 });
if ((await phone.evaluate(() => window.__castOpts.receiverApplicationId)) !== "TEST1234") fail("receiver app id not set");
await phone.evaluate(() => document.querySelector(".cast-btn").click());
await phone.waitForURL((u) => u.pathname === "/play" && u.searchParams.get("code") === code, { timeout: 15000 });
await phone.waitForFunction(() => /You're in/.test(document.body.textContent) || !!document.querySelector(".rm-view"), null, { timeout: 15000 });
console.log("sender ok: Cast button, phone joined room", code, "as Casty");

// 4. iPhone: no Cast button at all.
const ipCtx = await browser.newContext({ ...devices["iPhone 13"] });
const ip = await login(ipCtx);
await ip.goto(base + "/app/?castapp=TEST1234&nobrief&nowelcome");
await ip.waitForTimeout(1500);
if (await ip.evaluate(() => !!document.querySelector('script[src*="cast_sender"]'))) fail("iPhone should not load the Cast SDK");
console.log("iphone ok: no Cast button");
await browser.close();
