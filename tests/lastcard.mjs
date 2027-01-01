// LAST CARD!: solo on the TV against three characters (one hand), then a TV and three phones plus one character
// (one hand), through the real Worker (run `npm run dev` first). Fails on any page error or a game that doesn't finish.
// Then the same three phones with no characters, so that a player always wins and gets the winner's film.
// Usage: node tests/lastcard.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|friends]   (all three without the last word)
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3], only = process.argv[4];
const SPEED = +(process.env.SPEED || 5);
const browser = await chromium.launch();
const errors = [];
const setup = (ctx) => ctx.addInitScript((speed) => {
  const realNow = performance.now.bind(performance), start = realNow();
  performance.now = () => start + (realNow() - start) * speed;
  const st = window.setTimeout, si = window.setInterval;
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / speed, ...a);
  window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / speed), ...a);
  try { localStorage.setItem("gamesroom:lc-hands", "1"); } catch {}
}, SPEED);
const watch = (page, who) => {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/WebSocket|Failed to load resource/.test(m.text()) && errors.push(`${who}: ${m.text()}`));
};
const tvCtx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await setup(tvCtx);
const tv = await tvCtx.newPage();
watch(tv, "TV");
const rnd = (n) => Math.floor(Math.random() * n);
const snap = async (pg, name) => { if (shots) await pg.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); };
const seen = {};
const once = async (key, pg, name, wait = 0) => { if (seen[key]) return; seen[key] = 1; if (wait) await pg.waitForTimeout(wait); await snap(pg, name); };

async function run(label, step, limit = 420_000) {
  await tv.goto(`${base}/app/?nobrief`); await tv.goto(`${base}/app/?nobrief#/last-card`);
  await tv.locator(".lobby-start").waitFor();
  // one hand only, to keep the test quick
  await tv.locator(".lc-hands .dd-mopt").filter({ hasText: "1 hand" }).click();
  if (label === "solo") { await tv.locator(".lc-cpick").filter({ hasText: "Don" }).click(); await snap(tv, "tv-lobby"); }
  await tv.getByRole("button", { name: "Start" }).click();
  const t0 = Date.now();
  const films = [];
  while (Date.now() - t0 < limit) {
    const film = tv.locator(".film:not(.out)");
    if (await film.count()) { const which = await film.getAttribute("aria-label"); if (!films.includes(which)) { films.push(which); await tv.waitForTimeout(600); await snap(tv, `${label}-${/intro/.test(which) ? "intro" : "win"}-film`); } await film.locator(".film-skip").click({ timeout: 500 }).catch(() => {}); continue; }
    if (await tv.locator(".cs-btns, .es-btns").count()) break;
    await step(Date.now() - t0);
    const next = tv.locator("main .btn-row button:visible, .grail-next button:visible").filter({ hasText: /^(Next|Final scores)/ });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
    await tv.waitForTimeout(60);
  }
  const done = await tv.locator(".cs-btns, .es-btns").count();
  if (!films.some((f) => /intro/.test(f))) errors.push(`${label}: no intro film`);
  if (label === "friends" && !films.some((f) => /winner/.test(f))) errors.push(`${label}: no winner's film`);
  console.log(`${label.padEnd(6)} films: ${films.join(", ") || "none"}`);
  console.log(`${label.padEnd(6)} ${done ? "finished" : "DID NOT FINISH"} in ${Math.round((Date.now() - t0) / 1000)}s`);
  if (!done) { errors.push(`${label} did not finish`); await snap(tv, `${label}-stuck`); }
  else await snap(tv, `${label}-end`);
}

// Solo: play the first glowing card (by keyboard now and then), else draw or keep; pick colours and swap targets.
if (!only || only === "solo") await run("solo", async () => {
  if (await tv.locator(".lc-slam").count()) await once("slam", tv, "tv-slam", 150);
  if (await tv.locator(".lc-panels.in").count()) await once("panels", tv, "tv-kaboom-panels", 300);
  if (await tv.locator(".lc-flash").count()) await once("flash", tv, "tv-last-card-flash", 200);
  if (await tv.locator(".lc-stand").count()) await once("stand", tv, "tv-hand-over", 100);
  if (await tv.locator(".lc-choose button").count()) { await once("choose", tv, "tv-choose"); await tv.locator(".lc-choose button").nth(rnd(2)).click().catch(() => {}); return; }
  const call = tv.locator(".lc-acts [data-act=call]:not([disabled])");
  if (await call.count()) { if (rnd(3)) await call.click({ timeout: 800, force: true }).catch(() => {}); return; }
  const ok = tv.locator(".lc-hc.ok");
  if (await ok.count()) {
    await once("turn", tv, "tv-solo-your-go", 300);
    if (rnd(2)) { await ok.first().focus().catch(() => {}); await tv.keyboard.press("Enter"); }
    else await ok.nth(rnd(await ok.count())).click({ timeout: 800 }).catch(() => {});
    return;
  }
  const keep = tv.locator("[data-act=keep], [data-act=draw]");
  if (await keep.count()) await keep.first().click({ timeout: 800, force: true }).catch(() => {});
});

// Party: TV + three phones (one sideways) and a character.
await tv.goto(base + "/app/?nobrief");
await tv.locator(".room-btn.live").waitFor({ timeout: 10_000 }).catch(() => {});
await tv.locator(".room-btn").evaluate((b) => b.click());
await tv.locator(".room-pop button").first().waitFor({ timeout: 10_000, state: "attached" });
const closeRoom = tv.getByRole("button", { name: "Close room", includeHidden: true });
if (await closeRoom.count()) await closeRoom.evaluate((b) => b.click());
await tv.getByRole("button", { name: /Open a room/, includeHidden: true }).evaluate((b) => b.click());
const code = (await tv.locator(".room-code").textContent({ timeout: 10_000 })).trim();
const phones = [];
for (const [i, name] of ["Ann", "Bea", "Cal"].entries()) {
  const ctx = await browser.newContext(i === 0 ? { ...devices["iPhone 13 landscape"] } : { ...devices["iPhone 13"] });
  await setup(ctx);
  const ph = await ctx.newPage();
  watch(ph, name);
  await ph.goto(`${base}/play?code=${code}`);
  await ph.locator(".name-input").fill(name);
  await ph.getByRole("button", { name: "Join" }).click();
  await ph.locator(".rm-view, .wait-text:has-text(\"You're in\")").first().waitFor({ timeout: 10_000 });
  phones.push(ph);
}
await tv.keyboard.press("Escape");
await tv.evaluate(() => localStorage.setItem("gamesroom:lc-cpus", "tina"));
async function phoneTurn(ph, i) {
  const pad = (s) => ph.locator("#pad " + s);
  try {
    if (await pad(".lc-pcatch").count()) { if (rnd(2)) await pad(".lc-pcatch").click({ timeout: 500 }); return; }
    if (await pad(".lc-dome:not([disabled])").count()) { await once("pcall" + i, ph, `phone-${i}-last-card`); if (rnd(4)) await pad(".lc-dome").click({ timeout: 500, force: true }); return; }
    if (await pad(".lc-pcols .lc-colbtn").count()) { await once("pcol", ph, "phone-colour"); await pad(".lc-pcols .lc-colbtn").nth(rnd(4)).click({ timeout: 500 }); return; }
    if (await pad(".lc-ptgts button").count()) { await once("ptgt", ph, "phone-swap"); await pad(".lc-ptgts button").first().click({ timeout: 500 }); return; }
    const ok = pad(".lc-phc.ok");
    if (await ok.count()) { await once("pturn" + i, ph, `phone-${i}-your-go`); await ok.nth(rnd(await ok.count())).click({ timeout: 500 }); return; }
    const d = pad(".lc-grab.glow");
    if (await d.count()) await d.first().click({ timeout: 500 });
    else await once("pwait" + i, ph, `phone-${i}-waiting`);
  } catch {}
}
const everybody = async () => {
  if (await tv.locator(".lc-seat.on").count()) await once("ptv", tv, "tv-party", 200);
  if (await tv.locator(".lc-stand").count()) await once("pres", phones[1], "phone-res", 200);
  await Promise.all(phones.map(phoneTurn));
};
if (!only || only === "party") await run("party", everybody);
if (!only || only === "friends") { await tv.evaluate(() => localStorage.setItem("gamesroom:lc-cpus", "")); await run("friends", everybody); }
await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); }
console.log("LAST CARD! passed solo and with phones.");
