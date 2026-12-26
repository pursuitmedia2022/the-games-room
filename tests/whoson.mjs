// Who's on (worker/presence.js, lib/here.js, lib/whoson.js). Needs logins and a setup token you know:
//   npx wrangler dev --port 8787 --var SIGNUPS_PER_HOUR:1000 --var SETUP_TOKEN_HASH:$(printf test-token | sha256sum | cut -d' ' -f1)
//   ADMIN=test-token node tests/whoson.mjs http://127.0.0.1:8787      (SHOTS=dir saves pictures)
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.env.SHOTS || "", ADMIN = process.env.ADMIN || "";
let failed = 0;
const ok = (c, m) => { if (c) console.log("ok  ", m); else { failed++; console.error("FAIL", m); } };
const PASS = "longenough1";
const call = async (cookie, path, body) => {
  const r = await fetch(base + path, { method: body ? "POST" : "GET", redirect: "manual", headers: { cookie, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, j: await r.json().catch(() => ({})), set: r.headers.getSetCookie().map((c) => c.split(";")[0]).find((c) => /^gr_s=./.test(c)) };
};
const login = async (u) => { const r = await call("", "/api/login", { username: u, password: PASS }); if (!r.set) throw new Error("no login for " + u); await call(r.set, "/api/intro", {}); return r.set; };
// New names every run, so an earlier run's visits don't count.
const x = Math.random().toString(36).slice(2, 7), [CAIT, MAT, RENA, JADE] = ["cait", "mat", "rena", "jade"].map((n) => n + x), T = (u) => u[0].toUpperCase() + u.slice(1);
const names = ["kevin", CAIT, MAT, RENA, JADE];
const seeded = await fetch(base + "/api/admin/users", { method: "POST", headers: { authorization: "Bearer " + ADMIN, "content-type": "application/json" }, body: JSON.stringify({ usernames: names, password: PASS }) });
if (!seeded.ok) throw new Error("could not add the test users: " + seeded.status);
const kevin = await login("kevin"), cait = await login(CAIT), mat = await login(MAT);

// The server's own lock
ok((await call("", "/api/whoson")).status === 401, "signed out: refused");
const no = await call(cait, "/api/whoson?all=1");
ok(no.status === 404 && !no.j.screens && !no.j.users && !no.j.seen, "somebody else's login: refused, nothing given away");
ok((await call(kevin, "/api/profile")).j.owner === true && !("owner" in (await call(cait, "/api/profile")).j), "only Kevin's profile says owner");
ok((await call("", "/api/here", { sid: "aaaaaaaa", game: "chess" })).status === 401, "signed out: can't say it's here");
ok((await call(cait, "/api/here", { sid: "<b>", game: "chess" })).status === 400, "a made-up page id is refused");
ok((await call("", "/api/signup", { username: "kevin", email: "x@example.com", password: PASS, adult: true })).j.ok === false, "nobody can sign up as kevin");

// What it says
await call(cait, "/api/here", { sid: "caitscreen1", game: "chess" });
await call(cait, "/api/here", { sid: "caitscreen2", game: "", idle: true });
let l = (await call(kevin, "/api/whoson?all=1")).j;
ok(l.screens.filter((s) => s.user === CAIT).length === 2 && l.screens.some((s) => s.game === "chess" && !s.idle), "both of a login's screens show");
ok(names.every((n) => l.users.includes(n)), "every login is listed");
await call(mat, "/api/here", { sid: "matscreen1", game: "", idle: true });
l = (await call(kevin, "/api/whoson")).j;
ok(!l.seen.some((s) => s.user === MAT) && l.screens.some((s) => s.user === MAT), "a page nobody touches is open, but not counted as a visit");
await call(cait, "/api/here", { sid: "caitscreen1", bye: true }); await call(cait, "/api/here", { sid: "caitscreen2", bye: true }); await call(mat, "/api/here", { sid: "matscreen1", bye: true });
l = (await call(kevin, "/api/whoson")).j;
ok(!l.screens.some((s) => s.user === CAIT) && l.seen.some((s) => s.user === CAIT), "closing the page: off, with the last visit kept");

// The real pages
const b = await chromium.launch();
const side = devices["iPhone 13 landscape"]; // the main screen on a phone is played sideways
const open = async (cookie, path, opt = {}) => {
  const c = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: shots ? 2 : 1, ...opt });
  if (cookie) await c.addCookies([{ name: "gr_s", value: cookie.slice(5), url: base }]);
  c.setDefaultTimeout(12000);
  const p = await c.newPage(); p.errs = []; p.on("pageerror", (e) => p.errs.push(e.message));
  await p.goto(base + path); return p;
};
const cp = await open(cait, "/?nobrief&nowelcome#/chess"), mp = await open(mat, "/play?code=ABCD", devices["iPhone 13"]);
const tab = async (p) => { await p.evaluate(async () => { const m = await import("/js/lib/settings.js"); await m.openSettings({}); }); await p.waitForSelector(".set-sheet"); };
const kp = await open(kevin, "/?nobrief&nowelcome"); await kp.waitForTimeout(6000);
await tab(kp); await kp.click('[data-tab="whoson"]'); await kp.waitForSelector(".wo-on");
const on = (await kp.locator(".wo-now").innerText()).replace(/\n/g, " ");
ok(on.includes(T(CAIT) + " Playing Chess"), "Cait's game shows: " + on);
ok(on.includes(T(MAT) + " On a phone, waiting for a game"), "a signed-in phone shows");
ok(/Kevin \(you\) Looking at the menus/.test(on), "Kevin shows as you");
ok((await kp.locator(".wo-rest").innerText()).replace(/\s+/g, " ").includes(T(RENA) + " Not yet"), "somebody who hasn't been on says Not yet");
if (shots) await kp.screenshot({ path: shots + "/whoson-tv.png" });
await cp.evaluate(() => { location.hash = "#/"; }); await cp.waitForTimeout(5000);
l = (await call(kevin, "/api/whoson")).j;
ok(l.screens.some((s) => s.user === CAIT && s.game === ""), "leaving the game shows within seconds");
await cp.close({ runBeforeUnload: false }); await mp.goto("about:blank"); await kp.waitForTimeout(1500);
l = (await call(kevin, "/api/whoson")).j;
ok(!l.screens.some((s) => s.user === MAT), "leaving the page takes a login off straight away");
const kph = await open(kevin, "/?nobrief&nowelcome", side); await kph.waitForTimeout(5000);
await tab(kph); await kph.click('[data-tab="whoson"]'); await kph.waitForSelector(".wo-on");
ok(await kph.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "phone: nothing runs off the side");
if (shots) await kph.screenshot({ path: shots + "/whoson-phone.png" });
const c2 = await open(cait, "/?nobrief&nowelcome"); await c2.waitForTimeout(3000); await tab(c2);
ok(await c2.locator('[data-tab="whoson"]').count() === 0 && await c2.locator('[data-tab="sound"]').count() === 1, "no Who's on tab for anybody else");
ok([kp, kph, c2].every((p) => !p.errs.length), "no page errors " + [kp, kph, c2].flatMap((p) => p.errs).join(" | "));
await b.close();
// Deleting an account forgets it
const jade = await login(JADE); await call(jade, "/api/here", { sid: "jadescreen1", game: "chess" });
await call(jade, "/api/account/delete", { confirm: JADE, password: PASS });
l = (await call(kevin, "/api/whoson")).j;
ok(!l.screens.some((s) => s.user === JADE) && !l.seen.some((s) => s.user === JADE), "a deleted account leaves nothing here");
console.log(failed ? `${failed} failed` : "all good"); process.exit(failed ? 1 : 0);
