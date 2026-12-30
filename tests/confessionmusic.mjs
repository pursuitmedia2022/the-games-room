// Truth or Sip's music: the first game opens with the intro film and only the song; Back Pew is under the game. The start screen sings Bless Me, Father Pint once, then Back Pew. Leaving stops it all.
// Usage: serve the site, then: node tests/confessionmusic.mjs http://127.0.0.1:8787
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
await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/truth-or-sip`); await p.getByRole("button", { name: /18 or over/ }).click(); await p.getByRole("button", { name: /18 or over/ }).waitFor({ state: "detached" }); await p.locator(".lobby-start").waitFor(); // the age page comes first
await p.waitForTimeout(1200); await is(/^30\.8$/, "the first start screen should sing the theme song too");
const start = async () => { await p.locator(".lobby-start").click(); await p.locator(".lobby-start").waitFor({ state: "detached", timeout: 15000 }); await p.getByRole("button", { name: "2", exact: true }).click(); };
await start(); await is(/^12\.0$/, "the film should have the song and nothing else"); await p.locator(".film-skip").click(); await is(/^52\.8 loop$/, "after the film the game should have the background tune");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music"); await p.evaluate(() => { location.hash = "#/truth-or-sip"; }); await p.locator(".lobby-start").waitFor();
await is(/^30\.8$/, "the start screen should sing the theme song once");
await start(); await p.waitForTimeout(700); if (await p.locator(".film").count()) bad.push("the film should only play once");
await is(/^52\.8 loop$/, "the game should have the background tune");
await p.evaluate(() => { location.hash = "#/"; }); await is(/^$/, "leaving should stop the music");
await b.close();
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("Truth or Sip music: all good");
