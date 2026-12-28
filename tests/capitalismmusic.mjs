// Capitalism's music: the first time, the start screen is quiet and the intro film has the song in it; then Penthouse Hours loops under the game. After that the start
// screen sings "Darling, Sit Down" once, then Penthouse Hours, and there is no film. Leaving stops it all.
// Usage: serve the site, then: node tests/capitalismmusic.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", bad = [];
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage();
p.on("pageerror", (e) => bad.push(e.message));
await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
  P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true, node: this }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
  P.stop = function (...a) { if (this.rec) this.rec.on = false; return stop.apply(this, a); }; });
// the long tunes playing now, without the lounge loop (34.3 s), which is there but silent
const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => x.len.toFixed(1) + (x.loop ? " loop" : "")).filter((x) => x !== "34.3 loop").join(", "));
const is = async (want, when) => { let got; for (let i = 0; i < 50; i++) { got = await on(); if (want.test(got)) return; await p.waitForTimeout(200); } bad.push(`${when}: heard "${got}"`); };
await p.goto(`${base}/?nobrief&nowelcome#/capitalism`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400);
await p.waitForTimeout(1500); await is(/^$/, "the first start screen should have no other tune before the film");
await p.locator(".lobby-start").click(); await p.locator(".film:not(.out)").waitFor({ timeout: 15000 });
if (await p.locator(".film:not(.out)").getAttribute("aria-label") !== "The Welcome to Greedwich intro film") bad.push("the wrong film");
await is(/^35\.3$/, "the film should have its soundtrack and nothing else"); await p.locator(".film:not(.out) .film-skip").click({ timeout: 2000 }).catch(() => {}); // unless it is over already
await p.locator(".ty-card").first().waitFor({ timeout: 20000 }); await is(/^44\.\d loop$/, "the game should have the background tune");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music");
await p.evaluate(() => { location.hash = "#/capitalism"; }); await p.locator(".lobby-start").waitFor();
await is(/^35\.\d$/, "the second time, the start screen should sing the theme song once");
await p.evaluate(() => window.heard.findLast((x) => Math.abs(x.len - 35.1) < .1).node.onended()); // as if it had been sung to the end
await is(/^44\.\d loop$/, "after the song, the start screen should have the background tune");
await p.locator(".lobby-start").click(); await p.locator(".ty-card").first().waitFor({ timeout: 20000 }); if (await p.locator(".film").count()) bad.push("the film came on twice");
await is(/^44\.\d loop$/, "the second game should have the background tune");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music");
await b.close();
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("Capitalism music: all good");
