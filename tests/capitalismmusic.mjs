// Capitalism's music: the start screen sings "Darling, Sit Down" once; the intro film comes with the first game only and has the song in it; Penthouse Hours loops under the game. Leaving stops it all.
// Usage: serve the site, then: node tests/capitalismmusic.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", bad = [];
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage();
p.on("pageerror", (e) => bad.push(e.message));
await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
  P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true, node: this }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
  P.stop = function (at = 0, ...a) { const r = this.rec, left = at - this.context.currentTime; if (r) { if (left > 5) setTimeout(() => { r.on = false; }, left * 1000); else r.on = false; } return stop.call(this, at, ...a); }; /* a song is told its own end when it starts */ });
// the long tunes playing now, without the lounge loop (34.3 s), which is there but silent
const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => x.len.toFixed(1) + (x.loop ? " loop" : "")).filter((x) => x !== "34.3 loop").join(", "));
const is = async (want, when) => { let got; for (let i = 0; i < 50; i++) { got = await on(); if (want.test(got)) return; await p.waitForTimeout(200); } bad.push(`${when}: heard "${got}"`); };
await p.goto(`${base}/app/?nobrief&nowelcome#/capitalism`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400);
await p.waitForTimeout(1500); await is(/^35\.\d$/, "the first start screen should sing the theme song too");
await p.locator(".lobby-start").click(); await p.locator(".film:not(.out)").waitFor({ timeout: 15000 });
if (await p.locator(".film:not(.out)").getAttribute("aria-label") !== "The Welcome to Greedwich intro film") bad.push("the wrong film");
await is(/^35\.3$/, "the film should have its soundtrack and nothing else"); await p.locator(".film:not(.out) .film-skip").click({ timeout: 2000 }).catch(() => {}); // unless it is over already
await p.locator(".ty-card").first().waitFor({ timeout: 20000 }); await is(/^44\.\d loop$/, "the game should have the background tune");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music");
await p.evaluate(() => { location.hash = "#/capitalism"; }); await p.locator(".lobby-start").waitFor();
await is(/^35\.\d$/, "the second time, the start screen should sing the theme song once");
await p.locator(".lobby-start").click(); await p.locator(".ty-card").first().waitFor({ timeout: 20000 }); if (await p.locator(".film").count()) bad.push("the film came on twice");
await is(/^44\.\d loop$/, "the second game should have the background tune");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music");
await b.close();
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("Capitalism music: all good");
