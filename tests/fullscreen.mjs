// "Turn your phone sideways", then "Tap to play full screen" (js/lib/landscape.js), on the app's opening as a player sees it.
// Usage: serve the site, then: node tests/fullscreen.mjs http://127.0.0.1:8787 [shots-dir]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3] || "", bad = [];
const b = await chromium.launch(), check = (ok, m) => { console.log(ok ? "  ok  " : "  FAIL", m); if (!ok) bad.push(m); };
const open = async ({ size = [412, 800], touch = true, init, path = "/app" } = {}) => {
  const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 2 }), p = await c.newPage();
  p.on("pageerror", (e) => check(false, e.message));
  await p.addInitScript(() => { window.locks = []; screen.orientation.lock = (o) => { window.locks.push([o, !!document.fullscreenElement]); return Promise.resolve(); }; });
  if (init) await p.addInitScript(init);
  await p.goto(base + path); await p.waitForTimeout(1500); return p;
};
const seen = (p, s) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return getComputedStyle(e).visibility === "visible" && r.width > 0 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }, s);
const TURN = ".turn-page:not(.full-page)", FULL = ".full-page", showing = (p) => p.evaluate(() => document.querySelector("#curtain").classList.contains("showing"));
const turn = async (p, w, h) => { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(500); };
{
  const p = await open();
  check(await seen(p, TURN), "upright: the turn page shows straight away"); check(!(await showing(p)), "the opening show waits for the phone");
  if (shots) await p.screenshot({ path: `${shots}/1-turn.png` });
  await turn(p, 760, 340);
  check(!(await seen(p, TURN)) && await seen(p, FULL), "sideways: the full screen page comes next");
  for (const [w, h] of [[640, 290], [760, 340], [915, 412]]) { await turn(p, w, h);
    check(await p.evaluate(() => [".full-page .turn-sign", ".full-say", ".full-no"].every((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; })), `it fits ${w}x${h}`);
    if (shots) await p.screenshot({ path: `${shots}/2-full-${w}.png` }); }
  await p.touchscreen.tap(200, 100); await p.waitForTimeout(800);
  check(await p.evaluate(() => !!document.fullscreenElement), "one tap anywhere goes full screen"); check(!(await seen(p, FULL)), "and the page goes away");
  check(await p.evaluate(() => window.locks.some(([o, f]) => o === "landscape" && f)), "the phone is held sideways");
  await p.waitForTimeout(2500); check(await showing(p), "then the opening show starts");
  await p.evaluate(() => document.exitFullscreen()); await p.waitForTimeout(600); await turn(p, 760, 340);
  check(!(await seen(p, FULL)), "leaving full screen doesn't ask again");
  await p.context().close();
}
{
  const p = await open({ size: [760, 340] }); check(await seen(p, FULL), "already sideways: asked straight away");
  await p.locator(".full-no").tap(); await p.waitForTimeout(300);
  check(!(await seen(p, FULL)) && !(await p.evaluate(() => !!document.fullscreenElement)), "Not now closes it");
  await p.reload(); await p.waitForTimeout(1500); check(!(await seen(p, FULL)), "and it stays away after a reload");
  await p.context().close();
}
{
  const p = await open({ size: [760, 340], init: () => { Element.prototype.requestFullscreen = () => Promise.reject(new TypeError("no")); } });
  await p.locator(".full-tap").tap(); await p.waitForTimeout(300); check(!(await seen(p, FULL)), "a browser that refuses still lets you in"); await p.context().close();
}
{
  const p = await open({ init: () => { delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen; } });
  check(await seen(p, TURN), "iPhone: the turn page"); await turn(p, 760, 340);
  check(!(await p.locator(FULL).count()), "iPhone: no full screen page"); await p.waitForTimeout(2500); check(await showing(p), "iPhone: the opening show starts after turning"); await p.context().close();
}
for (const [n, o] of [["a computer", { size: [1440, 800], touch: false }], ["a small computer window", { size: [900, 480], touch: false }], ["?nowelcome", { size: [760, 340], path: "/app/?nowelcome" }]]) {
  const p = await open(o); check(!(await p.locator(".turn-page").count()), n + ": neither page"); await p.context().close();
}
await b.close();
console.log(bad.length ? `${bad.length} FAILED` : "all good"); process.exit(bad.length ? 1 : 0);
