// Blackjack's music (Club 21): the first start leads to the intro film and its own soundtrack. After that the start screen sings Hit Me! once, then the VIP Room tune loops there and under the game. Leaving stops it all.
// Usage: serve the site, then: node tests/clubmusic.mjs http://127.0.0.1:8787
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
await p.goto(`${base}/?nobrief&nowelcome#/blackjack`); const adult = p.getByRole("button", { name: /18 or over/ }); await adult.or(p.locator(".lobby-start")).first().waitFor(); if (await adult.count()) await adult.click(); // the age page may come first
await p.locator(".lobby-start").waitFor(); await is(/^$/, "the start screen should leave the song to the film");
await p.locator(".lobby-start").click(); await is(/^13\.4$/, "the film should have its own soundtrack and nothing else"); await p.locator(".film-skip").click(); await is(/^39\.3 loop$/, "the game should have the background tune after the film");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving the first game should stop the music"); await p.evaluate(() => { location.hash = "#/blackjack"; });
await p.locator(".lobby-start").waitFor(); await is(/^31\.3$/, "the start screen should sing the theme song once");
await p.evaluate(() => window.heard.findLast((x) => Math.abs(x.len - 31.3) < .1).node.onended()); // as if it had been sung to the end
await is(/^39\.3 loop$/, "after the song, the start screen should have the background tune");
await p.locator(".lobby-start").click(); await p.locator(".lobby-start").waitFor({ state: "detached", timeout: 15000 }); await is(/^39\.3 loop$/, "the game should have the background tune"); if (await p.locator(".film").count()) bad.push("the film should only play once");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music");
await p.evaluate(() => { location.hash = "#/blackjack"; }); await p.locator(".lobby-start").waitFor(); await is(/^31\.3$/, "coming back should sing it again");
await p.locator(".lobby-start").click(); await is(/^39\.3 loop$/, "Start should cut the song short for the background tune");
await b.close();
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("Club 21 music: all good");
