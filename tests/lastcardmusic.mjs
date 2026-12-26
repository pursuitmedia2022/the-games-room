// LAST CARD!'s music: the start screen has Funky Felony the first time (the intro film sings the song), the film has the screen to itself,
// Funky Felony loops under the game, leaving stops it, and the next start screen sings Brand New Cape.
// Usage: serve the site, then: node tests/lastcardmusic.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", bad = [];
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage();
p.on("pageerror", (e) => bad.push(e.message));
await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
  P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true, node: this }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
  P.stop = function (...a) { if (this.rec) this.rec.on = false; return stop.apply(this, a); }; });
// the long tunes playing now, without the lounge loop (34.3 s), which is there but silent
const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 20).map((x) => x.len.toFixed(1) + (x.loop ? " loop" : "")).filter((x) => x !== "34.3 loop").join(", "));
const is = async (want, when) => { let got; for (let i = 0; i < 50; i++) { got = await on(); if (want.test(got)) return; await p.waitForTimeout(200); } bad.push(`${when}: heard "${got}"`); };
await p.goto(`${base}/?nobrief&nowelcome#/last-card`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400);
const start = async () => { await p.locator(".lobby-start").click(); };
await is(/^22\.\d loop$/, "with the film to come, the start screen should have the background tune");
await start(); await p.locator(".film").waitFor(); await is(/^50\.7$/, "the film should play its own soundtrack and nothing else");
await p.locator(".film-skip").click(); await p.locator(".lc-stage").waitFor({ timeout: 15000 }); await is(/^22\.\d loop$/, "after the film, the game should have the background tune");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music");
await p.evaluate(() => { location.hash = "#/last-card"; }); await p.locator(".lobby-start").waitFor();
await is(/^33\.7$/, "the next time, the start screen should sing the theme song once");
await p.evaluate(() => window.heard.find((x) => Math.abs(x.len - 33.7) < .1).node.onended()); // as if it had been sung to the end
await is(/^22\.\d loop$/, "after the song, the start screen should have the background tune");
await start(); await p.locator(".lc-stage").waitFor({ timeout: 15000 });
await is(/^22\.\d loop$/, "the game should have the background tune");
if (await p.locator(".film").count()) bad.push("the film should play only once");
await b.close();
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("LAST CARD! music: all good");
