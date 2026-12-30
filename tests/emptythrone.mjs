// Outrank: The Empty Throne, played through the real Worker (run `npm run dev:nologin` first): one person on the TV, or a TV and two to eight phones.
// Fails on any page error, a screen that never comes, or a game that doesn't finish.
// Usage: node tests/emptythrone.mjs http://127.0.0.1:8787 [phones, 0 = solo] [shots-dir]; DEVICE="iPhone 13 landscape" plays solo on that phone's own screen
import { createRequire } from "node:module"; import { mkdirSync } from "node:fs";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", N = Number(process.argv[3] ?? 0), shots = process.argv[4], SPEED = Number(process.env.SPEED) || 3, LIMIT = Number(process.env.LIMIT) || 150_000, DEVICE = process.env.DEVICE;
const NAMES = ["Jo", "Annabelle", "Bea", "Christopher", "Dot", "Eli", "Fran", "Gus"].slice(0, N), KINDS = ["iPhone 13", "iPhone SE", "iPhone 13 landscape"];
const browser = await chromium.launch(), errors = [], rnd = (n) => Math.floor(Math.random() * n); if (shots) mkdirSync(shots, { recursive: true });
const setup = (ctx) => ctx.addInitScript((speed) => {
  const now = performance.now.bind(performance), start = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => start + (now() - start) * speed; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / speed, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(20, (ms || 0) / speed), ...a);
}, SPEED);
const watch = (page, who) => { page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); page.on("console", (m) => m.type() === "error" && !/WebSocket|Failed to load resource/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const snapped = {}, snap = async (page, name) => { if (!shots || snapped[name]) return; snapped[name] = 1; await page.screenshot({ path: `${shots}/${name}.jpg`, type: "jpeg", quality: 80 }).catch(() => {}); };
const ctx = await browser.newContext(DEVICE ? { ...devices[DEVICE] } : { viewport: { width: 1600, height: 900 } }); await setup(ctx);
const tv = await ctx.newPage(), phones = []; watch(tv, "TV"); await tv.goto(base + "/app/?nobrief&nowelcome");
if (N) {
  await tv.locator(".room-btn.live").waitFor({ timeout: 15_000 }).catch(() => {}); await tv.locator(".room-btn").evaluate((b) => b.click());
  const code = (await tv.locator(".room-code").textContent({ timeout: 10_000 })).trim();
  for (const [k, name] of NAMES.entries()) {
    const c = await browser.newContext({ ...devices[KINDS[k % 3]] }); await setup(c); const p = await c.newPage(); watch(p, name); phones.push(p);
    await p.goto(`${base}/play?code=${code}`); await p.locator(".name-input").fill(name); await p.getByRole("button", { name: "Join" }).click(); await p.locator(".rm-view, .wait-text").first().waitFor({ timeout: 10_000 });
  }
  await tv.keyboard.press("Escape");
}
await tv.goto(base + "/app/?nobrief&nowelcome#/outrank"); await tv.getByRole("button", { name: "Start" }).click(); await tv.locator(".film-skip").waitFor({ timeout: 20_000 }); await tv.waitForTimeout(600); await tv.locator(".film-skip").evaluate((b) => b.click()).catch(() => {});
// one go on the board that a phone holds (or that a phone's own screen puts over the room)
async function pad(p, root, k) {
  const box = p.locator(root); if (!(await box.count())) return;
  const l = box.locator(".th-pick:not(:disabled)"), n = await l.count(); if (!n) return;
  await snap(p, `pad-${k}`); await l.nth(rnd(n)).click({ timeout: 800 }).catch(() => {});
  const at = await box.locator(".can").evaluateAll((a) => a.map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }).at(Math.floor(Math.random() * a.length))).catch(() => null);
  if (at) { await p.mouse.click(...at); await snap(p, `aim-${k}`); } await box.locator(".th-go").click({ timeout: 800 }).catch(() => {});
}
async function turn(p, k) {
  const who = p.locator("#pad .th-who:not(.gone)");
  if (await who.count()) { await who.nth(rnd(await who.count())).click({ timeout: 800 }).catch(() => {}); await snap(p, `choose-${k}`); return p.locator("#pad .th-go").click({ timeout: 800 }).catch(() => {}); }
  await pad(p, "#pad .th-pad", k); await snap(p, `after-${k}`);
}
async function own() {
  const who = tv.locator(".th-who:not(.gone)"); if (await who.count() === 8) { await snap(tv, "choose"); return who.nth(3).click({ timeout: 800 }).catch(() => {}); }
  if (await tv.locator(".th-over-pad").count()) return pad(tv, ".th-over-pad .th-pad", 0);
  const l = tv.locator(".th-hand .th-pick:not(:disabled)"), n = await l.count(); if (!n) return;
  await l.nth(rnd(n)).click({ timeout: 800 }).catch(() => {}); await snap(tv, "tiles"); const to = tv.locator(".th-hit.to"), q = await to.count(); if (q) await to.nth(rnd(q)).click({ timeout: 800 }).catch(() => {});
}
const t0 = Date.now(); let n = 0;
while (Date.now() - t0 < LIMIT && !(await tv.locator(".result").count())) {
  if (N) for (const [k, p] of phones.entries()) await turn(p, k); else await own();
  if (await tv.locator('.film[aria-label="The winner\'s film"] .film-skip').count()) { await tv.waitForTimeout(500); await snap(tv, "win-film"); console.log("the winner's film played"); await tv.keyboard.press("Escape"); await tv.locator(".film").waitFor({ state: "detached", timeout: 10_000 }); }
  if (await tv.locator(".th-pop.end .th-title").count()) { await tv.waitForTimeout(900); await snap(tv, "midnight"); }
  if (shots && n < 60 && Date.now() - t0 > n * 900) await tv.screenshot({ path: `${shots}/tv-${String(n++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 70 });
  await tv.waitForTimeout(60);
}
const ok = await tv.locator(".result").count(); await tv.waitForTimeout(500); await snap(tv, "end"); if (phones[0]) await snap(phones[0], "end-phone"); if (!ok) errors.push("the game did not finish");
console.log(`${N || "solo"}${N ? " phones" : ""}${DEVICE ? " on " + DEVICE : ""}: ${ok ? "finished" : "DID NOT FINISH"} in ${Math.round((Date.now() - t0) / 1000)}s`);
await browser.close(); if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
