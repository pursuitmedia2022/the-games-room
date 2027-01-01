// Broadside's one big sea: a TV and three to eight phones play a whole battle through the real Worker (run `npm run dev` first).
// Fails on any page error, a phone screen that never comes, or a battle that doesn't finish.
// Usage: node tests/bigsea.mjs http://127.0.0.1:8787 [phones] [shots-dir]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
import { ART } from "../site/js/data/broadsideart.js";

const base = process.argv[2] || "http://127.0.0.1:8787", N = Number(process.argv[3]) || 3, shots = process.argv[4], SPEED = Number(process.env.SPEED) || 4, LIMIT = Number(process.env.LIMIT) || 300_000;
const NAMES = ["Kevin", "Annabelle", "Bea", "Christopher", "Dot", "Eli", "Fran", "Gus"].slice(0, N), KINDS = ["iPhone 13", "iPhone SE", "iPhone 13 landscape"];
const browser = await chromium.launch(), errors = [], rnd = (n) => Math.floor(Math.random() * n);
const setup = (ctx) => ctx.addInitScript((speed) => {
  const now = performance.now.bind(performance), start = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => start + (now() - start) * speed; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / speed, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(20, (ms || 0) / speed), ...a);
}, SPEED);
const watch = (page, who) => { page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); page.on("console", (m) => m.type() === "error" && !/WebSocket|Failed to load resource/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await setup(ctx);
const tv = await ctx.newPage(); watch(tv, "TV");
await tv.addInitScript(() => new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => n.className === "bsr" && setTimeout(() => console.log("FLYBY " + n.querySelector("p")?.textContent), 0)))).observe(document, { childList: true, subtree: true })); tv.on("console", (m) => m.text().startsWith("FLYBY") && console.log(m.text())); // Broadside's fly-bys
// the painted cut scenes (lib/bsscene.js) that came up
const scenes = []; await tv.exposeFunction("sceneSeen", async (n) => { scenes.push(n); if (shots) { await new Promise((r) => setTimeout(r, 4000 / SPEED)); await tv.screenshot({ path: `${shots}/scene-${n}.png` }).catch(() => {}); } });
await tv.addInitScript(() => { let was = null; setInterval(() => { const n = document.querySelector(".bss")?.dataset.scene || null; if (n && n !== was) window.sceneSeen(n); was = n; }, 100); });
await tv.goto(base + "/app/?nobrief");
await tv.locator(".room-btn.live").waitFor({ timeout: 15_000 }).catch(() => {}); await tv.locator(".room-btn").evaluate((b) => b.click());
const code = (await tv.locator(".room-code").textContent({ timeout: 10_000 })).trim(), phones = [], told = [], snapped = {};
for (const [k, name] of NAMES.entries()) {
  const c = await browser.newContext({ ...devices[KINDS[k % 3]] }); await setup(c); const p = await c.newPage(); watch(p, name); phones.push(p);
  // what each phone was last told, so the test players can aim at somebody
  p.on("websocket", (ws) => ws.on("framereceived", ({ payload }) => { if (!String(payload).includes('"bsvolley"')) return; const find = (o) => (o && typeof o === "object" ? (o.look === "bsvolley" ? o : Object.values(o).map(find).find(Boolean)) : null); told[k] = find(JSON.parse(payload)) || told[k]; }));
  await p.goto(`${base}/play?code=${code}`); await p.locator(".name-input").fill(name); await p.getByRole("button", { name: "Join" }).click(); await p.locator(".rm-view, .wait-text").first().waitFor({ timeout: 10_000 });
}
await tv.keyboard.press("Escape"); await tv.goto(base + "/app/?nobrief#/broadside"); await tv.getByRole("button", { name: /^(Start|Play)$/ }).click();
const snap = async (page, name) => { if (!shots || snapped[name]) return; snapped[name] = 1; await page.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); };
let rounds = 0;
async function turn(p, k) {
  const pad = (s) => p.locator("#pad " + s), gold = pad(".c3p-btn.gold:not([disabled])");
  if (await pad(".b2p-choose").count()) return gold.click({ timeout: 800 }).catch(() => {});
  if (await pad(".b2p-fleet").count()) { await snap(p, `hide-${k}`); return gold.click({ timeout: 800 }).catch(() => {}); }
  if (!(await pad(".b2p-volley").count()) || !told[k]) return;
  const m = told[k], done = new Set(m.marks.map(([i]) => i)), cells = (l) => l.flatMap(([a, len, v]) => Array.from({ length: len }, (_, n) => a + n * (v ? 10 : 1))), own = new Set(cells(m.mine));
  const foes = told.flatMap((t, j) => (t && j !== k ? cells(t.mine) : [])).filter((i) => !done.has(i) && !own.has(i)), any = [...Array(100).keys()].filter((i) => !done.has(i));
  const i = foes.length && Math.random() < .45 ? foes[rnd(foes.length)] : any[rnd(any.length)];
  if (m.special && await pad(".b2p-specials button").count()) { await pad(".b2p-specials button").nth(rnd(2)).click({ timeout: 800 }).catch(() => {}); }
  const b = await pad(".c3p-chartwrap").boundingBox(); if (!b) return; const C = ART.chart, e = await pad(".c3p-chartwrap").evaluate((x) => x.clientLeft), z = (b.width - 2 * e) / C.w;
  await p.mouse.click(b.x + e + (C.x + (i % 10 + .5) * C.s) * z, b.y + e + (C.y + (Math.floor(i / 10) + .5) * C.s) * z);
  await snap(p, m.special ? `special-${k}` : m.ghost ? `ghost-${k % 3}` : `aim-${k}`);
  if (k === 0) rounds++;
  await gold.click({ timeout: 800 }).catch(() => {});
}
const t0 = Date.now(); let n = 0;
while (Date.now() - t0 < LIMIT && !(await tv.locator(".result").count())) {
  for (const [k, p] of phones.entries()) await turn(p, k);
  if (shots && n < 40 && Date.now() - t0 > n * 1500) await tv.screenshot({ path: `${shots}/tv-${String(n++).padStart(2, "0")}.jpg`, type: "jpeg", quality: 70 });
  await tv.waitForTimeout(80);
}
const ok = await tv.locator(".result").count(); await snap(tv, "end"); if (!ok) errors.push("the battle did not finish");
console.log(`${N} phones: ${ok ? "finished" : "DID NOT FINISH"} in ${Math.round((Date.now() - t0) / 1000)}s, about ${rounds} rounds`);
await browser.close(); if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
