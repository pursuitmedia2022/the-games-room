// The app's opening film (lib/welcome.js, lib/openfilm.js): where sound is allowed it plays by itself, once a session, and ends on the home table. Where the browser holds sound back
// the welcome sign waits with "I'm in!"; pressing it plays the film with its song from the start, and if nobody does the film starts anyway and the song joins in at the right place.
// Usage: serve the site, then: node tests/opening.mjs http://127.0.0.1:8787 [shots dir]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], bad = [], FILM = ".film:not(.out)";
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const one = async (name, held, view, run) => {
  const c = await b.newContext(view), p = await c.newPage(); p.on("pageerror", (e) => bad.push(`${name}: ${e.message}`));
  await p.addInitScript((held) => {
    window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start; P.start = function (at = 0, off = 0, ...a) { if (Math.abs(this.buffer.duration - 27.4) < .1) window.heard.push(off); return start.call(this, at, off, ...a); };
    if (!held) return; const A = window.AudioContext, resume = A.prototype.resume; let ok = false; for (const e of ["pointerdown", "keydown"]) addEventListener(e, () => { ok = true; }, { capture: true });
    A.prototype.resume = function () { return ok ? resume.call(this) : Promise.resolve(); }; window.AudioContext = class extends A { constructor(...a) { super(...a); this.suspend(); } };
  }, held);
  const shot = (n) => shots && p.screenshot({ path: `${shots}/${name}-${n}.png` });
  try { await p.goto(base + "/"); await run(p, shot); } catch (e) { bad.push(`${name}: ${e.message.split("\n")[0]}`); } await c.close();
};
const tv = { viewport: { width: 1280, height: 720 } }, phone = (width, height) => ({ viewport: { width, height }, hasTouch: true, isMobile: true }), song = (p) => p.evaluate(() => window.heard);
const home = async (p, name) => { await p.waitForSelector(".film, .opendoor", { state: "detached", timeout: 40000 }); if (await p.evaluate(() => document.documentElement.classList.contains("intro-wait")) || !await p.locator(".home-sign").isVisible()) bad.push(`${name}: the home table isn't showing`); };
const tap = async (p, shot) => { const r = p.locator(".opendoor-in"); await r.waitFor(); await p.waitForTimeout(700); await shot("door"); const q = await r.boundingBox(); await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); await p.waitForSelector(FILM); await p.waitForTimeout(3000); await shot("film"); const s = await song(p); if (s.length !== 1 || s[0] > 1) bad.push(`phone: song ${s}`); };
await Promise.all([
  one("tv", false, tv, async (p, shot) => { await p.waitForSelector(FILM); if (await p.locator(".opendoor-in").count()) bad.push("tv: it asked for a press"); await p.waitForTimeout(3000); if ((await song(p)).length !== 1) bad.push("tv: no song"); await home(p, "tv"); await shot("home"); await p.reload(); await p.waitForTimeout(1500); if (await p.locator(".film, .opendoor").count()) bad.push("tv: it came on twice"); }),
  one("held", true, tv, async (p, shot) => { await p.waitForSelector(".opendoor-in"); await shot("door"); await p.keyboard.press("Enter"); await p.waitForSelector(FILM); await p.waitForTimeout(1500); const s = await song(p); if (s.length !== 1 || s[0] > 1) bad.push(`held: song ${s}`); await p.keyboard.press("Enter"); await home(p, "held"); }),
  one("nobody", true, tv, async (p) => { await p.waitForSelector(FILM, { timeout: 25000 }); await p.waitForTimeout(3000); if ((await song(p)).length) bad.push("nobody: sound too early"); await p.mouse.click(600, 20); await p.waitForTimeout(800); const s = await song(p); if (s.length !== 1 || s[0] < 2.5 || s[0] > 6) bad.push(`nobody: the song joined in at ${s}`); }),
  one("sideways", true, phone(844, 390), tap), one("upright", true, phone(390, 844), tap),
]);
await b.close(); if (bad.length) { console.error(bad.join("\n")); process.exit(1); } console.log("Opening film: all good");
