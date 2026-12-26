// Save and resume for single-player board games (Kevin 2026-12-06). For each game: start solo, check a save appears,
// bump its progress counter, leave and come back: the lobby must show RESUME plus the restart icon, Resume must
// carry on from the save, and the restart icon must start a fresh game. Usage: node tests/resume.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const ALL = { chess: ["plies", 7], "five-dice": ["turn", 5], broadside: ["shotNo", 9], motive: ["hour", 3], wordsmith: ["turnNo", 2], outrank: ["bell", 5] };
const GAMES = process.argv[4] ? Object.fromEntries(process.argv[4].split(",").map((k) => [k, ALL[k]])) : ALL;
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const read = (id) => page.evaluate((k) => { const v = localStorage.getItem("gr:save:" + k); return v ? JSON.parse(v).data : null; }, id);
const write = (id, d) => page.evaluate(([k, d]) => localStorage.setItem("gr:save:" + k, JSON.stringify({ v: 1, at: Date.now(), data: d })), [id, d]);
const leave = async () => { await page.goto(`${base}/?nobrief#/`); await page.waitForTimeout(400); };
const open = async (id) => { await page.goto(`${base}/?nobrief#/${id}`); await page.waitForSelector(".lobby-start", { timeout: 15000 }); };
const until = async (fn, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await fn(); if (v) return v; await page.waitForTimeout(150); } return null; };
const fail = (m) => { errors.push(m); console.log("  FAIL " + m); };

await page.goto(base); await page.evaluate(() => localStorage.clear());
for (const [id, [field, val]] of Object.entries(GAMES)) {
  await open(id);
  if (await page.locator(".lobby-restart").count()) fail(`${id}: restart icon showed with no save`);
  const e0 = errors.length;
  await page.getByRole("button", { name: "Start" }).click();
  if (id === "five-dice" || id === "chess" || id === "motive") await page.locator(".film-skip").click({ timeout: 8000 }).catch(() => {});
  if (id === "outrank") { await page.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await page.locator(".th-who").nth(3).click({ timeout: 40000 }); }
  if (id === "broadside") { await page.locator(".b2-card").nth(2).click({ timeout: 20000 }); await page.locator("main .tg-actions button", { hasText: /set sail/ }).click({ timeout: 40000 }); } // saves start once the fleet sails
  const s0 = await until(() => read(id));
  if (!s0) { fail(`${id}: nothing saved`); continue; }
  await leave();
  await write(id, { ...s0, [field]: val });
  await open(id);
  const label = (await page.locator(".lobby-start").innerText()).trim().toUpperCase();
  if (!/RESUME/.test(label)) fail(`${id}: lobby button says ${label}`);
  if (!(await page.locator(".lobby-restart").count())) fail(`${id}: no restart icon`);
  if (shots) await page.screenshot({ path: `${shots}/${id}-lobby.png` });
  await page.locator(".lobby-start").click();
  await page.waitForTimeout(3500);
  if (await page.locator(".film:not(.out)").count()) fail(`${id}: an intro film played over a resumed game`);
  const s1 = await read(id);
  if (!s1 || s1[field] < val) fail(`${id}: resume didn't carry on (${field} ${s1 && s1[field]})`);
  if (shots) await page.screenshot({ path: `${shots}/${id}-resumed.png` });
  await leave();
  await open(id);
  await page.locator(".lobby-restart").click();
  if (id === "outrank") { await page.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await page.locator(".th-who").nth(3).click({ timeout: 40000 }); }
  if (id === "broadside") { await page.locator(".b2-card").nth(2).click({ timeout: 20000 }); await page.locator("main .tg-actions button", { hasText: /set sail/ }).click({ timeout: 40000 }); }
  if (id === "motive") await page.waitForTimeout(1500), await until(() => read(id), 25000); // saves start once everybody has arrived at the hotel
  else await page.waitForTimeout(3500);
  const s2 = await read(id);
  if (!s2 || s2[field] >= val) fail(`${id}: restart didn't start fresh (${field} ${s2 && s2[field]})`);
  console.log(`${id.padEnd(10)} ${errors.length > e0 ? "FAILED" : "ok"}`);
  await leave();
}
await browser.close();
if (errors.length) { console.log(errors.join("\n")); process.exit(1); }
console.log("resume: all good");
