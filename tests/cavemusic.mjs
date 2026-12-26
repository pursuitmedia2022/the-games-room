// Doodle Duel's music: the first start leads to the intro film, which sings Ooga Ooga Draw. After that the start screen sings it once, then the cave tune loops there and under the game. The end page sings again. Leaving stops it all.
// Usage: serve the site, then: node tests/cavemusic.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", bad = [];
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
p.on("pageerror", (e) => bad.push(e.message));
await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
  P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true, node: this }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
  P.stop = function (...a) { if (this.rec) this.rec.on = false; return stop.apply(this, a); }; });
// the long tunes playing now, without the lounge loop (34.3 s), which is there but silent
const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => x.len.toFixed(1) + (x.loop ? " loop" : "")).filter((x) => x !== "34.3 loop").join(", "));
const is = async (want, when) => { let got; for (let i = 0; i < 50; i++) { got = await on(); if (want.test(got)) return; await p.waitForTimeout(200); } bad.push(`${when}: heard "${got}"`); };
await p.goto(`${base}/?nobrief&nowelcome#/doodle-duel`); await p.locator(".dd-mopt").filter({ hasText: "The House draws" }).click();
await p.waitForTimeout(1500); await is(/^$/, "the first start screen should leave the song to the film"); await p.getByRole("button", { name: "Start" }).click();
await is(/^11\.9$/, "the film should have the theme song and nothing else"); await p.locator(".film-skip").click(); await p.locator("#cv").waitFor({ timeout: 20_000 }); await is(/^33\.6 loop$/, "the game should have the cave tune after the film");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music"); await p.evaluate(() => { location.hash = "#/doodle-duel"; }); await p.locator(".dd-mopt").filter({ hasText: "The House draws" }).click();
await is(/^29\.7$/, "the start screen should sing the theme song once");
await p.evaluate(() => window.heard.findLast((x) => Math.abs(x.len - 29.65) < .1).node.onended()); // as if it had been sung to the end
await is(/^33\.6 loop$/, "after the song, the start screen should have the cave tune");
await p.getByRole("button", { name: "Start" }).click(); await p.locator("#cv").waitFor({ timeout: 20_000 });
await is(/^33\.6 loop$/, "the game should have the cave tune"); if (await p.locator(".film").count()) bad.push("the film should only play once");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music");
await b.close();
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("Doodle Duel music: all good");
