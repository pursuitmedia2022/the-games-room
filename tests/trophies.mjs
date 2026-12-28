// The vault: what wins a trophy (the rules), that a login's record is kept on the server, and the wall itself: the door, the arrows, the way in and out,
// and the drinking games being put away. Usage: node tests/trophies.mjs <url> (npm run dev:nologin or a plain file server) | node tests/trophies.mjs <url> login (npm run dev)
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { TROPHIES } from "../site/js/data/trophies.js";
import { blank, gameDone, GAMES } from "../site/js/data/trophyrules.js";
const [base = "http://127.0.0.1:8787", how] = process.argv.slice(2), errors = [], check = (ok, what) => { if (!ok) errors.push(what); };
const same = (a, b, what) => check(JSON.stringify(a) === JSON.stringify(b), `${what}: ${JSON.stringify(a)}, not ${JSON.stringify(b)}`);

const r = blank(), g = (o) => gameDone(r, o, 1);
same(g({ game: "odd-one-out", won: true, pct: 91, got: ["shark", "rex", "cup", "duck", "nonsense"] }), ["balloon", "shark", "brain1", "brain2", "brain3"], "a page can only claim its own game's feat");
same(g({ game: "kings-cup", won: true, single: true }), [], "no trophies for the drinking games");
same(g({ game: "inside-job", won: true, marks: ["rat"] }), ["cannoli"], "a first win, one side only"); same(g({ game: "inside-job", marks: ["family"] }), ["spaghetti"], "both sides");
same(g({ game: "timeline", won: true, single: true }), ["dino"], "a first win"); for (let i = 0; i < 3; i++) same(g({ game: "timeline", won: true, single: true }), [], "not five yet"); same(g({ game: "timeline", single: true }), [], "a loss"); for (let i = 0; i < 4; i++) same(g({ game: "timeline", won: true, single: true }), [], "the run starts again");
same(g({ game: "timeline", won: true, single: true }), ["campfire", "owl"], "five in a row"); same(g({ game: "chess", won: true, single: true }), ["knightpiece", "robot"], "ten wins against computers"); same(g({ game: "chess", won: true, online: true }), ["globe"], "an online win");
same(g({ game: "outrank", score: 649 }), [], "just short of the score"); same(g({ game: "outrank", score: 650 }), ["corgi"], "the score");
const all = GAMES.flatMap((x) => g({ game: x, won: true })); check(all.includes("cup") && !all.includes("hunter"), "every game won: " + all);
const r2 = blank(); for (const t of TROPHIES.filter((x) => x.id !== "telly").slice(0, 49)) r2.won[t.id] = 1; same(gameDone(r2, { game: "one-take", won: true }, 1), ["telly", "hunter"], "fifty trophies");
const r3 = { ...blank(), games: { chess: 1 } }; for (const you of [true, true, false, "draw", true, null]) gameDone(r3, { game: "chess", you, won: you === true }, 1); same(r3.games.chess, { p: 5, w: 3, l: 1, s: 1, b: 2, t: 4 }, "played, won, lost and streaks");
for (const x of GAMES) same(TROPHIES.filter((t) => t.game === x).length, 3, x); same(new Set(TROPHIES.map((t) => t.id)).size, 91, "trophies"); for (const t of TROPHIES) check(existsSync(new URL(`../site/brand/trophies/${t.id}.webp`, import.meta.url)), "no picture of " + t.id);

if (how === "login") {
  const up = async () => { const u = `tro${Math.random().toString(36).slice(2, 9)}`, x = await fetch(base + "/api/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: u, email: `${u}@example.com`, password: "longenough1", adult: true }) }); check(x.ok, `sign-up ${x.status} ${await x.clone().text()}`); return (x.headers.get("set-cookie") || "").split(";")[0]; };
  const ask = async (cookie, body) => { const x = await fetch(base + "/api/trophies", { headers: { cookie, "content-type": "application/json" }, ...(body ? { method: "POST", body: JSON.stringify(body) } : {}) }); return [x.status, await x.json().catch(() => null)]; };
  const [a, b] = [await up(), await up()];
  same((await ask(""))[0], 401, "without a login"); same((await ask(a))[1], { ok: true, won: {}, games: {} }, "a new login's vault");
  same((await ask(a, { game: "outrank", won: true, single: true, got: ["throne"], score: 700, you: true }))[1].fresh, ["grape", "corgi", "throne"], "a win"); same((await ask(a, { game: "outrank", won: true, got: ["throne"] }))[1].fresh, [], "only new once");
  const kept = (await ask(a))[1]; same(Object.keys(kept.won), ["grape", "corgi", "throne"], "kept"); same(kept.games.outrank, { p: 1, w: 1, l: 0, s: 1, b: 1, t: 2 }, "the record kept"); same((await ask(b))[1].won, {}, "somebody else's vault"); same((await ask(a, null))[0], 200, "read"); same((await ask(a, { game: 5, got: "x", pct: "lots", marks: [{}] }))[1].fresh, [], "nonsense");
} else {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), p = await (await br.newContext({ viewport: { width: 1600, height: 900 } })).newPage(); p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => localStorage.setItem("gr.trophies", JSON.stringify({ won: { buzzer: 1, dragon: 1 }, games: { "rich-pickings": { p: 4, w: 3, l: 1, s: 2, b: 2, t: 3 } } }))); await p.route("**/api/trophies", (x) => x.fulfill({ json: { ok: false, nologin: true } }));
  await p.goto(base + "/?nowelcome#/vault"); await p.waitForSelector(".tv-door video"); await p.waitForFunction(() => document.querySelector(".tv-slot") && document.querySelector(".tv-door video")?.currentTime > .2); await p.keyboard.press("Enter"); await p.waitForFunction(() => !document.querySelector(".tv-door"));
  const at = () => p.evaluate(() => [document.querySelector(".tv-page:not(.off)").dataset.page, document.activeElement?.dataset?.id || document.activeElement?.dataset?.page].join()), go = async (k, want) => { await p.keyboard.press(k); same(await at(), want, k); };
  same(await at(), "rich-pickings,cherries", "the first spot"); same(await p.$$eval(".tv-slot.won", (e) => e.map((x) => x.dataset.id)), ["buzzer"], "what is won"); same(await p.$$eval(".tv-page:not(.off) .tv-slot", (e) => e.map((x) => [x.querySelector(".tv-text b").textContent.length > 0, +getComputedStyle(x.querySelector("img")).opacity < 1].join())), ["true,true", "true,true", "true,false"], "only an outline until it is won");
  same(await p.$$eval(".tv-page:not(.off) .tv-gem b", (e) => e.map((x) => x.textContent)), ["4", "3", "1", "75%", "2", "2"], "the record"); same(await p.$$eval(".tv-game", (e) => e.length), GAMES.length + 1, "logos");
  for (const [k, w] of [["ArrowRight", "rich-pickings,purse"], ["ArrowRight", "rich-pickings,buzzer"], ["ArrowRight", "uphill-battle,boot"], ["ArrowLeft", "rich-pickings,buzzer"], ["ArrowDown", "rich-pickings,rich-pickings"], ["ArrowLeft", "top,top"], ["ArrowUp", "top,globe"], ["ArrowUp", "top,brain1"], ["ArrowDown", "top,globe"]]) await go(k, w);
  same(await p.$$eval(".tv-page:not(.off) .tv-slot", (e) => e.length), 10, "top prizes"); await p.keyboard.press("ArrowRight"); for (let i = 0; i < 4; i++) await p.keyboard.press("ArrowRight"); same(await at(), "rich-pickings,cherries", "from the second row to a game with one"); await p.keyboard.press("ArrowDown"); await go("ArrowUp", "rich-pickings,cherries");
  await p.keyboard.press("ArrowUp"); await p.keyboard.press("Enter"); await p.waitForSelector(".pcard"); same(await p.$$eval(".pcard", (e) => e.map((x) => x.dataset.id)), ["party", "classic", "casino", "vault"], "the home table"); check(!(await p.evaluate(() => document.body.classList.contains("vaultpage"))), "still dressed as the vault");
  for (const x of ["kings-cup", "hub/drinking"]) { await p.evaluate((y) => { location.hash = "#/" + y; }, x); await p.waitForTimeout(500); check(await p.locator('.pcard[data-id="vault"]').count() === 1, `${x} should lead home`); }
  await br.close();
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); } console.log("The vault: all good");
