// Every game's lobby plays that game's theme song quietly, the way the vault does (Kevin 2026-12-29): a moment after the lobby comes up,
// faded in, once, on the first visit too. How to Play keeps it going, mute stops it, Start fades it out and so does leaving.
// Usage: serve the site, then: node tests/lobbysong.mjs http://127.0.0.1:8787 [game,game]
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", bad = [];
const src = readFileSync(new URL("../site/js/lib/music.js", import.meta.url), "utf8");
const SONGS = Function("return " + src.match(/const SONGS = (\{.*?\});/)[1])();
const { GAMES } = await import("../site/js/games/index.js");
const only = process.argv[3]?.split(","), all = GAMES.map((g) => g.id).filter((id) => !only || only.includes(id));
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
async function one(id) {
  // online games look for people first, up to 15 seconds, and the song goes on meanwhile
  const p = await b.newPage(), say = (ok, m) => { if (!ok) bad.push(`${id}: ${m}`); };
  p.on("pageerror", (e) => bad.push(`${id}: ${e.message}`));
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, { start, stop, connect } = P;
    P.connect = function (to, ...a) { this.to = to; return connect.call(this, to, ...a); };
    P.start = function (at = 0, ...a) { const r = { len: this.buffer.duration, loop: this.loop, on: true, node: this }; if (r.len > 9) window.heard.push(r); this.addEventListener("ended", () => { r.on = false; }); return start.call(this, at, ...a); };
    localStorage.setItem("gamesroom:adult", "1"); });
  // what can be heard: [length, loop, volume], leaving out anything silent
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.node.to?.gain?.value > .004).map((x) => ({ len: x.len, loop: x.loop, vol: +x.node.to.gain.value.toFixed(3) })));
  const till = async (f, ms = 12000) => { let got; for (const end = Date.now() + ms; Date.now() < end; await p.waitForTimeout(150)) if (f(got = await on())) return got; return null; };
  const song = (l) => l.filter((x) => !x.loop), text = async () => JSON.stringify(await on());
  try {
    await p.goto(`${base}/?drinks&nobrief&nowelcome#/${id}`);
    const age = p.getByRole("button", { name: /18 or over/ }), lobby = p.locator(".intro-grid.globby").first();
    await age.or(lobby).first().waitFor({ timeout: 30000 }); if (await age.count()) await age.click(); await lobby.waitFor({ timeout: 30000 });
    if (!SONGS[id]) { await p.waitForTimeout(4000); const l = await on(); say(!song(l).length && l.some((x) => x.loop), "no song of its own, so it should have the lounge music: " + JSON.stringify(l)); return id + " (lounge)"; }
    const first = await till((l) => song(l).length === 1); say(first, "no song in the lobby: " + await text()); if (!first) return id;
    say(song(first)[0].vol < .06, "the song should fade in: " + JSON.stringify(first));
    const full = await till((l) => song(l)[0]?.vol >= .045 && l.length === 1); say(full, "only the song should be left: " + await text());
    await p.waitForTimeout(2500); const top = song(await on())[0]; say(top && top.vol <= .15, "the song should be quiet: " + JSON.stringify(top));
    if (await p.locator(".lobby-howto").count()) { await p.locator(".lobby-howto").first().click(); await p.waitForTimeout(400); say(song(await on()).length === 1 && await p.evaluate(() => window.heard.filter((x) => !x.loop).length) === 1, "How to Play should not disturb the song"); await p.locator(".lobby-back-i").click(); }
    if (id === "uphill-battle") say(await till((l) => !song(l).length && l.some((x) => x.loop), 20000) && await p.evaluate(() => window.heard.filter((x) => !x.loop).length) === 1, "after the song, sung once, the lounge music should come back: " + await text());
    await p.evaluate(() => { location.hash = "#/"; }); say(await till((l) => !song(l).length && l.some((x) => x.loop)), "leaving should bring the lounge music back: " + await text());
    await p.evaluate((x) => { location.hash = "#/" + x; }, id); await lobby.waitFor({ timeout: 30000 }); say(await till((l) => song(l).length === 1), "no song the second time: " + await text());
    const n = await p.evaluate(() => window.heard.length);
    await p.locator('.lobby-start, [data-a="start"]').first().click(); say(await till((l) => !l.length || l.every((x) => x.loop) || l[0].len !== top.len, await p.locator(".lbox.finding").count() ? 25000 : 5000), "Start should fade the song out: " + await text());
    await p.waitForTimeout(2500); say(!(await p.evaluate(([n, len]) => window.heard.slice(n).some((x) => !x.loop && x.len === len), [n, top.len])), "the lobby song started again after Start");
    return `${id} ${top.vol}`;
  } catch (e) { say(false, e.message.split("\n")[0]); return id; } finally { await p.close(); }
}
const todo = [...all], done = []; await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(async () => { while (todo.length) done.push(await one(todo.shift())); }));
await b.close(); console.log(done.join(", "));
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`Lobby songs: all good, ${done.length} games`);
