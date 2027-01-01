// Spectrum: Tint gives the clues (solo on the TV), then a TV and three phones where players give clues and place chips,
// through the real Worker (run `npm run dev` first). Fails on any page error or a game that doesn't finish.
// Usage: node tests/spectrum.mjs http://127.0.0.1:8787 [shots-dir]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const SPEED = 6;
const browser = await chromium.launch();
const errors = [];
const setup = (ctx) => ctx.addInitScript((speed) => {
  const realNow = performance.now.bind(performance), start = realNow();
  performance.now = () => start + (realNow() - start) * speed;
  const st = window.setTimeout, si = window.setInterval;
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / speed, ...a);
  window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / speed), ...a);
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
let shot = 0; const won = new Set();
const snap = async (pg, name) => { if (shots) await pg.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); };

async function run(label, mode, step, limit = 300_000) {
  await tv.goto(`${base}/app/?nobrief`); await tv.goto(`${base}/app/?nobrief#/spectrum`);
  await tv.locator(".dd-mopt").filter({ hasText: mode }).click();
  if (label === "solo") await snap(tv, "tv-lobby");
  await tv.getByRole("button", { name: "Start" }).click();
  if (label === "solo") { // the film plays once each time the app is opened (the party run opens it again)
    await tv.locator(".sp-film").waitFor({ timeout: 15_000 });
    await snap(tv, "tv-film");
    await tv.locator(".sp-film .film-skip").click();
    await tv.locator(".sp-film").waitFor({ state: "detached", timeout: 5_000 });
  }
  const t0 = Date.now();
  while (Date.now() - t0 < limit) {
    if (await tv.locator(".result, .cs-btns").count()) break;
    await step(Date.now() - t0);
    if (await tv.locator(".sp-film .film-skip").count()) await tv.keyboard.press("Enter");
    if (await tv.locator(".film.town .film-skip").count()) { if (!won.has(label)) { won.add(label); await tv.waitForTimeout(700); await snap(tv, `${label}-win-film`); } await tv.keyboard.press("Enter"); } // the winner's film
    const next = tv.locator("main .btn-row button:visible, .grail-next button:visible").filter({ hasText: /^(Next|Final scores)/i });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
    if (await tv.locator(".cc-full").count()) await tv.locator(".cc-full").click({ timeout: 500 }).catch(() => {});
    await tv.waitForTimeout(80);
  }
  const done = await tv.locator(".result, .cs-btns").count();
  console.log(`${label.padEnd(6)} ${done ? "finished" : "DID NOT FINISH"} in ${Math.round((Date.now() - t0) / 1000)}s`);
  if (!done) { errors.push(`${label} did not finish`); await snap(tv, `${label}-stuck`); }
  else await snap(tv, `${label}-end`);
}

// Solo: Tint gives the clues; move the cursor about and press OK (twice a clue).
let soloShot = 0, lastClue = "";
await run("solo", "Tint gives clues", async () => {
  if (await tv.locator(".sp-cell.cur").count()) {
    const c = (await tv.locator(".sp-clue2").textContent().catch(() => "")) + (await tv.locator(".sp-clue").textContent().catch(() => ""));
    for (let k = 0; k < rnd(6); k++) await tv.keyboard.press(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"][rnd(4)]);
    if (!soloShot++) { await tv.waitForTimeout(600); await snap(tv, "tv-solo-clue"); }
    await tv.keyboard.press("Enter");
    lastClue = c;
  }
  if (await tv.locator(".sp-board.framed").count() && soloShot < 99) { soloShot = 99; await tv.waitForTimeout(900); await snap(tv, "tv-solo-reveal"); }
});

// Party: TV + three phones, players give clues.
await tv.goto(base + "/app/?nobrief");
await tv.locator(".room-btn.live").waitFor({ timeout: 10_000 }).catch(() => {});
await tv.locator(".room-btn").evaluate((b) => b.click()); // the room pill is tucked away on the menus (as in tests/party.mjs)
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
const seen = {};
const CLUE1 = ["Banana", "Ocean", "Flamingo", "red"], CLUE2 = ["ripe skin", "deep sea", "", "pink one"];
let n1 = 0, n2 = 0;
async function phoneTurn(ph, i) {
  const pad = (s) => ph.locator("#pad " + s);
  if (await pad(".sp-pick").count()) { if (!seen.pick) { seen.pick = 1; await snap(ph, "phone-pick"); } await pad(".sp-pick").nth(rnd(4)).click({ timeout: 800 }).catch(() => {}); return; }
  if (await pad(".sp-in").count()) {
    const second = await pad(".sp-plbl").filter({ hasText: "SECOND" }).count();
    if (!second) {
      let w = CLUE1[n1++ % CLUE1.length];
      await pad(".sp-in").fill(w); await pad("button[type=submit]").click().catch(() => {});
      if (w === "red") { await ph.waitForTimeout(200); if (!(await pad(".sp-err").textContent()).includes("colour")) errors.push("banned word allowed"); if (!seen.err) { seen.err = 1; await snap(ph, "phone-clue-error"); } await pad(".sp-in").fill("Tomato"); await pad("button[type=submit]").click().catch(() => {}); }
      if (!seen.clue) { seen.clue = 1; await snap(ph, "phone-clue"); }
    } else {
      const w = CLUE2[n2++ % CLUE2.length];
      if (!w) await pad("button").filter({ hasText: "No second clue" }).click().catch(() => {});
      else { await pad(".sp-in").fill(w); await pad("button[type=submit]").click().catch(() => {}); if (w === "pink one") { await ph.waitForTimeout(200); await pad(".sp-in").fill("candy floss"); await pad("button[type=submit]").click().catch(() => {}); } }
    }
    return;
  }
  if (await pad(".sp-grid").count() && !(await pad(".sp-lock[disabled]").count() && await pad(".sp-lock").count() === 0)) {
    const g = await pad(".sp-grid").boundingBox();
    if (!g) return;
    if (await pad(".sp-lock").filter({ hasText: "Keep" }).count() && rnd(2)) { await pad(".sp-lock").filter({ hasText: "Keep" }).first().click().catch(() => {}); return; }
    await ph.mouse.move(g.x + g.width * Math.random(), g.y + g.height * Math.random()); await ph.mouse.down();
    await ph.mouse.move(g.x + g.width * Math.random(), g.y + g.height * Math.random(), { steps: 4 });
    if (!seen["place" + i]) { seen["place" + i] = 1; await snap(ph, `phone-place-${i}`); }
    await ph.mouse.up();
    if (!seen.tvplace && i === 2) { seen.tvplace = 1; await snap(tv, "tv-party-place"); }
    await pad(".sp-lock:not([disabled])").first().click({ timeout: 800 }).catch(() => {});
  }
}
let revealShot = 0;
await run("party", "Players give clues", async () => {
  if (await tv.locator(".sp-board.framed").count() && !revealShot++) { await tv.waitForTimeout(1200); await snap(tv, "tv-party-reveal"); await snap(phones[1], "phone-res"); }
  if (!(await tv.locator(".sp-board.framed").count())) revealShot = 0 + (revealShot > 0 ? 5 : 0);
  await Promise.all(phones.map(phoneTurn));
});
await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); }
console.log("Spectrum passed solo and with phones.");
