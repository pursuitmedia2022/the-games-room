// Uphill Battle's and Phony's music, the last two games to get a tune under the play. The first start leads to the intro film and its own soundtrack, then the tune loops under the game.
// After that the start screen sings the theme song once, then the tune loops there and under the game. Leaving stops it all.
// Usage: serve the site, then: node tests/quietmusic.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", bad = [];
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
async function run(id, { film, song, tune, first, players }) {
  const p = await b.newPage(); p.on("pageerror", (e) => bad.push(`${id}: ${e.message}`));
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true, node: this }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (...a) { if (this.rec) this.rec.on = false; return stop.apply(this, a); }; });
  // the long sounds playing now, without the menu's lounge loop (34.3 s), which is there but silent
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 9).map((x) => x.len.toFixed(1) + (x.loop ? " loop" : "")).filter((x) => x !== "34.3 loop").join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } bad.push(`${id}, ${when}: heard "${got}", not "${want}"`); };
  const start = async () => { await p.locator(".lobby-start").click(); /* a film can start with the lobby still behind it */ if (players) await p.locator(".tg-actions button", { hasText: new RegExp(`^${players}$`) }).click({ timeout: 15000 }); };
  await p.goto(`${base}/?nobrief&nowelcome#/${id}`); await p.locator(".lobby-start").waitFor(); await is(first, "first start screen");
  await start(); await is(film, "film"); await p.locator(".film-skip").click({ timeout: 2000 }).catch(() => {}); /* unless it is over already */ await is(tune, "game after the film");
  await p.evaluate(() => { location.hash = "#/"; }); await is("", "left");
  await p.evaluate((x) => { location.hash = "#/" + x; }, id); await p.locator(".lobby-start").waitFor(); await is(song, "second start screen");
  await p.evaluate((l) => window.heard.findLast((x) => x.len.toFixed(1) === l).node.onended(), song); await is(tune, "after the song"); // as if it had been sung to the end
  await start(); await is(tune, "second game"); if (await p.locator(".film").count()) bad.push(`${id}: the film should only play once`);
  await p.evaluate(() => { location.hash = "#/"; }); await is("", "left again"); await p.close();
}
await Promise.all([
  run("uphill-battle", { film: "10.0", song: "15.6", tune: "51.4 loop", first: "" }),
  run("phony", { film: "12.6", song: "27.4", tune: "36.0 loop", first: "", players: 4 }),
]);
await b.close();
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("Uphill Battle and Phony music: all good");
