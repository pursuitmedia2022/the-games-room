// A game whose file doesn't arrive, and a screen with an old copy of the app open (lib/newest.js): both end up in the game, and a game that never comes goes back to the cards.
// Usage: npm run dev:nologin, then: node tests/newest.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), base = process.argv[2] || "http://127.0.0.1:8787", bad = [], b = await chromium.launch(), ID = "take-me-to-your-letter";
async function run(name, { fails = 0, versions = null }, want) {
  const c = await b.newContext({ viewport: { width: 1600, height: 900 } }), p = await c.newPage(); let n = 0, asked = 0, loads = 0; p.on("load", () => loads++);
  await p.route(/letterrules\.js/, (r) => (n++ < fails ? r.abort() : r.continue())); if (versions) await p.route(/api\/version/, (r) => r.fulfill({ json: { id: versions[Math.min(asked++, versions.length - 1)] } }));
  await p.goto(`${base}/app/?nowelcome#/hub/classic`); await p.waitForTimeout(2500); await p.evaluate((id) => { location.hash = "#/" + id; }, ID);
  const ok = want.lobby ? await p.locator(".lobby-start").waitFor({ timeout: 25_000 }).then(() => true, () => false) : await p.waitForFunction(() => location.hash === "#/hub/classic" && !document.querySelector("#curtain.closed, #curtain.closing"), null, { timeout: 25_000 }).then(() => true, () => false);
  if (!ok || loads !== want.loads) bad.push(`${name}: ${ok ? "got there" : "never got there"}, page loaded ${loads} times, not ${want.loads}`); await c.close();
}
await Promise.all([run("nothing wrong", {}, { lobby: 1, loads: 1 }), run("one failed file", { fails: 1 }, { lobby: 1, loads: 1 }), run("two failures", { fails: 2 }, { lobby: 1, loads: 2 }), run("never arrives", { fails: 99 }, { lobby: 0, loads: 2 }), run("an old copy", { versions: ["a", "b"] }, { lobby: 1, loads: 2 }), run("a mixed-up site", { versions: ["a", "b", "a", "b", "a"] }, { lobby: 1, loads: 2 })]);
// Kevin's Sony TV, 2026-12-28: an empty field, because the fonts never said they were ready. And a game that falls over as its stage goes up.
async function stage(name, init, block, want) {
  const c = await b.newContext({ viewport: { width: 1600, height: 900 } }), p = await c.newPage(); if (init) await p.addInitScript(init); let hit = 0, loads = 0; p.on("load", () => loads++);
  if (block) await p.route(/js\/data\/briefs\.js|js\/lib\/letterstage\.js/, async (r) => { if (!/letterstage/.test(r.request().url()) || hit++ >= block) return r.continue(); const x = await r.fetch(); r.fulfill({ response: x, body: (await x.text()).replace("const cv = h(", "null.x; const cv = h(") }); });
  await p.goto(`${base}/app/?nowelcome&nobrief#/${ID}`); await p.locator(".lobby-start").click({ timeout: 20_000 }); const skip = setInterval(() => p.locator(".film-skip").click({ timeout: 300 }).catch(() => {}), 1000);
  if (block) for (let i = 0; i < 200 && loads < 2; i++) await p.waitForTimeout(200);
  const ok = await p.waitForSelector(want, { timeout: 40_000 }).then(() => true, () => false); clearInterval(skip); if (!ok || (block && loads !== 2)) bad.push(`${name}: ${ok ? "" : "no " + want}, page loaded ${loads} times`); await c.close();
}
await Promise.all([stage("fonts never ready", () => Object.defineProperty(FontFaceSet.prototype, "ready", { get: () => new Promise(() => {}) }), 0, ".ly-foot.on"), stage("falls over once", null, 1, ".lobby-start")]);
await b.close(); console.log(bad.length ? bad.join("\n") : "Newest: all good"); process.exit(bad.length ? 1 : 0);
