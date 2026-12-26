// The Cashier (every game's end page): a game with a theme song plays it once and then the lounge music, any other game has the
// lounge music, the coins pour once, and all of it stops when the page goes.
// Usage: serve the site, then: node tests/cashier.mjs http://127.0.0.1:8787 [game,game,...]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", bad = [];
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const SONG = { "mines-bigger": 29.8, "get-off-my-mountain": 23.6, blackjack: 31.3, craps: 30.1, phony: 27.4, "ride-the-bus": 29.3, "balls-deep": 35.4, "last-orders": 30.8, "sum-of-the-gods": 31.3, roulette: 25.9, chess: 34.7, holdem: 33.4, broadside: 53.5, spectrum: 44.7, "one-take": 44.2, motive: 47.6, "inside-job": 48.4, outrank: 30.8, "final-reel": 64.8, timeline: 53.7, "close-call": 22.6, "lie-detector": 33.2, "odd-one-out": 22.3, "take-your-pick": 32.4, "full-house": 25.2, "last-million": 23.4, "five-dice": 25.3, "last-card": 33.7, "truth-or-sip": 30.8, "never-have-i-ever": 30.7, "most-likely-to": 26.6 };
const only = process.argv[3]?.split(","); // to check just a few games
await Promise.all([...Object.keys(SONG), "last-card"].filter((id) => !only || only.includes(id)).map(async (id) => {
  const page = await browser.newPage(); page.on("pageerror", (e) => bad.push(`${id}: ${e.message}`));
  // every sound that starts: its length, whether it loops, when it starts and when it is told to stop
  await page.addInitScript(() => {
    window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, at: Math.max(at, this.context.currentTime), node: this }; window.heard.push(this.rec); return start.call(this, at, ...a); };
    P.stop = function (at = 0) { if (this.rec) this.rec.off = at; return stop.call(this, at); };
  });
  await page.goto(base + "/?nowelcome#/" + id); await page.waitForTimeout(1500);
  const r = await page.evaluate(async ({ id, own }) => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), near = (a, b) => Math.abs(a - b) < .15;
    const { finish } = await import("/js/lib/ui.js"), { musicStart } = await import("/js/lib/music.js"), { audioOut } = await import("/js/lib/fx.js");
    const { cashierMusic } = await import("/js/lib/music.js"), a = audioOut().a, body = document.createElement("div");
    document.querySelector(".lobby3")?.remove(); (document.querySelector("#app") || document.body).append(body); musicStart("spectrum")(); await wait(1500);
    heard.length = 0; const t = a.currentTime;
    finish(body, { id, name: id }, [{ id: "a", name: "Jo", score: 900 }, { id: "b", name: "Bea", score: 400 }]);
    await wait(9000);
    const list = () => heard.map((x) => ({ len: +x.len.toFixed(2), loop: x.loop, at: +(x.at - t).toFixed(2), off: x.off !== undefined }));
    const mid = list(), song = own && heard.find((x) => near(x.len, own));
    if (song) { song.node.onended(); await wait(600); } // as if it had been sung to the end
    const after = list(); body.replaceChildren(); await wait(700);
    return { mid, after, gone: list() };
  }, { id, own: SONG[id] });
  const near = (a, b) => Math.abs(a - b) < .15, coins = r.gone.filter((x) => near(x.len, 6.8)), lounge = (l) => l.filter((x) => near(x.len, 34.29) && x.loop && !x.off), drum = r.mid.filter((x) => near(x.len, 4.0));
  const say = (ok, text) => ok || bad.push(`${id}: ${text} ${JSON.stringify(r)}`);
  say(coins.length === 1 && !coins[0].loop, "the coins should pour once");
  if (SONG[id]) {
    const s = r.mid.filter((x) => near(x.len, SONG[id])); say(s.length === 1 && !s[0].loop && s[0].at < 2, "the theme song should start with the page, once");
    say(!drum.length, "no drum roll over the song"); say(!lounge(r.mid).length, "no lounge music under the song"); say(lounge(r.after).length === 1, "the lounge music should follow the song");
  } else { say(drum.length === 1, "the drum roll should play"); say(lounge(r.mid).length === 1, "the lounge music should play"); }
  say(!lounge(r.gone).length, "the music should stop with the page");
  console.log(id, "checked"); await page.close();
}));
await browser.close(); if (bad.length) { console.error(bad.join("\n")); process.exit(1); } console.log("ok");
